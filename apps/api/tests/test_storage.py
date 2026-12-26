from __future__ import annotations

from typing import Any

from dz23_api.config import Settings
from dz23_api.storage import S3ObjectStorage, build_object_storage


class FakeS3:
    def __init__(self) -> None:
        self.calls: list[tuple[str, dict[str, Any]]] = []

    def create_multipart_upload(self, **kwargs: Any) -> dict[str, str]:
        self.calls.append(("create", kwargs))
        return {"UploadId": "provider-upload-1"}

    def generate_presigned_url(self, operation: str, **kwargs: Any) -> str:
        self.calls.append((operation, kwargs))
        return "https://minio.test/presigned-upload-part"

    def complete_multipart_upload(self, **kwargs: Any) -> dict[str, str]:
        self.calls.append(("complete", kwargs))
        return {"ETag": '"completed-etag"'}

    def abort_multipart_upload(self, **kwargs: Any) -> None:
        self.calls.append(("abort", kwargs))


def _settings() -> Settings:
    return Settings(
        jwt_issuer="https://issuer.example.test",
        jwt_audience="dz23-api",
        auth_mode="oidc",
        jwt_jwks_url="https://issuer.example.test/.well-known/jwks.json",
        upload_storage_backend="s3",
        upload_s3_bucket="dz23-test",
        upload_s3_presign_ttl_seconds=300,
    )


def test_s3_adapter_starts_presigns_completes_and_aborts() -> None:
    fake = FakeS3()
    adapter = S3ObjectStorage(_settings(), client=fake)

    upload_id = adapter.start_multipart(key="tenant/object.pdf", content_type="application/pdf")
    url = adapter.presign_part(key="tenant/object.pdf", upload_id=upload_id, part_number=1)
    etag = adapter.complete_multipart(
        key="tenant/object.pdf",
        upload_id=upload_id,
        parts=[{"PartNumber": 1, "ETag": '"part-etag"'}],
    )
    adapter.abort_multipart(key="tenant/object.pdf", upload_id=upload_id)

    assert upload_id == "provider-upload-1"
    assert url.startswith("https://minio.test/")
    assert etag == '"completed-etag"'
    assert [call[0] for call in fake.calls] == ["create", "upload_part", "complete", "abort"]
    assert fake.calls[1][1]["Params"]["PartNumber"] == 1


def test_local_backend_does_not_claim_presigned_storage() -> None:
    settings = _settings().model_copy(update={"upload_storage_backend": "local"})
    adapter = build_object_storage(settings)

    assert adapter.backend == "local"
    assert adapter.start_multipart(key="tenant/object.pdf", content_type="application/pdf") is None
