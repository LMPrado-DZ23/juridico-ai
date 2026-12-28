"""Audita evidências de CI da matriz sem promover linhas automaticamente."""
import argparse
import csv
import json
import os
import io
import hashlib
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = "LMPrado-DZ23/juridico-ai"
WEB_JOB = "Web — typecheck, testes e build"
RULES = {
    "FE-01-01": (WEB_JOB, "Install dependencies"),
    "FE-01-02": (WEB_JOB, "Production build"),
    "FE-01-03": (WEB_JOB, "Frontend lint — Web, Mobile e Desktop"),
    "FE-01-04": (WEB_JOB, "Typecheck"),
    "FE-01-05": (WEB_JOB, "Unit and contract tests"),
    "FE-01-06": (WEB_JOB, "Public E2E, axe and keyboard"),
    "FE-01-07": (WEB_JOB, "Production build"),
}
REQUIRED_STEPS = {
    "FE-01-07": ("Typecheck", "Unit and contract tests", "Frontend lint — Web, Mobile e Desktop", "Production build"),
}


def run(*args):
    return subprocess.check_output(args, cwd=ROOT, text=True, encoding="utf-8").strip()


def ancestor(sha, delivered):
    return subprocess.run(["git", "merge-base", "--is-ancestor", sha, delivered], cwd=ROOT,
                          capture_output=True).returncode == 0


def valid_run(metadata, jobs, run_id, sha, branch, requirement):
    rule = RULES.get(requirement)
    return bool(rule and str(metadata.get("id")) == run_id
                and metadata.get("head_sha") == sha
                and metadata.get("head_branch") == branch
                and metadata.get("event") in {"push", "workflow_dispatch"}
                and metadata.get("status") == "completed" and metadata.get("conclusion") == "success"
                and metadata.get("path", "").split("@")[0] == ".github/workflows/frontend.yml"
                and all(metadata.get(key, {}).get("full_name", "").casefold() == REPO.casefold()
                        for key in ("repository", "head_repository"))
                and any(job.get("name") == rule[0] and job.get("head_sha") == sha
                        and job.get("conclusion") == "success"
                        and all(any(step.get("name") == name and step.get("conclusion") == "success"
                                    for step in job.get("steps", []))
                                for name in REQUIRED_STEPS.get(requirement, (rule[1],))) for job in jobs))


def affects_delivery(path):
    return (path.startswith(("apps/", "packages/", ".github/workflows/", "scripts/"))
            or path in {"package.json", "package-lock.json", "pnpm-lock.yaml"})


def changed_code(sha, delivered):
    tracked = run("git", "diff", "--name-only", sha, delivered).splitlines()
    local = run("git", "diff", "--name-only", "HEAD").splitlines()
    untracked = run("git", "ls-files", "--others", "--exclude-standard").splitlines()
    return any(affects_delivery(path) for path in tracked + local + untracked)


BASE = "353b29f03370d954bddb01228dac24125e7b1f2e"
GATES = {"G-WEB-1", "G-WEB-2", "G-WEB-3", "G-MOB", "G-DESK", "PILOTO",
         "FECHAMENTO_PILOTO", "G-ESC-1", "G-ESC-2", "POS_PILOTO"}
ESTADOS = {"PASS", "CI_VERIFIED", "LOCAL_VERIFIED", "STATIC_VERIFIED", "PARTIAL",
           "NOT_VERIFIED", "NOT_RUN", "BLOCKED_BY_BACKEND", "BLOCKED_BY_EXTERNAL_DEPENDENCY",
           "BLOCKED_BY_OWNER_DECISION", "BLOCKED_TECHNICAL", "N/A", "WAIVED"}
REFERENCE_FILE = "docs/frontend/PORTOES_REFERENCIA.csv"
REFERENCE_HASH = "1517ceccf2ca8df6a1c76e19e2afbe2ea089b24a96a781b4ced3a483552d0e52"


def plan_entries(plan):
    section = plan.split("### 30.2 ", 1)[1].split("### 30.3 ", 1)[0]
    entries = {}
    for line in section.splitlines():
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if len(cells) == 7 and re.fullmatch(r"ADV-[0-9]+[a-z]?", cells[0]):
            if cells[0] in entries:
                raise ValueError("ID ADV duplicado no plano")
            entries[cells[0]] = cells
    return entries


def validate_matrix(rows, baseline, plan, reference):
    errors = []
    by_id = {row["id"]: row for row in rows}
    if len(by_id) != len(rows):
        errors.append("IDs duplicados na matriz")
    original = {row["id"]: row for row in baseline}
    for ident, old in original.items():
        current = by_id.get(ident)
        if current is None:
            errors.append(ident + " removido da referência")
            continue
        for field in ("prioridade", "requisito", "teste"):
            if current[field] != old[field]:
                errors.append(ident + " alterou " + field)
    reference_by_id = {row["id"]: row for row in reference}
    if len(reference_by_id) != len(reference):
        errors.append("IDs duplicados na referência de portões")
    if set(reference_by_id) != set(by_id):
        errors.append("IDs da matriz divergem da referência de portões")
    for ident, row in by_id.items():
        ref = reference_by_id.get(ident)
        if not ref or any(row[field] != ref[field] for field in ("prioridade", "portao")):
            errors.append(ident + " alterou prioridade ou portão da referência")
        if row["portao"] not in GATES:
            errors.append(ident + " portão inválido")
        if row["estado"] not in ESTADOS:
            errors.append(ident + " estado inválido")
    entries = plan_entries(plan)
    if len(entries) != 30:
        errors.append("Quantidade de IDs ADV do plano diverge da referência inicial")
    for ident, cells in entries.items():
        row = by_id.get("FE-" + ident)
        if not row:
            errors.append(ident + " ausente na matriz frontend")
            continue
        if (row["requisito"] != ident + " — " + cells[3] or row["teste"] != cells[4]
                or row["portao"] != cells[5].split()[0] or row["prioridade"] != cells[6]):
            errors.append(ident + " diverge do plano")
    for ident in by_id:
        if ident not in original and ident not in {"FE-" + item for item in entries}:
            errors.append(ident + " adição exige revisão do denominador")
    return errors


def reference_from_event():
    event_path = os.environ.get("GITHUB_EVENT_PATH")
    if not event_path:
        return BASE
    event = json.loads(Path(event_path).read_text(encoding="utf-8"))
    sha = event.get("pull_request", {}).get("base", {}).get("sha") or event.get("before", "")
    return sha if re.fullmatch(r"[0-9a-f]{40}", sha) and sha != "0" * 40 else BASE


def reference_changed(reference_sha, normalized):
    result = subprocess.run(["git", "show", f"{reference_sha}:{REFERENCE_FILE}"], cwd=ROOT,
                            capture_output=True)
    if result.returncode != 0:
        # A referência ainda não existe na base de fase inicial.
        if subprocess.run(["git", "cat-file", "-e", reference_sha + "^{commit}"], cwd=ROOT,
                          capture_output=True).returncode != 0:
            raise ValueError("SHA da referência indisponível")
        return False
    return result.stdout.replace(b"\r\n", b"\n") != normalized


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--delivered", default="HEAD")
    parser.add_argument("--branch", default="fase/web")
    parser.add_argument("--verify-github", action="store_true")
    args = parser.parse_args()
    delivered = run("git", "rev-parse", "--verify", f"{args.delivered}^{{commit}}")
    with (ROOT / "docs/frontend/ACEITE.csv").open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    baseline = list(csv.DictReader(io.StringIO(run("git", "show", BASE + ":docs/frontend/ACEITE.csv"))))
    plan = run("git", "show", BASE + ":docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md")
    reference_bytes = (ROOT / REFERENCE_FILE).read_bytes()
    # A referência inicial exige revisão independente. Alterações posteriores
    # exigem aprovação do dono e atualização explícita do verificador.
    normalized = reference_bytes.replace(b"\r\n", b"\n")
    digest = hashlib.sha256(normalized).hexdigest()
    reference = list(csv.DictReader(io.StringIO(normalized.decode("utf-8-sig"))))
    errors, cache = validate_matrix(rows, baseline, plan, reference), {}
    if reference_changed(reference_from_event(), normalized):
        errors.append("Referência de portões diverge da base Git; exige aprovação do dono e revisão independente")
    if digest != REFERENCE_HASH:
        errors.append("Referência de portões alterada sem atualização aprovada do verificador")
    for row in rows:
        if row["estado"] == "PASS":
            errors.append(row["id"] + " PASS manual exige revisão e evidência independente")
            continue
        if row["estado"] != "CI_VERIFIED":
            continue
        sha = row["sha"]
        links = re.findall(r"https://github\.com/LMPrado-DZ23/juridico-ai/actions/runs/(\d+)(?=[/?#\s),;]|$)", row["evidencia"], re.I)
        if not re.fullmatch(r"[0-9a-f]{40}", sha) or not links or row["nivel_ci"] != "branch" or not ancestor(sha, delivered):
            errors.append(row["id"] + " evidência ou ancestralidade inválida")
            continue
        if changed_code(sha, delivered):
            errors.append(row["id"] + " código alterado após a evidência de CI")
            continue
        if not args.verify_github:
            errors.append(row["id"] + " CI remoto não consultado; use --verify-github")
        else:
            key = links[0]
            if key not in cache:
                base = f"repos/{REPO}/actions/runs/{key}"
                cache[key] = (json.loads(run("gh", "api", base)),
                              json.loads(run("gh", "api", base + "/jobs?per_page=100"))["jobs"])
            if not valid_run(*cache[key], key, sha, args.branch, row["id"]):
                errors.append(row["id"] + " CI sem correspondência comprovada")
    for error in errors:
        print(error)
    claims = sum(row["estado"] in {"CI_VERIFIED", "PASS"} for row in rows)
    print(f"SHA {delivered} | linhas {len(rows)} | aceites declarados {claims} | erros {len(errors)} | consultas CI {len(cache)}")
    return bool(errors)


if __name__ == "__main__":
    raise SystemExit(main())
