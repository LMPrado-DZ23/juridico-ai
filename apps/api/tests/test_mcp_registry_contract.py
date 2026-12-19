from typing import get_args

from dz23_api.mcp import (
    TOOL_DEFINITIONS,
    TOOL_HANDLERS,
    TOOL_INPUT_SCHEMAS,
    TOOL_NAMES,
    TOOL_REGISTRY,
    McpToolName,
    tools_for_scopes,
)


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


def test_mcp_registry_exposure_is_derived_only_from_registered_tools():
    read_tools = tools_for_scopes(frozenset({"casos:read"}))
    write_tools = tools_for_scopes(frozenset({"casos:write"}))
    all_tools = tools_for_scopes(frozenset({"casos:read", "casos:write"}))
    unrelated_tools = tools_for_scopes(frozenset({"auditoria:read"}))

    assert {tool["name"] for tool in read_tools} == {"consultar_processo"}
    assert {tool["name"] for tool in write_tools} == {"atualizar_processo"}
    assert {tool["name"] for tool in all_tools} == {tool.name for tool in TOOL_REGISTRY}
    assert unrelated_tools == []
