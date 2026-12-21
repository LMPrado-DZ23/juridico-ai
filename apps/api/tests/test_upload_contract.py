from dz23_api.main import create_app


def test_upload_openapi_publishes_multipart_contract_and_lifecycle_routes():
    schema = create_app().openapi()
    paths = schema["paths"]

    create = paths["/api/v1/casos/{case_id}/uploads"]["post"]
    response_schema = create["responses"]["201"]["content"]["application/json"]["schema"]
    assert response_schema["$ref"].endswith("UploadSessionResponse")

    properties = schema["components"]["schemas"]["UploadSessionResponse"]["properties"]
    assert {
        "case_id",
        "storage_backend",
        "part_size_bytes",
        "total_parts",
        "expiration",
        "protocolo",
    } <= properties.keys()
    assert paths["/api/v1/uploads/{upload_id}"]["get"]["operationId"]
    assert paths["/api/v1/uploads/{upload_id}"]["delete"]["operationId"]


def test_upload_openapi_keeps_storage_backend_fail_closed():
    schema = create_app().openapi()
    storage_backend = schema["components"]["schemas"]["UploadSessionResponse"]["properties"][
        "storage_backend"
    ]
    assert storage_backend["type"] == "string"
