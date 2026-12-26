from dz23_api.main import create_app


def test_portal_openapi_documents_pagination_and_problem_responses():
    schema = create_app().openapi()
    processes = schema["paths"]["/api/v1/portal/processos"]["get"]

    assert "400" in processes["responses"]
    assert {"400", "401", "403", "404", "409", "422", "503"}.issubset(processes["responses"])
    assert processes["responses"]["401"]["content"]["application/problem+json"]
    parameters = {parameter["name"]: parameter for parameter in processes["parameters"]}
    assert parameters["limit"]["schema"]["minimum"] == 1
    assert parameters["limit"]["schema"]["maximum"] == 100
    assert parameters["offset"]["schema"]["minimum"] == 0
    assert parameters["offset"]["schema"]["maximum"] == 100_000


def test_portal_publication_openapi_documents_problem_responses():
    schema = create_app().openapi()
    publication = schema["paths"]["/api/v1/casos/{case_id}/portal-publicacao"]["post"]

    assert {"400", "401", "403", "404", "409", "422", "503"}.issubset(publication["responses"])
    assert publication["responses"]["422"]["content"]["application/problem+json"]
