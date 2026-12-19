from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Protocol

from .config import Settings


class ObjectStorage(Protocol):
    backend: str

    def start_multipart(self, *, key: str, content_type: str) -> str | None: ...

    def presign_part(self, *, key: str, upload_id: str, part_number: int) -> str: ...

    def complete_multipart(
        self, *, key: str, upload_id: str, parts: list[dict[str, Any]]
    ) -> str | None: ...

    def abort_multipart(self, *, key: str, upload_id: str) -> None: ...


@dataclass(frozen=True, slots=True)
class LocalObjectStorage:
    backend: str = "local"

    def start_multipart(self, *, key: str, content_type: str) -> str | None:
        return None

    def presign_part(self, *, key: str, upload_id: str, part_number: int) -> str:
        raise RuntimeError("presign não está disponível no adaptador local")

    def complete_multipart(
        self, *, key: str, upload_id: str, parts: list[dict[str, Any]]
    ) -> str | None:
        return None

    def abort_multipart(self, *, key: str, upload_id: str) -> None:
        return None


class S3ObjectStorage:
    backend = "s3"

    def __init__(self, settings: Settings, client: Any | None = None):
        self.bucket = settings.upload_s3_bucket
        self.presign_ttl = settings.upload_s3_presign_ttl_seconds
        if client is not None:
            self.client = client
            return
        import boto3

        credentials = {
            "aws_access_key_id": settings.upload_s3_access_key_id,
            "aws_secret_access_key": settings.upload_s3_secret_access_key,
        }
        credentials = {key: value for key, value in credentials.items() if value}
        self.client = boto3.client(
            "s3",
            region_name=settings.upload_s3_region,
            endpoint_url=settings.upload_s3_endpoint_url,
            **credentials,
        )

    def start_multipart(self, *, key: str, content_type: str) -> str:
        response = self.client.create_multipart_upload(
            Bucket=self.bucket,
            Key=key,
            ContentType=content_type,
            ServerSideEncryption="AES256",
        )
        return str(response["UploadId"])

    def presign_part(self, *, key: str, upload_id: str, part_number: int) -> str:
        return str(
            self.client.generate_presigned_url(
                "upload_part",
                Params={
                    "Bucket": self.bucket,
                    "Key": key,
                    "UploadId": upload_id,
                    "PartNumber": part_number,
                },
                ExpiresIn=self.presign_ttl,
                HttpMethod="PUT",
            )
        )

    def complete_multipart(
        self, *, key: str, upload_id: str, parts: list[dict[str, Any]]
    ) -> str | None:
        response = self.client.complete_multipart_upload(
            Bucket=self.bucket,
            Key=key,
            UploadId=upload_id,
            MultipartUpload={"Parts": parts},
        )
        return str(response.get("ETag")) if response.get("ETag") else None

    def abort_multipart(self, *, key: str, upload_id: str) -> None:
        self.client.abort_multipart_upload(
            Bucket=self.bucket,
            Key=key,
            UploadId=upload_id,
        )


def build_object_storage(settings: Settings, client: Any | None = None) -> ObjectStorage:
    if settings.upload_storage_backend == "s3":
        return S3ObjectStorage(settings, client=client)
    return LocalObjectStorage()
