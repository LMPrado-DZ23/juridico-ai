"""Admission checks for ZIP uploads.

The checker deliberately does not extract files. It reads each entry in bounded
chunks so the declared uncompressed size in a ZIP header is never trusted.
Extraction belongs to an isolated worker and must use the returned manifest.
"""

from __future__ import annotations

import stat
import zipfile
from dataclasses import dataclass
from pathlib import PurePosixPath
from typing import BinaryIO


@dataclass(frozen=True, slots=True)
class ZipSafetyPolicy:
    max_compressed_bytes: int = 2 * 1024 * 1024 * 1024
    max_uncompressed_bytes: int = 20 * 1024 * 1024 * 1024
    max_entries: int = 5_000
    max_depth: int = 2
    max_entry_compression_ratio: float = 100.0
    chunk_size: int = 1024 * 1024


@dataclass(frozen=True, slots=True)
class ZipEntryInspection:
    name: str
    actual_size: int
    compressed_size: int
    is_directory: bool


@dataclass(frozen=True, slots=True)
class ZipInspection:
    entries: tuple[ZipEntryInspection, ...]
    compressed_bytes: int
    uncompressed_bytes: int


class ZipSafetyError(ValueError):
    """A ZIP violates the admission policy."""


def _validate_name(name: str, policy: ZipSafetyPolicy) -> None:
    if not name or "\x00" in name:
        raise ZipSafetyError("entrada ZIP possui nome inválido")
    if name.startswith(("/", "\\")) or len(name) >= 2 and name[1] == ":":
        raise ZipSafetyError("entrada ZIP possui caminho absoluto")
    normalized = name.replace("\\", "/")
    parts = PurePosixPath(normalized).parts
    if any(part in {"", ".", ".."} for part in parts):
        raise ZipSafetyError("entrada ZIP possui caminho inseguro")
    if len(parts) > policy.max_depth:
        raise ZipSafetyError("entrada ZIP excede a profundidade permitida")


def _is_symlink(info: zipfile.ZipInfo) -> bool:
    # The upper 16 bits carry the POSIX mode when created by a Unix tool.
    return stat.S_ISLNK((info.external_attr >> 16) & 0xFFFF)


def inspect_zip(path: str | BinaryIO, policy: ZipSafetyPolicy | None = None) -> ZipInspection:
    """Inspect a ZIP without extracting it and count bytes actually read."""

    policy = policy or ZipSafetyPolicy()
    entries: list[ZipEntryInspection] = []
    total_compressed = 0
    total_uncompressed = 0
    try:
        archive = zipfile.ZipFile(path)
    except (OSError, zipfile.BadZipFile) as exc:
        raise ZipSafetyError("arquivo ZIP inválido") from exc

    with archive:
        for info in archive.infolist():
            if len(entries) >= policy.max_entries:
                raise ZipSafetyError("ZIP excede o número máximo de entradas")
            _validate_name(info.filename, policy)
            if _is_symlink(info):
                raise ZipSafetyError("ZIP não aceita links simbólicos")
            if info.compress_size < 0 or info.file_size < 0:
                raise ZipSafetyError("ZIP possui tamanho inválido")
            total_compressed += info.compress_size
            if total_compressed > policy.max_compressed_bytes:
                raise ZipSafetyError("ZIP excede o limite comprimido")

            is_directory = info.is_dir() or info.filename.endswith("/")
            actual_size = 0
            if not is_directory:
                try:
                    with archive.open(info, "r") as source:
                        while chunk := source.read(policy.chunk_size):
                            actual_size += len(chunk)
                            total_uncompressed += len(chunk)
                            if actual_size > policy.max_uncompressed_bytes:
                                raise ZipSafetyError("entrada ZIP excede o limite descompactado")
                            if total_uncompressed > policy.max_uncompressed_bytes:
                                raise ZipSafetyError("ZIP excede o limite descompactado")
                except (OSError, EOFError, zipfile.BadZipFile) as exc:
                    raise ZipSafetyError("não foi possível ler uma entrada ZIP") from exc
                if info.compress_size == 0 and actual_size > 0:
                    raise ZipSafetyError("entrada ZIP possui razão de compressão inválida")
                if (
                    info.compress_size > 0
                    and actual_size / info.compress_size > policy.max_entry_compression_ratio
                ):
                    raise ZipSafetyError("entrada ZIP possui razão de compressão suspeita")

            entries.append(
                ZipEntryInspection(
                    name=info.filename,
                    actual_size=actual_size,
                    compressed_size=info.compress_size,
                    is_directory=is_directory,
                )
            )

    return ZipInspection(
        entries=tuple(entries),
        compressed_bytes=total_compressed,
        uncompressed_bytes=total_uncompressed,
    )
