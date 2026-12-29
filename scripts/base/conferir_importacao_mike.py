"""Confere somente a importação imutável AP-01, sem executar a base."""

import json
import hashlib
import stat
import subprocess
import tempfile
import zipfile
from pathlib import Path

IMPORT_COMMIT = "08d2995533265a28eb57bbca936ee9b32decca3b"
UPSTREAM_TREE = "08991aa08480f13be2e5f898dba7143ec9fb1c11"
ROOT = Path(__file__).resolve().parents[2]
GITLEAKS_VERSION = "8.30.0"
# Ocorrências inspecionadas por revisor independente; somente na árvore fixa acima.
GROUPS = (
    ("jwt", "backend/src/__tests__/supabaseJwtSecret.test.ts", (20,)),
    ("jwt", "backend/src/lib/__tests__/runtimeConfig.test.ts", (34, 36)),
    (
        "generic-api-key",
        "backend/src/lib/llm/pi/pi.providers.test.ts",
        (194, 203, 212, 221),
    ),
    (
        "aws-access-token",
        "backend/src/lib/observability/sentry.test.ts",
        (828, 846, 849),
    ),
    ("aws-access-token", "packages/client/src/sentryEvent.test.ts", (354, 372, 375)),
    ("jwt", "scripts/lib/local-secrets.sh", (241, 242)),
    ("generic-api-key", "word-addin/e2e/auth.spec.ts", (147,)),
)
EXPECTED = {(rule, path, line) for rule, path, lines in GROUPS for line in lines}


def classify(findings, snapshot):
    """Recusa diferenças; nunca imprime Match/Secret ou conteúdo dos arquivos."""
    if not isinstance(findings, list):
        raise ValueError("Relatório deve ser uma lista")
    snapshot = snapshot.resolve()
    observed = set()
    for item in findings:
        if not isinstance(item, dict):
            raise ValueError("Ocorrência deve ser um objeto")
        if any(
            not isinstance(item.get(field), str) or not item[field]
            for field in ("File", "RuleID")
        ):
            raise ValueError("Campo textual inválido")
        if type(item.get("StartLine")) is not int or item["StartLine"] < 1:
            raise ValueError("Número de linha inválido")
        path = Path(item["File"])
        if ".." in path.parts:
            raise ValueError("Caminho fora da cópia conferida")
        path = (snapshot / path).resolve().relative_to(snapshot)
        key = (item["RuleID"], path.as_posix(), item["StartLine"])
        if key in observed:
            raise ValueError("Ocorrência duplicada")
        observed.add(key)
    if observed != EXPECTED:
        raise ValueError(
            f"Varredura diferente da triagem: novas={len(observed - EXPECTED)}, "
            f"ausentes={len(EXPECTED - observed)}"
        )
    return len(observed)


def validate_archive(archive, entries):
    """Compara todos os arquivos do ZIP com blobs Git; recusa tipos não regulares."""
    expected = {}
    for raw in entries:
        metadata, name = raw.split(b"\t", 1)
        mode, kind, digest = metadata.split()
        if mode not in (b"100644", b"100755") or kind != b"blob":
            raise ValueError("Tipo de entrada Git não suportado")
        path = name.decode("utf-8")
        if path in expected:
            raise ValueError("Entrada Git duplicada")
        expected[path] = (digest.decode("ascii"), mode == b"100755")
    observed = set()
    for item in archive.infolist():
        mode = item.external_attr >> 16
        dos_entry = item.create_system == 0 and mode == 0
        if item.is_dir():
            if not (stat.S_ISDIR(mode) or (dos_entry and item.external_attr & 0x10)):
                raise ValueError("Diretório ZIP com tipo divergente")
            continue
        if not (stat.S_ISREG(mode) or (dos_entry and not item.external_attr & 0x10)):
            raise ValueError("Arquivo ZIP não regular")
        if item.filename in observed or item.filename not in expected:
            raise ValueError("Arquivo ZIP extra ou duplicado")
        observed.add(item.filename)
        expected_digest, executable = expected[item.filename]
        if bool(mode & 0o111) != executable:
            raise ValueError("Modo executável ZIP diferente do Git")
        digest = hashlib.sha1(usedforsecurity=False)
        digest.update(b"blob " + str(item.file_size).encode("ascii") + b"\0")
        with archive.open(item) as content:
            for chunk in iter(lambda: content.read(1024 * 1024), b""):
                digest.update(chunk)
        if digest.hexdigest() != expected_digest:
            raise ValueError("Conteúdo ZIP diferente do blob Git")
    if observed != set(expected):
        raise ValueError("Arquivo Git ausente no ZIP")
    return len(observed)


def run(args, **kwargs):
    return subprocess.run(
        args, cwd=ROOT, capture_output=True, check=True, timeout=180, **kwargs
    )


def verify():
    scanner_version = run(["gitleaks", "version"], text=True).stdout.strip()
    if scanner_version != GITLEAKS_VERSION:
        raise ValueError("Versão do scanner diferente da triagem")
    run(["git", "merge-base", "--is-ancestor", IMPORT_COMMIT, "HEAD"])
    tree = run(
        ["git", "rev-parse", f"{IMPORT_COMMIT}:programa"], text=True
    ).stdout.strip()
    if tree != UPSTREAM_TREE:
        raise ValueError("Árvore importada diferente da origem fixada")
    entries = run(["git", "ls-tree", "-r", "-z", tree]).stdout.split(b"\0")
    entries = [entry for entry in entries if entry]
    if len(entries) != 2997 or sum(e.startswith(b"100755 ") for e in entries) != 17:
        raise ValueError("Quantidade de arquivos ou modos executáveis divergente")
    # Não usa configuração/allowlist da base e não executa seus scripts.
    with tempfile.TemporaryDirectory(prefix="dz23-ap01-proof-") as directory:
        temp = Path(directory)
        archive = temp / "base.zip"
        snapshot = temp / "source"
        snapshot.mkdir()
        run(
            [
                "git",
                "-c",
                "core.autocrlf=false",
                "archive",
                "--format=zip",
                f"--output={archive}",
                tree,
            ]
        )
        with zipfile.ZipFile(archive) as source:
            archived_files = validate_archive(source, entries)
            for entry in source.infolist():
                target = (snapshot / entry.filename).resolve()
                if not target.is_relative_to(snapshot.resolve()):
                    raise ValueError("Arquivo fora da cópia temporária")
            source.extractall(snapshot)
        config = temp / "default.toml"
        config.write_text("[extend]\nuseDefault = true\n", encoding="utf-8")
        report = temp / "scan.json"
        scan = subprocess.run(
            [
                "gitleaks",
                "dir",
                str(snapshot),
                "--config",
                str(config),
                "--ignore-gitleaks-allow",
                "--redact",
                "--no-banner",
                "--log-level",
                "error",
                "--max-target-megabytes",
                "0",
                "--report-format",
                "json",
                "--report-path",
                str(report),
            ],
            cwd=temp,
            capture_output=True,
            timeout=180,
        )
        if scan.stderr.strip():
            raise ValueError("Scanner relatou erro durante a varredura")
        if scan.returncode != 1 or not report.is_file():
            raise ValueError(
                f"Resultado inesperado da varredura: exit {scan.returncode}"
            )
        findings = json.loads(report.read_text(encoding="utf-8-sig"))
        reviewed = classify(findings, snapshot)
        return {
            "import_commit": IMPORT_COMMIT,
            "tree": tree,
            "files": len(entries),
            "archived_files_verified": archived_files,
            "executables": 17,
            "scanner_version": scanner_version,
            "scanner_exit": scan.returncode,
            "reviewed_occurrences": reviewed,
            "unclassified_occurrences": 0,
            "scope": "Identidade da importação e correspondência com triagem estática; não homologação",
        }


if __name__ == "__main__":
    try:
        print(json.dumps(verify(), ensure_ascii=True))
    except (
        ValueError,
        KeyError,
        OSError,
        zipfile.BadZipFile,
        subprocess.SubprocessError,
    ) as error:
        # Exceções de subprocesso podem carregar saída sensível: só o tipo é público.
        print(json.dumps({"status": "FAIL", "error_type": type(error).__name__}))
        raise SystemExit(1)
