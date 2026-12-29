import unittest
import subprocess
from unittest.mock import patch
import hashlib
import io
import zipfile
from pathlib import Path
from conferir_importacao_mike import EXPECTED, classify, validate_archive, verify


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


class ArchiveIdentityTests(unittest.TestCase):
    def fixture(self, contents=None, mode=0o100644):
        expected = b"conteudo original\n"
        digest = hashlib.sha1(
            b"blob " + str(len(expected)).encode() + b"\0" + expected,
            usedforsecurity=False,
        ).hexdigest()
        entries = [b"100644 blob " + digest.encode() + b"\tarquivo.txt"]
        stream = io.BytesIO()
        with zipfile.ZipFile(stream, "w") as archive:
            for name, value in contents or [("arquivo.txt", expected)]:
                info = zipfile.ZipInfo(name)
                info.create_system = 3
                info.external_attr = mode << 16
                archive.writestr(info, value)
        stream.seek(0)
        return zipfile.ZipFile(stream), entries

    def test_archive_matches_git_blobs(self):
        archive, entries = self.fixture()
        with archive:
            self.assertEqual(validate_archive(archive, entries), 1)

    def test_git_archive_dos_metadata_is_supported(self):
        archive, entries = self.fixture()
        archive.infolist()[0].create_system = 0
        archive.infolist()[0].external_attr = 0
        with archive:
            self.assertEqual(validate_archive(archive, entries), 1)

    def test_archive_changed_executable_mode_is_rejected(self):
        archive, entries = self.fixture(mode=0o100755)
        with archive, self.assertRaises(ValueError):
            validate_archive(archive, entries)

    def test_archive_original_executable_mode_is_preserved(self):
        archive, entries = self.fixture(mode=0o100755)
        entries[0] = entries[0].replace(b"100644", b"100755", 1)
        with archive:
            self.assertEqual(validate_archive(archive, entries), 1)

    def test_archive_changed_content_is_rejected(self):
        archive, entries = self.fixture([("arquivo.txt", b"conteudo alterado")])
        with archive, self.assertRaises(ValueError):
            validate_archive(archive, entries)

    def test_archive_missing_file_is_rejected(self):
        archive, entries = self.fixture()
        entries.append(b"100644 blob " + b"0" * 40 + b"\tausente.txt")
        with archive, self.assertRaises(ValueError):
            validate_archive(archive, entries)

    def test_archive_extra_file_is_rejected(self):
        archive, entries = self.fixture(
            [("arquivo.txt", b"conteudo original\n"), ("extra.txt", b"extra")]
        )
        with archive, self.assertRaises(ValueError):
            validate_archive(archive, entries)

    def test_archive_nonregular_type_is_rejected(self):
        archive, entries = self.fixture(mode=0o120777)
        with archive, self.assertRaises(ValueError):
            validate_archive(archive, entries)


class VerificationContractTests(unittest.TestCase):
    def test_wrong_scanner_version_stops_before_archive(self):
        with patch(
            "conferir_importacao_mike.run",
            return_value=subprocess.CompletedProcess([], 0, stdout="0.0.0"),
        ) as command:
            with self.assertRaises(ValueError):
                verify()
            self.assertEqual(command.call_count, 1)

    def test_unrelated_import_is_rejected(self):
        with patch(
            "conferir_importacao_mike.run",
            side_effect=[
                subprocess.CompletedProcess([], 0, stdout="8.30.0"),
                subprocess.CalledProcessError(1, ["git", "merge-base"]),
            ],
        ) as command:
            with self.assertRaises(subprocess.CalledProcessError):
                verify()
            self.assertEqual(command.call_count, 2)

    def test_changed_git_tree_stops_before_archive(self):
        with patch(
            "conferir_importacao_mike.run",
            side_effect=[
                subprocess.CompletedProcess([], 0, stdout="8.30.0"),
                subprocess.CompletedProcess([], 0),
                subprocess.CompletedProcess([], 0, stdout="0" * 40),
            ],
        ) as command:
            with self.assertRaises(ValueError):
                verify()
            self.assertEqual(command.call_count, 3)


if __name__ == "__main__":
    unittest.main()
