import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "frontend_aceite_audit", Path(__file__).resolve().parents[1] / "frontend-aceite-audit.py"
)
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class AuditTest(unittest.TestCase):
    def setUp(self):
        self.sha = "a" * 40
        self.meta = {
            "id": 123, "head_sha": self.sha, "head_branch": "fase/web", "event": "push",
            "status": "completed", "conclusion": "success", "path": ".github/workflows/frontend.yml",
            "repository": {"full_name": audit.REPO}, "head_repository": {"full_name": audit.REPO},
        }
        self.jobs = [{"name": audit.WEB_JOB, "head_sha": self.sha, "conclusion": "success",
                      "steps": [{"name": "Typecheck", "conclusion": "success"}]}]

    def valid(self):
        return audit.valid_run(self.meta, self.jobs, "123", self.sha, "fase/web", "FE-01-04")

    def test_rejects_wrong_branch_sha_fork_and_failure(self):
        self.assertTrue(self.valid())
        for key, value in [("head_branch", "fatia/outra"), ("head_sha", "b" * 40),
                           ("head_repository", {"full_name": "fork/repo"}),
                           ("conclusion", "failure")]:
            original = self.meta[key]
            self.meta[key] = value
            self.assertFalse(self.valid())
            self.meta[key] = original

    def test_rejects_unrelated_or_skipped_step(self):
        self.jobs[0]["steps"][0]["conclusion"] = "skipped"
        self.assertFalse(self.valid())
        self.jobs[0]["steps"][0] = {"name": "Production build", "conclusion": "success"}
        self.assertFalse(self.valid())

    def test_matrix_rejects_removed_changed_and_unplanned_requirements(self):
        import csv
        import io
        baseline = list(csv.DictReader(io.StringIO(audit.run("git", "show", audit.BASE + ":docs/frontend/ACEITE.csv"))))
        with (audit.ROOT / "docs/frontend/ACEITE.csv").open(encoding="utf-8-sig", newline="") as file:
            rows = list(csv.DictReader(file))
        plan = audit.run("git", "show", audit.BASE + ":docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md")
        with (audit.ROOT / audit.REFERENCE_FILE).open(encoding="utf-8-sig", newline="") as file:
            reference = list(csv.DictReader(file))
        self.assertEqual(audit.validate_matrix(rows, baseline, plan, reference), [])
        changed = [dict(row) for row in rows]
        changed[0]["prioridade"] = "SHOULD"
        self.assertTrue(audit.validate_matrix(changed, baseline, plan, reference))
        self.assertTrue(audit.validate_matrix(rows[1:], baseline, plan, reference))
        changed[0]["prioridade"] = rows[0]["prioridade"]
        changed[0]["portao"] = "POS_PILOTO"
        self.assertTrue(any("portão da referência" in error for error in audit.validate_matrix(changed, baseline, plan, reference)))
        changed[0]["portao"] = rows[0]["portao"]
        changed[0]["estado"] = "INVENTADO"
        self.assertTrue(any("estado inválido" in error for error in audit.validate_matrix(changed, baseline, plan, reference)))
        next(row for row in changed if row["id"] == "FE-ADV-07b")["portao"] = "G-WEB-1"
        self.assertTrue(any("ADV-07b" in error for error in audit.validate_matrix(changed, baseline, plan, reference)))

    def test_composite_evidence_requires_all_steps(self):
        self.assertFalse(audit.valid_run(self.meta, self.jobs, "123", self.sha, "fase/web", "FE-01-07"))
        self.jobs[0]["steps"] = [{"name": name, "conclusion": "success"}
                                for name in audit.REQUIRED_STEPS["FE-01-07"]]
        self.assertTrue(audit.valid_run(self.meta, self.jobs, "123", self.sha, "fase/web", "FE-01-07"))

    def test_reference_changes_against_existing_git_base(self):
        from unittest.mock import patch
        from subprocess import CompletedProcess
        with patch.object(audit.subprocess, "run", return_value=CompletedProcess([], 0, stdout=b"id,portao\nA,G-WEB-1\n")):
            self.assertFalse(audit.reference_changed("a" * 40, b"id,portao\nA,G-WEB-1\n"))
            self.assertTrue(audit.reference_changed("a" * 40, b"id,portao\nA,POS_PILOTO\n"))


if __name__ == "__main__":
    unittest.main()
