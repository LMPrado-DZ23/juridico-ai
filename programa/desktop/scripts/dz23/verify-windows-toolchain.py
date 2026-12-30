#!/usr/bin/env python3
"""Confere Go Windows contra o ZIP original pinado, sem executar ou baixar.

Uso: python -B verify-windows-toolchain.py --prepared ROOT --cache CACHE
ROOT/toolchain/go deve reproduzir todo o conteúdo go/ do ZIP. O manifesto
local não é fonte de confiança e não é lido. Outros serviços em ROOT ficam
fora do escopo. A CLI usa exclusivamente PINS[go] do preparador versionado.

Build/CI somente, em diretórios controlados por job exclusivo: esta conferência
não impede alterações posteriores por outro processo. O chamador deve manter
essa exclusividade até executar a ferramenta. Nenhum arquivo local é alterado;
o snapshot temporário do ZIP é gerenciado pelo preparador.
"""
from __future__ import annotations

import argparse
from contextlib import ExitStack
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import stat
import sys
import zipfile


_spec = importlib.util.spec_from_file_location(
    "dz23_toolchain_preparation", Path(__file__).with_name("prepare-windows-services.py")
)
prep = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = prep
_spec.loader.exec_module(prep)
GO_PIN = next(pin for pin in prep.PINS if pin.name == "go")


def checked_path(path: Path, *, directory: bool):
    """Verifica o nó e todos os ancestrais sem resolver links antes da checagem."""
    prep.no_links(path)
    info = path.lstat()
    if directory:
        if not stat.S_ISDIR(info.st_mode):
            raise prep.PreparationError("diretório obrigatório ausente ou inválido")
    elif not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise prep.PreparationError("ferramenta deve ser arquivo regular sem hardlink")
    return info


def inventory(root: Path) -> tuple[set[str], set[str]]:
    """Inventaria inclusive diretórios vazios, recusando links antes de descer."""
    files, directories = set(), set()
    pending = [root]
    while pending:
        parent = pending.pop()
        checked_path(parent, directory=True)
        with os.scandir(parent) as children:
            for child in children:
                path = Path(child.path)
                prep.no_links(path)
                info = path.lstat()
                relative = path.relative_to(root).as_posix()
                prep.safe_parts(relative)
                if stat.S_ISDIR(info.st_mode):
                    directories.add(relative)
                    pending.append(path)
                else:
                    checked_path(path, directory=False)
                    files.add(relative)
                if len(files) + len(directories) > prep.MAX_ENTRIES:
                    raise prep.PreparationError("limite de inventário excedido")
    return files, directories


def compare_file(archive, member, path: Path, size: int) -> None:
    info = checked_path(path, directory=False)
    if info.st_size != size:
        raise prep.PreparationError("tamanho da ferramenta diverge do ZIP pinado")
    actual_hash, expected_hash = hashlib.sha256(), hashlib.sha256()
    total = 0
    with path.open("rb") as actual, archive.open(member) as expected:
        opened = os.fstat(actual.fileno())
        if not stat.S_ISREG(opened.st_mode) or opened.st_nlink != 1:
            raise prep.PreparationError("ferramenta aberta deve ser regular sem hardlink")
        while True:
            expected_block = expected.read(prep.CHUNK)
            actual_block = actual.read(prep.CHUNK)
            if actual_block != expected_block:
                raise prep.PreparationError("conteúdo da ferramenta diverge do ZIP pinado")
            if not expected_block:
                break
            total += len(expected_block)
            if total > size:
                raise prep.PreparationError("tamanho do conteúdo excede o declarado")
            actual_hash.update(actual_block)
            expected_hash.update(expected_block)
    if total != size or actual_hash.digest() != expected_hash.digest():
        raise prep.PreparationError("tamanho ou digest da ferramenta diverge do ZIP pinado")


def verify_toolchain(prepared: Path, cache: Path, *, pin=GO_PIN) -> dict:
    """API para testes com pin injetável; a CLI não expõe essa substituição."""
    prep.validate_pin(pin)
    if (pin.name, pin.filename, pin.archive, pin.prefix, pin.destination,
            pin.algorithm, pin.encoding) != (
            "go", "go.zip", "zip", "go", "toolchain/go", "sha256", "hex"):
        raise prep.PreparationError("pin incompatível com a ferramenta Go Windows")
    if "bin/go.exe" not in pin.required:
        raise prep.PreparationError("pin deve exigir go/bin/go.exe")
    # Não normalizar junction/.. antes de inspecionar os ancestrais.
    if any(".." in Path(path).parts for path in (prepared, cache)):
        raise prep.PreparationError("caminho local não pode conter componente pai")
    # abspath é lexical: resolve() ocultaria junctions/symlinks dos ancestrais.
    prepared = Path(os.path.abspath(prepared))
    cache = Path(os.path.abspath(cache))
    checked_path(prepared, directory=True)
    checked_path(cache, directory=True)
    root = prepared / "toolchain/go"
    checked_path(root, directory=True)
    with ExitStack() as stack:
        snapshot, _ = prep.verified_snapshot(cache / pin.filename, pin, stack)
        archive, entries = prep.plan_archive(snapshot, pin)
        stack.enter_context(archive)
        expected_files, expected_directories = {}, set()
        for member, relative, directory, size in entries:
            name = "/".join(relative)
            for length in range(1, len(relative)):
                expected_directories.add("/".join(relative[:length]))
            if directory:
                expected_directories.add(name)
            else:
                expected_files[name] = (member, relative, size)
        if "bin/go.exe" not in expected_files:
            raise prep.PreparationError("go/bin/go.exe ausente do ZIP pinado")
        actual_files, actual_directories = inventory(root)
        if actual_files != set(expected_files) or actual_directories != expected_directories:
            raise prep.PreparationError("inventário da ferramenta diverge do ZIP pinado")
        total = 0
        for member, relative, size in expected_files.values():
            compare_file(archive, member, root.joinpath(*relative), size)
            total += size
    return {"artifact": "go", "version": pin.version, "archive_sha256": pin.digest,
            "destination": "toolchain/go", "files": len(expected_files), "bytes": total}


class PrivateArgumentParser(argparse.ArgumentParser):
    def error(self, message):
        # argparse normalmente ecoa argumentos inválidos, que podem conter PII.
        self.exit(1, "Erro: argumentos inválidos; use --prepared e --cache.\n")


def main(argv=None) -> int:
    parser = PrivateArgumentParser(description="Verifica Go Windows offline contra o ZIP pinado.")
    parser.add_argument("--prepared", type=Path, required=True)
    parser.add_argument("--cache", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        result = verify_toolchain(args.prepared, args.cache, pin=GO_PIN)
    except (prep.PreparationError, OSError, ValueError, zipfile.BadZipFile, EOFError):
        print("Erro: ferramenta Go não verificada; confira cache e preparação íntegros.", file=sys.stderr)
        return 1
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
