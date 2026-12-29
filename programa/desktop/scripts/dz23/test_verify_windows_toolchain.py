"""Regressões do verificador offline; ZIP e executáveis são dados sintéticos."""
import contextlib
from dataclasses import replace
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest import mock
import zipfile


SCRIPT = Path(__file__).with_name("verify-windows-toolchain.py")
spec = importlib.util.spec_from_file_location("verify_windows_toolchain", SCRIPT)
verify = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = verify
spec.loader.exec_module(verify)


class VerifyTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory(prefix="dz23-verify-test-")
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.cache = self.root / "cache"
        self.cache.mkdir()
        self.prepared = self.root / "prepared"
        self.toolchain = self.prepared / "toolchain/go"
        self.content = {"bin/go.exe": b"synthetic go", "LICENSE": b"license",
                        "pkg/tool/windows_amd64/compile.exe": b"synthetic compiler",
                        "src/runtime/runtime.go": b"synthetic source"}
        self.pin = self.make_zip()
        for name, data in self.content.items():
            target = self.toolchain / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)

    def make_zip(self, extra=()):
        path = self.cache / "go.zip"
        with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
            for name, data in self.content.items():
                archive.writestr("go/" + name, data)
            for name, data in extra:
                archive.writestr(name, data)
        return replace(verify.GO_PIN, digest=hashlib.sha256(path.read_bytes()).hexdigest())

    def check(self):
        return verify.verify_toolchain(self.prepared, self.cache, pin=self.pin)

    def test_good_complete_inventory_without_manifest(self):
        before = (self.cache / "go.zip").read_bytes()
        result = self.check()
        self.assertEqual(result["files"], len(self.content))
        self.assertEqual(result["bytes"], sum(map(len, self.content.values())))
        self.assertEqual(result["archive_sha256"], self.pin.digest)
        self.assertEqual(result["destination"], "toolchain/go")
        self.assertNotIn(str(self.root), json.dumps(result))
        self.assertEqual((self.cache / "go.zip").read_bytes(), before)
        self.assertFalse((self.prepared / "manifest.json").exists())

    def test_bad_digest_precedes_archive_parser(self):
        (self.cache / "go.zip").write_bytes(b"invalid archive")
        with mock.patch.object(verify.prep, "plan_archive", side_effect=AssertionError("parser ran")):
            with self.assertRaisesRegex(verify.prep.PreparationError, "digest"):
                self.check()

    def test_manifest_omitting_go_exe_cannot_authorize_modified_executable(self):
        (self.prepared / "manifest.json").write_text(json.dumps({"artifacts": [{
            "name": "go", "digest": self.pin.digest, "destination": "toolchain/go",
            "files": [{"path": "toolchain/go/LICENSE", "bytes": 7,
                       "sha256": hashlib.sha256(b"license").hexdigest()}],
        }]}), encoding="utf-8")
        (self.toolchain / "bin/go.exe").write_bytes(b"malicious exe")
        with self.assertRaises(verify.prep.PreparationError):
            self.check()

    def test_corrupted_tool_same_size_rejected(self):
        path = self.toolchain / "pkg/tool/windows_amd64/compile.exe"
        path.write_bytes(b"x" * path.stat().st_size)
        with self.assertRaisesRegex(verify.prep.PreparationError, "conteúdo|digest"):
            self.check()

    def test_wrong_size_rejected(self):
        (self.toolchain / "LICENSE").write_bytes(b"longer content")
        with self.assertRaises(verify.prep.PreparationError):
            self.check()

    def test_corruption_after_first_read_chunk_is_detected(self):
        name = "src/runtime/runtime.go"
        self.content[name] = b"a" * (verify.prep.CHUNK + 17)
        self.pin = self.make_zip()
        path = self.toolchain / name
        path.write_bytes(self.content[name])
        self.check()
        with path.open("r+b") as output:
            output.seek(-1, os.SEEK_END)
            output.write(b"b")
        with self.assertRaisesRegex(verify.prep.PreparationError, "conteúdo"):
            self.check()

    def test_empty_directories_must_also_match_archive(self):
        self.pin = self.make_zip([("go/empty/", b"")])
        (self.toolchain / "empty").mkdir()
        self.check()
        (self.toolchain / "unlisted").mkdir()
        with self.assertRaisesRegex(verify.prep.PreparationError, "inventário"):
            self.check()

    def test_extra_file_rejected_even_if_manifest_lists_it(self):
        (self.toolchain / "bin/extra.exe").write_bytes(b"extra")
        (self.prepared / "manifest.json").write_text('{"files":["bin/extra.exe"]}')
        with self.assertRaisesRegex(verify.prep.PreparationError, "inventário"):
            self.check()

    def test_missing_files_including_go_exe_rejected(self):
        for name in self.content:
            with self.subTest(name=name):
                path = self.toolchain / name
                path.unlink()
                try:
                    with self.assertRaises(verify.prep.PreparationError):
                        self.check()
                finally:
                    path.write_bytes(self.content[name])

    def test_missing_toolchain_directory_rejected(self):
        with self.assertRaises((verify.prep.PreparationError, OSError)):
            verify.verify_toolchain(self.root / "absent", self.cache, pin=self.pin)

    def test_archive_escape_rejected_with_valid_digest(self):
        self.pin = self.make_zip([("go/../../outside.exe", b"bad")])
        with self.assertRaisesRegex(verify.prep.PreparationError, "caminho"):
            self.check()
        self.assertFalse((self.root / "outside.exe").exists())

    def test_local_parent_traversal_is_not_normalized_before_ancestor_check(self):
        for prepared, cache in (
            (self.root / "possible-junction/../prepared", self.cache),
            (self.prepared, self.root / "possible-junction/../cache"),
        ):
            with self.subTest(prepared=prepared.name, cache=cache.name):
                with self.assertRaisesRegex(verify.prep.PreparationError, "caminho"):
                    verify.verify_toolchain(prepared, cache, pin=self.pin)

    def test_go_exe_required_even_when_injected_pin_omits_requirement(self):
        del self.content["bin/go.exe"]
        self.pin = replace(self.make_zip(), required=("LICENSE",))
        with self.assertRaises(verify.prep.PreparationError):
            self.check()

    def test_ancestor_reparse_or_symlink_rejected_for_prepared_and_cache(self):
        original = Path.lstat
        for path in (self.root, self.prepared / "toolchain", self.toolchain / "pkg", self.cache):
            for link_type in ("reparse", "symlink"):
                with self.subTest(path=path.name, link_type=link_type):
                    def fake_lstat(candidate, *args, **kwargs):
                        if candidate == path:
                            return SimpleNamespace(
                                st_mode=stat.S_IFLNK if link_type == "symlink" else stat.S_IFDIR,
                                st_file_attributes=0x400 if link_type == "reparse" else 0,
                            )
                        return original(candidate, *args, **kwargs)
                    with mock.patch.object(Path, "lstat", new=fake_lstat):
                        with self.assertRaisesRegex(verify.prep.PreparationError, "link|reparse"):
                            self.check()

    def test_hardlinked_tool_and_cache_rejected(self):
        for path in (self.toolchain / "bin/go.exe", self.cache / "go.zip"):
            with self.subTest(path=path.name):
                alias = self.root / "alias"
                os.link(path, alias)
                try:
                    with self.assertRaisesRegex(verify.prep.PreparationError, "hardlink"):
                        self.check()
                finally:
                    alias.unlink()

    def test_leaf_reparse_rejected(self):
        original = Path.lstat
        leaf = self.toolchain / "bin/go.exe"
        def fake_lstat(path, *args, **kwargs):
            if path == leaf:
                return SimpleNamespace(st_mode=stat.S_IFREG, st_file_attributes=0x400)
            return original(path, *args, **kwargs)
        with mock.patch.object(Path, "lstat", new=fake_lstat):
            with self.assertRaisesRegex(verify.prep.PreparationError, "link|reparse"):
                self.check()

    def test_cli_rejects_synthetic_zip_using_immutable_real_pin_without_pii(self):
        result = subprocess.run([sys.executable, "-B", str(SCRIPT), "--prepared",
                                 str(self.prepared), "--cache", str(self.cache)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertNotIn(str(self.root), result.stdout + result.stderr)
        self.assertNotIn("Traceback", result.stderr)

    def test_cli_missing_or_unknown_arguments_exit_one_without_echo(self):
        for args in ([], ["--pin", "PRIVATE-PATH"]):
            with self.subTest(args=args):
                result = subprocess.run([sys.executable, "-B", str(SCRIPT), *args],
                                        capture_output=True, text=True)
                self.assertEqual(result.returncode, 1)
                self.assertNotIn("PRIVATE-PATH", result.stdout + result.stderr)

    def test_main_success_uses_real_pin_and_sanitized_result(self):
        output = io.StringIO()
        with mock.patch.object(verify, "verify_toolchain", return_value={"artifact": "go"}) as check:
            with contextlib.redirect_stdout(output):
                self.assertEqual(verify.main(["--prepared", str(self.prepared), "--cache", str(self.cache)]), 0)
        self.assertIs(check.call_args.kwargs["pin"], verify.GO_PIN)
        self.assertEqual(json.loads(output.getvalue()), {"artifact": "go"})
        self.assertEqual(verify.GO_PIN.digest, "8d4ed9a270b33df7a6d3ff3a5316e103e0042fcc4f0c9a80e40378700bab6794")

    def test_main_filesystem_error_does_not_disclose_path(self):
        error = io.StringIO()
        with mock.patch.object(verify, "verify_toolchain", side_effect=OSError("PRIVATE-PATH")):
            with contextlib.redirect_stderr(error):
                self.assertEqual(verify.main(["--prepared", str(self.prepared), "--cache", str(self.cache)]), 1)
        self.assertNotIn("PRIVATE-PATH", error.getvalue())
        self.assertNotIn(str(self.root), error.getvalue())


if __name__ == "__main__":
    unittest.main()
