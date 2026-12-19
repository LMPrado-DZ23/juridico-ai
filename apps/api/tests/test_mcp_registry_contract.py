import json
from pathlib import Path
from typing import get_args

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from dz23_api.mcp import (
    TOOL_DEFINITIONS,
    TOOL_HANDLERS,
    TOOL_INPUT_SCHEMAS,
    TOOL_NAMES,
    TOOL_REGISTRY,
    McpOperationRequest,
    McpOperationResponse,
    McpToolName,
    _enforce_tool_limits,
    tools_for_scopes,
)
from dz23_api.mcp_contract import render_mcp_registry_contract


def test_mcp_registry_has_unique_names_and_complete_dispatch_contract():
    registry_names = [tool.name for tool in TOOL_REGISTRY]
    registry_set = set(registry_names)

    assert len(registry_names) == len(registry_set)
    assert TOOL_NAMES == tuple(registry_names)
    assert registry_set == set(get_args(McpToolName))
    assert registry_set == set(TOOL_DEFINITIONS)
    assert registry_set == set(TOOL_INPUT_SCHEMAS)
    assert registry_set == set(TOOL_HANDLERS)
    assert all(tool.required_scope for tool in TOOL_REGISTRY)
    assert all(tool.tenant_scoped for tool in TOOL_REGISTRY)
    assert all(tool.write == (tool.required_scope == "casos:write") for tool in TOOL_REGISTRY)
    assert all(tool.execution_mode == "OPERACIONAL" for tool in TOOL_REGISTRY)
    assert all(tool.approval_boundary == "HUMANO_AUTENTICADO" for tool in TOOL_REGISTRY)
    assert all(tool.input_schema_version for tool in TOOL_REGISTRY)
    assert all(tool.idempotent for tool in TOOL_REGISTRY)
    assert all(tool.logs_input_output_hashes for tool in TOOL_REGISTRY)


def test_mcp_registry_exposure_is_derived_only_from_registered_tools():
    read_tools = tools_for_scopes(frozenset({"casos:read"}))
    write_tools = tools_for_scopes(frozenset({"casos:write"}))
    all_tools = tools_for_scopes(frozenset({"casos:read", "casos:write"}))
    unrelated_tools = tools_for_scopes(frozenset({"auditoria:read"}))

    assert {tool["name"] for tool in read_tools} == {"consultar_processo"}
    assert {tool["name"] for tool in write_tools} == {"atualizar_processo"}
    assert {tool["name"] for tool in all_tools} == {tool.name for tool in TOOL_REGISTRY}
    assert unrelated_tools == []


def test_generated_frontend_contract_matches_backend_registry():
    generated_path = (
        Path(__file__).resolve().parents[3]
        / "apps"
        / "web"
        / "src"
        / "contracts"
        / "mcp-registry.generated.ts"
    )

    assert generated_path.read_text(encoding="utf-8") == render_mcp_registry_contract()


def test_generated_frontend_contract_preserves_registry_security_metadata():
    generated = render_mcp_registry_contract()

    for tool in TOOL_REGISTRY:
        assert tool.name in generated
        assert f'"requiredScope": "{tool.required_scope}"' in generated
        assert f'"write": {str(tool.write).lower()}' in generated
        assert f'"requiresHumanApproval": {str(tool.requires_human_approval).lower()}' in generated
        assert f'"tenantScoped": {str(tool.tenant_scoped).lower()}' in generated
        assert f'"executionMode": "{tool.execution_mode}"' in generated
        assert f'"approvalBoundary": "{tool.approval_boundary}"' in generated
        assert f'"inputSchemaVersion": "{tool.input_schema_version}"' in generated
        assert f'"maxItems": {tool.max_items}' in generated
        assert f'"maxBytes": {tool.max_bytes}' in generated
        assert f'"idempotent": {str(tool.idempotent).lower()}' in generated
        assert f'"logsInputOutputHashes": {str(tool.logs_input_output_hashes).lower()}' in generated


def test_cross_language_mcp_corpus_matches_pydantic_input_contracts():
    corpus_path = (
        Path(__file__).resolve().parents[3]
        / "packages"
        / "contracts"
        / "fixtures"
        / ("mcp-contract-corpus.json")
    )
    corpus = json.loads(corpus_path.read_text(encoding="utf-8"))

    for case in corpus["valid"]:
        request = McpOperationRequest(
            tool=case["tool"],
            input=case["apiInput"],
            idempotencyKey=corpus["idempotencyKey"],
        )
        assert TOOL_INPUT_SCHEMAS[request.tool].model_validate(request.input)

    for case in corpus["invalid"]:
        request = McpOperationRequest(
            tool=case["tool"],
            input=case["apiInput"],
            idempotencyKey=corpus["idempotencyKey"],
        )
        try:
            TOOL_INPUT_SCHEMAS[request.tool].model_validate(request.input)
        except ValidationError:
            continue
        raise AssertionError(f"Corpus inválido aceito pelo backend: {case['tool']}")


def test_cross_language_mcp_corpus_matches_pydantic_response_contract():
    corpus_path = (
        Path(__file__).resolve().parents[3]
        / "packages"
        / "contracts"
        / "fixtures"
        / ("mcp-contract-corpus.json")
    )
    corpus = json.loads(corpus_path.read_text(encoding="utf-8"))
    response = corpus["responses"][0]

    parsed = McpOperationResponse.model_validate(response["valid"])
    assert parsed.result.case["id"] == corpus["caseId"]

    for invalid in response["invalid"]:
        with pytest.raises(ValidationError):
            McpOperationResponse.model_validate(invalid)


def test_mcp_response_contract_rejects_invalid_hashes_and_missing_case():
    valid = {
        "operation_id": "33333333-3333-4333-8333-333333333333",
        "tool": "consultar_processo",
        "status": "SUCCEEDED",
        "replayed": False,
        "input_hash": "a" * 64,
        "output_hash": "b" * 64,
        "result": {"case": {"id": "11111111-1111-4111-8111-111111111111"}},
    }

    assert McpOperationResponse.model_validate(valid).result.case["id"]
    with pytest.raises(ValidationError):
        McpOperationResponse.model_validate({**valid, "input_hash": "curto"})
    with pytest.raises(ValidationError):
        McpOperationResponse.model_validate({**valid, "result": {}})


def test_mcp_registry_max_bytes_is_enforced_before_execution():
    read_tool = TOOL_DEFINITIONS["consultar_processo"]

    with pytest.raises(HTTPException) as error:
        _enforce_tool_limits(read_tool, {"case_id": "x" * 100_001})

    assert error.value.status_code == 413
