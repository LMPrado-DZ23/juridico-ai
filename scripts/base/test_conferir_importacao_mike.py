import unittest
from pathlib import Path
from conferir_importacao_mike import EXPECTED, classify


class ImportReviewTests(unittest.TestCase):
    def setUp(self):
        self.root = Path.cwd().resolve() / "synthetic-snapshot"
        self.findings = [
            {"RuleID": rule, "File": str(self.root / path), "StartLine": line}
            for rule, path, line in sorted(EXPECTED)
        ]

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
