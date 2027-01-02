from __future__ import annotations

import io
import zipfile
from pathlib import Path

import pytest

from dz23_api.zip_extractor import _extract_entries
from dz23_api.zip_safety import ZipSafetyError, ZipSafetyPolicy, inspect_zip


def _zip(entries: list[tuple[str, bytes]]) -> io.BytesIO:
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, content in entries:
            archive.writestr(name, content)
    stream.seek(0)
    return stream


def test_inspection_counts_actual_streamed_bytes_and_manifest():
    result = inspect_zip(_zip([("autos/peca.pdf", b"abc"), ("indice.txt", b"ok")]))

    assert result.uncompressed_bytes == 5
    assert [entry.name for entry in result.entries] == ["autos/peca.pdf", "indice.txt"]


@pytest.mark.parametrize(
    "name",
    ["/absolute.pdf", "../escape.pdf", "autos/../../escape.pdf", "autos\\..\\escape.pdf"],
)
def test_rejects_path_traversal_or_absolute_names(name: str):
    with pytest.raises(ZipSafetyError, match="caminho"):
        inspect_zip(_zip([(name, b"x")]))


def test_rejects_depth_and_entry_count():
    with pytest.raises(ZipSafetyError, match="profundidade"):
        inspect_zip(_zip([("a/b/c.pdf", b"x")]), ZipSafetyPolicy(max_depth=2))
    with pytest.raises(ZipSafetyError, match="entradas"):
        inspect_zip(_zip([("a", b"x"), ("b", b"y")]), ZipSafetyPolicy(max_entries=1))


def test_rejects_actual_uncompressed_overage_even_when_header_is_not_used():
    with pytest.raises(ZipSafetyError, match="descompactado"):
        inspect_zip(_zip([("piece.txt", b"0123456789")]), ZipSafetyPolicy(max_uncompressed_bytes=5))


def test_rejects_suspicious_compression_ratio():
    with pytest.raises(ZipSafetyError, match="compressão"):
        inspect_zip(
            _zip([("piece.txt", b"a" * 1000)]),
            ZipSafetyPolicy(max_entry_compression_ratio=1.0),
        )


def test_extraction_enforces_total_limit_again_after_manifest_inspection(tmp_path: Path):
    archive_bytes = _zip([("one.txt", b"1234"), ("two.txt", b"5678")])
    inspected_policy = ZipSafetyPolicy(max_uncompressed_bytes=20)
    extraction_policy = ZipSafetyPolicy(max_uncompressed_bytes=5)
    manifest = inspect_zip(archive_bytes, inspected_policy)
    archive_bytes.seek(0)
    with zipfile.ZipFile(archive_bytes) as archive:
        with pytest.raises(ValueError, match="limite descompactado"):
            _extract_entries(archive, manifest.entries, tmp_path, extraction_policy)

    assert not (tmp_path / "two.txt").exists()


def test_extraction_never_removes_preexisting_target_on_collision(tmp_path: Path):
    archive_bytes = _zip([("one.txt", b"novo")])
    manifest = inspect_zip(archive_bytes)
    target = tmp_path / "one.txt"
    target.write_bytes(b"existente")
    archive_bytes.seek(0)
    with zipfile.ZipFile(archive_bytes) as archive:
        with pytest.raises(FileExistsError):
            _extract_entries(archive, manifest.entries, tmp_path, ZipSafetyPolicy())
    assert target.read_bytes() == b"existente"
