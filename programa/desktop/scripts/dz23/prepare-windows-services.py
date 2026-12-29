#!/usr/bin/env python3
"""Prepara artefatos Windows amd64 para build/CI, usando só Python stdlib.

Exemplo (cache local, nenhuma rede):
  python -B prepare-windows-services.py --destination TEMP/NOVO_DESTINO \
      --cache TEMP/ARQUIVOS --offline

Destino deve ser novo, sob o temporário do sistema ou um diretório chamado
build. Nunca reutiliza instalação, .pin ou manifesto como prova de conteúdo.
Não compila GoTrue, não executa binários/scripts e não inicia serviços.
Falha de escrita deixa o destino novo incompleto, sem manifesto final; escolha
outro destino para repetir. Nenhum diretório é apagado por este programa.
Use diretórios de build/cache controlados pelo job, sem escritores concorrentes.
"""
from __future__ import annotations

import argparse
import base64
from contextlib import ExitStack
from dataclasses import dataclass
import hashlib
import json
import os
from pathlib import Path, PureWindowsPath
import re
import stat
import sys
import tarfile
import tempfile
import unicodedata
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, build_opener
import zipfile


class PreparationError(Exception):
    """Entrada recusada antes da publicação de um manifesto de preparação."""


@dataclass(frozen=True)
class Pin:
    name: str
    version: str
    url: str
    filename: str
    algorithm: str
    digest: str
    encoding: str
    archive: str
    prefix: str
    destination: str
    required: tuple[str, ...]


# Versões PG/PostgREST e origem GoTrue seguem fetch-local-stack.sh.
# Digests abaixo são dos arquivos WINDOWS, não dos artefatos Darwin da base.
PINS = (
    Pin("go", "1.25.8", "https://go.dev/dl/go1.25.8.windows-amd64.zip", "go.zip",
        "sha256", "8d4ed9a270b33df7a6d3ff3a5316e103e0042fcc4f0c9a80e40378700bab6794", "hex",
        "zip", "go", "toolchain/go", ("bin/go.exe", "LICENSE")),
    Pin("postgrest", "v14.12",
        "https://github.com/PostgREST/postgrest/releases/download/v14.12/postgrest-v14.12-windows-x86-64.zip",
        "postgrest.zip", "sha256", "0265772defae0fc24615ccb1e5a40c3f81d59f8f2fbc57ab20ac8e1d1aa7d0a3",
        "hex", "zip", "", "bin", ("postgrest.exe",)),
    Pin("postgres", "17.11.0-beta.19",
        "https://registry.npmjs.org/@embedded-postgres/windows-x64/-/windows-x64-17.11.0-beta.19.tgz",
        "postgres.tgz", "sha512", "z1/SIyBulCYPWYsLWDkgniAYqSd2KBc48zwPOPpyu2YGYIoQ5kRCU6bEJ2q/lcsBuseAdWAn1lBg7KiI/pIg4Q==",
        "base64", "tgz", "package/native", "bin/pg",
        ("bin/postgres.exe", "bin/initdb.exe", "bin/pg_ctl.exe",
         "share/extension/pgcrypto.control", "share/extension/pg_trgm.control")),
)
MAX_ARCHIVE_BYTES = 512 * 1024 * 1024
MAX_EXPANDED_BYTES = 2 * 1024 * 1024 * 1024
MAX_ENTRIES = 100_000
CHUNK = 1024 * 1024
HOSTS = {"go.dev", "dl.google.com", "github.com", "release-assets.githubusercontent.com", "registry.npmjs.org"}
RESERVED = re.compile(r"^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)", re.IGNORECASE)


def safe_parts(name: str) -> tuple[str, ...]:
    if not name or "\\" in name or name.startswith("/") or PureWindowsPath(name).drive:
        raise PreparationError("caminho absoluto ou separador inválido no arquivo")
    parts = tuple(name.removesuffix("/").split("/"))
    for part in parts:
        if (part in ("", ".", "..") or part.endswith((".", " ")) or RESERVED.match(part)
                or any(ord(c) < 32 or c in '<>:"|?*' for c in part)):
            raise PreparationError("caminho inseguro ou nome reservado no arquivo")
    return parts


def no_links(path: Path) -> None:
    """Recusa symlinks e reparse points/junctions em todos os ancestrais existentes."""
    for item in (path, *path.parents):
        try:
            info = item.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(info.st_mode) or getattr(info, "st_file_attributes", 0) & 0x400:
            raise PreparationError("link ou reparse point no caminho local")


def validate_url(url: str) -> None:
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or parsed.hostname not in HOSTS or parsed.username
            or parsed.password or parsed.port not in (None, 443) or parsed.fragment):
        raise PreparationError("origem HTTPS não autorizada")


def expected_digest(pin: Pin) -> bytes:
    if (pin.algorithm, pin.encoding) not in (("sha256", "hex"), ("sha512", "base64")):
        raise PreparationError("algoritmo ou codificação do digest não permitido")
    try:
        value = bytes.fromhex(pin.digest) if pin.encoding == "hex" else base64.b64decode(pin.digest, validate=True)
    except ValueError as exc:
        raise PreparationError("digest inválido") from exc
    if len(value) != hashlib.new(pin.algorithm).digest_size:
        raise PreparationError("comprimento do digest inválido")
    return value


def validate_pin(pin: Pin) -> None:
    expected_digest(pin)
    validate_url(pin.url)
    if urlsplit(pin.url).query:
        raise PreparationError("pin público não pode conter query de credencial")
    if len(safe_parts(pin.filename)) != 1 or not re.fullmatch(r"[a-z0-9-]+", pin.name):
        raise PreparationError("identificador ou nome do cache inválido")
    if pin.archive not in ("zip", "tgz") or not pin.required:
        raise PreparationError("formato ou arquivos obrigatórios ausentes")
    if pin.prefix:
        safe_parts(pin.prefix)
    safe_parts(pin.destination)
    for name in pin.required:
        safe_parts(name)


class SafeRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        validate_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def copy_hashed(source, target, algorithm: str, limit: int) -> tuple[int, str]:
    hasher = hashlib.new(algorithm)
    size = 0
    while block := source.read(CHUNK):
        size += len(block)
        if size > limit:
            raise PreparationError("limite de bytes excedido")
        hasher.update(block)
        target.write(block)
    return size, hasher.hexdigest()


def download(pin: Pin, path: Path) -> None:
    """Só baixa; nunca executa. Publicação do cache é exclusiva, sem substituição."""
    validate_url(pin.url)
    with tempfile.TemporaryFile(dir=path.parent) as temporary:
        try:
            with build_opener(SafeRedirect()).open(pin.url, timeout=60) as response:
                validate_url(response.geturl())
                _, digest = copy_hashed(response, temporary, pin.algorithm, MAX_ARCHIVE_BYTES)
        except PreparationError:
            raise
        except OSError as exc:
            raise PreparationError(f"download não concluído: {pin.name}") from exc
        if bytes.fromhex(digest) != expected_digest(pin):
            raise PreparationError(f"digest divergente no download: {pin.name}")
        temporary.seek(0)
        # Uma disputa deixa o cache existente intacto. Cache incompleto nunca
        # será confiado: a próxima execução obrigatoriamente confere seu hash.
        with path.open("xb") as output:
            copy_hashed(temporary, output, pin.algorithm, MAX_ARCHIVE_BYTES)


def verified_snapshot(path: Path, pin: Pin, stack: ExitStack):
    no_links(path)
    info = path.stat()
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise PreparationError("cache deve ser arquivo regular, sem hardlink")
    snapshot = stack.enter_context(tempfile.TemporaryFile())
    with path.open("rb") as source:
        size, digest = copy_hashed(source, snapshot, pin.algorithm, MAX_ARCHIVE_BYTES)
    if bytes.fromhex(digest) != expected_digest(pin):
        raise PreparationError(f"digest divergente no cache: {pin.name}")
    snapshot.seek(0)
    return snapshot, size


class Names:
    """Detecta colisões Windows, duplicatas e arquivo usado como diretório."""
    def __init__(self):
        self.declared = set()
        self.files = set()
        self.parents = set()
        self.spellings = {}

    def add(self, parts, directory):
        key = unicodedata.normalize("NFC", "/".join(parts)).casefold()
        if key in self.declared or (not directory and key in self.parents):
            raise PreparationError("entrada duplicada ou conflito arquivo/diretório")
        for i in range(1, len(parts) + 1):
            spelling = "/".join(parts[:i])
            canonical = unicodedata.normalize("NFC", spelling).casefold()
            previous = self.spellings.setdefault(canonical, spelling)
            if previous != spelling:
                raise PreparationError("colisão de nomes Windows")
            if i < len(parts):
                if canonical in self.files:
                    raise PreparationError("conflito arquivo/diretório")
                self.parents.add(canonical)
        self.declared.add(key)
        if not directory:
            self.files.add(key)


def plan_archive(snapshot, pin: Pin):
    """Valida TODOS os membros antes de escrever, inclusive fora do prefixo usado."""
    archive = zipfile.ZipFile(snapshot) if pin.archive == "zip" else tarfile.open(fileobj=snapshot, mode="r:gz")
    entries = []
    names = Names()
    prefix = safe_parts(pin.prefix) if pin.prefix else ()
    total = 0
    try:
        members = archive.infolist() if pin.archive == "zip" else archive
        for count, member in enumerate(members, 1):
            if count > MAX_ENTRIES:
                raise PreparationError("limite de entradas excedido")
            if pin.archive == "zip":
                name = member.orig_filename
                directory = member.is_dir()
                mode = stat.S_IFMT(member.external_attr >> 16)
                if (mode not in (0, stat.S_IFREG, stat.S_IFDIR) or member.flag_bits & 1
                        or member.external_attr & 0x400 or (mode == stat.S_IFDIR and not directory)):
                    raise PreparationError("tipo ZIP, link ou entrada cifrada não permitido")
                size = member.file_size
            else:
                name = member.name
                directory = member.isdir()
                if not (member.isfile() or directory) or member.issparse():
                    raise PreparationError("tipo TAR ou link não permitido")
                size = member.size
            parts = safe_parts(name)
            names.add(parts, directory)
            if size < 0 or (directory and size):
                raise PreparationError("tamanho de entrada inválido")
            total += size
            if total > MAX_EXPANDED_BYTES:
                raise PreparationError("limite de expansão excedido")
            if parts[:len(prefix)] == prefix and len(parts) > len(prefix):
                relative = parts[len(prefix):]
                entries.append((member, relative, directory, size))
        files = {"/".join(parts) for _, parts, directory, _ in entries if not directory}
        if not set(pin.required).issubset(files):
            raise PreparationError(f"arquivo obrigatório ausente: {pin.name}")
        return archive, entries
    except Exception:
        archive.close()
        raise


def validate_destination(destination: Path) -> Path:
    destination = Path(os.path.abspath(destination))
    no_links(destination)
    # Windows pode representar o mesmo diretório temporário por um alias 8.3
    # (por exemplo, RUNNER~1) em um argumento e pelo caminho longo em
    # tempfile.gettempdir(). Canonicalize depois da checagem de reparse points;
    # assim a comparação não depende da forma textual do caminho e não passa
    # por cima de um link não confiável.
    destination = Path(os.path.realpath(destination))
    no_links(destination)
    if destination.exists():
        raise PreparationError("destino já existe; escolha um diretório novo de build/temp")
    if not destination.parent.is_dir():
        raise PreparationError("pai do destino deve existir")
    temp = Path(os.path.realpath(tempfile.gettempdir()))
    if not destination.is_relative_to(temp) and not any(p.name.casefold() == "build" for p in destination.parents):
        raise PreparationError("destino deve ficar em build ou no temporário do sistema")
    return destination


def publish_manifest(destination: Path, manifest: dict) -> None:
    """Publica JSON completo sem substituir final existente (job exclusivo).

    O hardlink no mesmo diretório publica atomicamente e recusa colisão tanto
    em Windows quanto em POSIX. Sem suporte a hardlinks, falha sem fallback
    para cópia ou replace. A limpeza alcança apenas o temporário criado aqui.
    """
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", newline="\n", dir=destination,
            prefix=".manifest-", suffix=".tmp", delete=False,
        ) as output:
            temporary = Path(output.name)
            json.dump(manifest, output, ensure_ascii=False, indent=2)
            output.write("\n")
            output.flush()
            os.fsync(output.fileno())
        # Arquivo fechado antes da publicação; nenhuma janela exists()/rename().
        os.link(temporary, destination / "manifest.json")
    finally:
        if temporary is not None:
            temporary.unlink()


def prepare(destination: Path, cache: Path, *, pins=PINS, offline=False) -> dict:
    destination = validate_destination(Path(destination))
    cache = Path(os.path.abspath(cache))
    no_links(cache)
    if not cache.is_dir():
        raise PreparationError("diretório de cache deve existir")
    pins = tuple(pins)
    if not pins or len({p.name for p in pins}) != len(pins) or len({p.filename.casefold() for p in pins}) != len(pins):
        raise PreparationError("pins ausentes ou duplicados")
    planned = []
    with ExitStack() as stack:
        output_names = Names()
        output_names.add(("manifest.json",), False)
        for pin in pins:
            validate_pin(pin)
            path = cache / pin.filename
            no_links(path)
            if not path.exists():
                if offline:
                    raise PreparationError(f"arquivo ausente no cache offline: {pin.name}")
                download(pin, path)
            snapshot, archive_size = verified_snapshot(path, pin, stack)
            archive, entries = plan_archive(snapshot, pin)
            stack.enter_context(archive)
            for _, relative, directory, _ in entries:
                output_names.add(safe_parts(pin.destination) + relative, directory)
            planned.append((pin, archive_size, archive, entries))
        # Só depois dos hashes e da validação completa de TODOS os arquivos.
        no_links(destination)
        destination.mkdir(exist_ok=False)
        manifest = {"schema": 1, "target": "windows-amd64", "purpose": "build-ci", "artifacts": []}
        for pin, archive_size, archive, entries in planned:
            artifact = {"name": pin.name, "version": pin.version, "url": pin.url,
                        "archive": pin.filename, "archive_bytes": archive_size,
                        "algorithm": pin.algorithm, "digest": pin.digest, "encoding": pin.encoding,
                        "destination": pin.destination, "files": []}
            for member, relative, directory, size in entries:
                target = destination.joinpath(*safe_parts(pin.destination), *relative)
                no_links(target)
                if directory:
                    target.mkdir(parents=True, exist_ok=True)
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                source = archive.open(member) if pin.archive == "zip" else archive.extractfile(member)
                with source, target.open("xb") as output:
                    actual_size, digest = copy_hashed(source, output, "sha256", size)
                if actual_size != size:
                    raise PreparationError("tamanho extraído diverge do declarado")
                artifact["files"].append({"path": target.relative_to(destination).as_posix(), "bytes": actual_size, "sha256": digest})
            artifact["files"].sort(key=lambda f: f["path"])
            manifest["artifacts"].append(artifact)
        # Nenhum caminho pessoal, credencial ou URL temporária assinada no JSON.
        publish_manifest(destination, manifest)
        return manifest


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Prepara Go, PostgREST e PostgreSQL Windows amd64 para build; não executa serviços.")
    parser.add_argument("--destination", type=Path, required=True, help="diretório NOVO sob build/temp")
    parser.add_argument("--cache", type=Path, required=True, help="diretório existente com go.zip, postgrest.zip, postgres.tgz")
    parser.add_argument("--offline", action="store_true", help="falha se faltar arquivo; nunca usa rede")
    args = parser.parse_args(argv)
    try:
        result = prepare(args.destination, args.cache, offline=args.offline)
    except (PreparationError, OSError, ValueError, zipfile.BadZipFile, tarfile.TarError) as exc:
        # Não imprime URLs redirecionadas, credenciais de proxy nem caminhos pessoais.
        message = str(exc) if isinstance(exc, PreparationError) else "falha de arquivo ou transporte; preparação não concluída"
        print(f"Erro: {message}", file=sys.stderr)
        return 1
    print(json.dumps({"target": result["target"], "artifacts": [a["name"] for a in result["artifacts"]], "manifest": "manifest.json"}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
