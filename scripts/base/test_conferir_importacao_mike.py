import unittest
from pathlib import Path
from conferir_importacao_mike import EXPECTED, classify


REVIEWED = {
    ("jwt", "backend/src/__tests__/supabaseJwtSecret.test.ts", 20),
    ("jwt", "backend/src/lib/__tests__/runtimeConfig.test.ts", 34),
    ("jwt", "backend/src/lib/__tests__/runtimeConfig.test.ts", 36),
    ("generic-api-key", "backend/src/lib/llm/pi/pi.providers.test.ts", 194),
    ("generic-api-key", "backend/src/lib/llm/pi/pi.providers.test.ts", 203),
    ("generic-api-key", "backend/src/lib/llm/pi/pi.providers.test.ts", 212),
    ("generic-api-key", "backend/src/lib/llm/pi/pi.providers.test.ts", 221),
    ("aws-access-token", "backend/src/lib/observability/sentry.test.ts", 828),
    ("aws-access-token", "backend/src/lib/observability/sentry.test.ts", 846),
    ("aws-access-token", "backend/src/lib/observability/sentry.test.ts", 849),
    ("aws-access-token", "packages/client/src/sentryEvent.test.ts", 354),
    ("aws-access-token", "packages/client/src/sentryEvent.test.ts", 372),
    ("aws-access-token", "packages/client/src/sentryEvent.test.ts", 375),
    ("jwt", "scripts/lib/local-secrets.sh", 241),
    ("jwt", "scripts/lib/local-secrets.sh", 242),
    ("generic-api-key", "word-addin/e2e/auth.spec.ts", 147),
}


class ImportReviewTests(unittest.TestCase):
    def setUp(self):
        self.root = Path.cwd().resolve() / "synthetic-snapshot"
        self.findings = [
            {"RuleID": rule, "File": str(self.root / path), "StartLine": line}
            for rule, path, line in sorted(REVIEWED)
        ]

    def test_implementation_matches_independent_review(self):
        self.assertEqual(EXPECTED, REVIEWED)

    def test_malformed_report_is_controlled(self):
        for malformed in [
            None,
            {},
            "invalid",
            [None],
            ["invalid"],
            [{"RuleID": "jwt", "File": None, "StartLine": 1}],
            [{"RuleID": [], "File": "test", "StartLine": 1}],
            [{"RuleID": "jwt", "File": "test", "StartLine": True}],
            [{"RuleID": "jwt", "File": "test", "StartLine": 0}],
        ]:
            with self.subTest(report_type=type(malformed).__name__):
                with self.assertRaises(ValueError):
                    classify(malformed, self.root)

    def test_recognizes_exact_reviewed_set(self):
        self.assertEqual(classify(self.findings, self.root), 16)

    def test_rejects_new_occurrence(self):
        self.findings.append(
            {"RuleID": "jwt", "File": str(self.root / "new.txt"), "StartLine": 1}
        )
        with self.assertRaises(ValueError):
            classify(self.findings, self.root)

    def test_rejects_missing_occurrence(self):
        with self.assertRaises(ValueError):
            classify(self.findings[:-1], self.root)

    def test_rejects_changed_line(self):
        self.findings[0]["StartLine"] += 1
        with self.assertRaises(ValueError):
            classify(self.findings, self.root)

    def test_rejects_duplicate(self):
        with self.assertRaises(ValueError):
            classify([*self.findings, self.findings[0]], self.root)

    def test_rejects_different_snapshot(self):
        with self.assertRaises(ValueError):
            classify(self.findings, self.root / "another")

    def test_rejects_parent_path(self):
        self.findings[0]["File"] = "../outside.txt"
        with self.assertRaises(ValueError):
            classify(self.findings, self.root)


if __name__ == "__main__":
    unittest.main()
