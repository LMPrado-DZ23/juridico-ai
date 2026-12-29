"""Regressões locais, com arquivos sintéticos; sem rede ou execução de binários."""
import base64
import hashlib
import io
import json
import os
import pathlib
import stat
import subprocess
import sys
import tarfile
import tempfile
import unittest
import warnings
import zipfile
from unittest import mock
from types import SimpleNamespace

import importlib.util

SCRIPT = pathlib.Path(__file__).with_name("prepare-windows-services.py")
spec = importlib.util.spec_from_file_location("prepare_windows_services", SCRIPT)
prep = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = prep
spec.loader.exec_module(prep)


class PrepareTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="dz23-pins-test-")
        self.addCleanup(self.temporary.cleanup)
        self.root = pathlib.Path(self.temporary.name)
        self.cache = self.root / "cache"
        self.cache.mkdir()
        self.destination = self.root / "prepared"

    def archive(self, entries, kind="zip", algorithm="sha256"):
        path = self.cache / ("synthetic.zip" if kind == "zip" else "synthetic.tgz")
        if kind == "zip":
            with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as archive:
                with warnings.catch_warnings():
                    warnings.simplefilter("ignore", UserWarning)
                    for name, data in entries:
                        if isinstance(name, str):
                            # ZipInfo normaliza a barra Windows ao construir;
                            # a fixture precisa conservar o nome bruto do ZIP.
                            raw = zipfile.ZipInfo(name)
                            raw.filename = name
                            raw.orig_filename = name
                            name = raw
                        archive.writestr(name, data)
        else:
            with tarfile.open(path, "w:gz") as archive:
                for name, data in entries:
                    member = name if isinstance(name, tarfile.TarInfo) else tarfile.TarInfo(name)
                    if member.isfile():
                        member.size = len(data)
                    archive.addfile(member, io.BytesIO(data) if member.isfile() else None)
        digest = hashlib.new(algorithm, path.read_bytes()).digest()
        return prep.Pin(
            name="synthetic", version="1.0", url="https://go.dev/synthetic.zip",
            filename=path.name, algorithm=algorithm,
            digest=digest.hex() if algorithm == "sha256" else base64.b64encode(digest).decode("ascii"),
            encoding="hex" if algorithm == "sha256" else "base64", archive=kind,
            prefix="package", destination="bin/synthetic", required=("bin/service.exe",),
        )

    def prepare(self, pin):
        return prep.prepare(self.destination, self.cache, pins=(pin,), offline=True)

    def test_zip_valid_digest_and_public_manifest(self):
        pin = self.archive([("package/bin/service.exe", b"synthetic executable"), ("package/LICENSE", b"license")])
        result = self.prepare(pin)
        self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"synthetic executable")
        manifest = json.loads((self.destination / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(result, manifest)
        artifact = manifest["artifacts"][0]
        self.assertEqual(artifact["digest"], pin.digest)
        self.assertEqual(artifact["version"], "1.0")
        item = next(f for f in artifact["files"] if f["path"].endswith("service.exe"))
        self.assertEqual(item["sha256"], hashlib.sha256(b"synthetic executable").hexdigest())
        public = json.dumps(manifest)
        self.assertNotIn(str(self.root), public)
        self.assertNotIn(str(self.root).replace("\\", "/"), public)
        self.assertTrue(all(not pathlib.PureWindowsPath(f["path"]).is_absolute() for f in artifact["files"]))

    def test_tar_sha512_base64_valid(self):
        pin = self.archive([("package/bin/service.exe", b"tar content")], "tgz", "sha512")
        self.prepare(pin)
        self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"tar content")

    def test_invalid_digest_checked_before_parsing_or_destination_creation(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        (self.cache / pin.filename).write_bytes(b"not even an archive")
        with mock.patch.object(prep.zipfile, "ZipFile", side_effect=AssertionError("parser must not run")):
            with self.assertRaisesRegex(prep.PreparationError, "digest"):
                self.prepare(pin)
        self.assertFalse(self.destination.exists())
        self.assertEqual((self.cache / pin.filename).read_bytes(), b"not even an archive")

    def test_corrupted_cache_not_trusted_even_with_matching_pin_file(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        (self.cache / ".pin").write_text(pin.digest)
        (self.cache / "verified-artifacts.json").write_text('{"verified":true}')
        (self.cache / pin.filename).write_bytes(b"corrupt cache")
        with mock.patch.object(prep, "download", side_effect=AssertionError("do not replace cache")):
            with self.assertRaisesRegex(prep.PreparationError, "digest"):
                self.prepare(pin)

    def test_traversal_absolute_ads_devices_and_windows_aliases_rejected(self):
        bad = ["../outside", "/absolute", "C:/escape", "package/../escape", "package\\escape",
               "package/a:stream", "package/CON.txt", "package/LPT1", "package/name.",
               "package/name ", "package//file", "package/./file", "//server/share", "package/a?b"]
        for kind in ("zip", "tgz"):
            for index, name in enumerate(bad):
                with self.subTest(kind=kind, name=name):
                    self.destination = self.root / f"bad-{kind}-{index}"
                    pin = self.archive([("package/bin/service.exe", b"good"), (name, b"bad")], kind)
                    with self.assertRaises(prep.PreparationError):
                        self.prepare(pin)
                    self.assertFalse(self.destination.exists())
                    self.assertFalse((self.root / "outside").exists())

    def test_duplicates_case_collisions_and_file_directory_conflicts(self):
        pairs = [("package/a", "package/a"), ("package/A", "package/a"),
                 ("package/a", "package/a/b"), ("package/a/b", "package/a")]
        for kind in ("zip", "tgz"):
            for a, b in pairs:
                with self.subTest(kind=kind, names=(a, b)):
                    pin = self.archive([("package/bin/service.exe", b"good"), (a, b"one"), (b, b"two")], kind)
                    with self.assertRaises(prep.PreparationError):
                        self.prepare(pin)
                    self.assertFalse(self.destination.exists())

    def test_zip_symlink_rejected_before_any_file_is_written(self):
        link = zipfile.ZipInfo("package/link")
        link.create_system = 3
        link.external_attr = (stat.S_IFLNK | 0o777) << 16
        pin = self.archive([("package/bin/service.exe", b"good"), (link, b"../../outside")])
        with self.assertRaisesRegex(prep.PreparationError, "tipo|link"):
            self.prepare(pin)
        self.assertFalse(self.destination.exists())

    def test_tar_links_and_special_files_rejected_including_outside_selected_prefix(self):
        for kind in (tarfile.SYMTYPE, tarfile.LNKTYPE, tarfile.FIFOTYPE, tarfile.CHRTYPE):
            with self.subTest(kind=kind):
                link = tarfile.TarInfo("outside-prefix/link")
                link.type = kind
                link.linkname = "package/bin/service.exe"
                pin = self.archive([("package/bin/service.exe", b"good"), (link, b"")], "tgz")
                with self.assertRaisesRegex(prep.PreparationError, "tipo|link"):
                    self.prepare(pin)
                self.assertFalse(self.destination.exists())

    def test_existing_destination_never_reused_or_deleted_even_with_pin(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        self.destination.mkdir()
        (self.destination / ".pin").write_text(pin.digest)
        (self.destination / "user.txt").write_text("preserve")
        with self.assertRaisesRegex(prep.PreparationError, "destino"):
            self.prepare(pin)
        self.assertEqual((self.destination / "user.txt").read_text(), "preserve")

    def test_existing_empty_destination_is_also_rejected(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        self.destination.mkdir()
        with self.assertRaises(prep.PreparationError):
            self.prepare(pin)
        self.assertTrue(self.destination.is_dir())

    def test_missing_cache_in_offline_mode(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        (self.cache / pin.filename).unlink()
        with mock.patch.object(prep, "download", side_effect=AssertionError("no network")):
            with self.assertRaisesRegex(prep.PreparationError, "cache"):
                self.prepare(pin)

    def test_required_file_and_expansion_limit(self):
        pin = self.archive([("package/wrong.exe", b"content")])
        with self.assertRaisesRegex(prep.PreparationError, "obrigat"):
            self.prepare(pin)
        pin = self.archive([("package/bin/service.exe", b"123456")])
        with mock.patch.object(prep, "MAX_EXPANDED_BYTES", 5):
            with self.assertRaisesRegex(prep.PreparationError, "limite"):
                self.prepare(pin)
        self.assertFalse(self.destination.exists())

    def test_digest_snapshot_prevents_reopening_mutated_cache(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        original = prep.plan_archive

        def mutate(snapshot, pin):
            (self.cache / pin.filename).write_bytes(b"changed after verification")
            return original(snapshot, pin)

        with mock.patch.object(prep, "plan_archive", side_effect=mutate):
            self.prepare(pin)
        self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"good")

    def test_cli_requires_explicit_destination_and_cache(self):
        result = subprocess.run([sys.executable, "-B", str(SCRIPT)], capture_output=True, text=True)
        self.assertEqual(result.returncode, 2)
        self.assertIn("--destination", result.stderr)
        self.assertIn("--cache", result.stderr)

    def test_missing_download_is_verified_before_cache_publication(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        path = self.cache / pin.filename
        content = path.read_bytes()
        path.unlink()
        response = io.BytesIO(content)
        response.geturl = lambda: pin.url
        with mock.patch.object(prep, "build_opener", return_value=SimpleNamespace(open=lambda *a, **kw: response)):
            prep.download(pin, path)
        self.assertEqual(path.read_bytes(), content)
        corrupt_target = self.cache / "bad-download.zip"
        response = io.BytesIO(b"wrong content")
        response.geturl = lambda: pin.url
        with mock.patch.object(prep, "build_opener", return_value=SimpleNamespace(open=lambda *a, **kw: response)):
            with self.assertRaisesRegex(prep.PreparationError, "digest"):
                prep.download(pin, corrupt_target)
        self.assertFalse(corrupt_target.exists())

    def test_origins_and_redirects_reject_http_credentials_and_other_hosts(self):
        for url in ("http://go.dev/file", "https://other.invalid/file", "https://user:password@go.dev/file"):
            with self.subTest(url=url), self.assertRaises(prep.PreparationError):
                prep.validate_url(url)
        with self.assertRaises(prep.PreparationError):
            prep.SafeRedirect().redirect_request(None, None, 302, "", {}, "http://go.dev/file")

    def test_cache_hardlink_rejected_and_original_preserved(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        alias = self.cache / "alias.zip"
        os.link(self.cache / pin.filename, alias)
        with self.assertRaisesRegex(prep.PreparationError, "hardlink"):
            self.prepare(pin)
        self.assertTrue(alias.exists())
        self.assertFalse(self.destination.exists())

    def test_reparse_point_and_destination_outside_build_temp_rejected(self):
        fake = SimpleNamespace(st_mode=stat.S_IFDIR, st_file_attributes=0x400)
        with mock.patch.object(pathlib.Path, "lstat", return_value=fake):
            with self.assertRaisesRegex(prep.PreparationError, "reparse"):
                prep.no_links(self.destination)
        # Apenas validação, independente de o checkout do CI estar em /tmp.
        outside = self.root / "not-a-build-output"
        with mock.patch.object(prep.tempfile, "gettempdir", return_value=str(self.root / "other-temp")):
            with self.assertRaisesRegex(prep.PreparationError, "build|temporário"):
                prep.validate_destination(outside)

    def test_destination_accepts_windows_short_alias_of_temp_parent(self):
        # Em runners Windows, TEMP pode usar o alias 8.3 enquanto
        # tempfile.gettempdir() retorna o caminho longo equivalente. Simule a
        # diferença de representação sem desativar a checagem de links.
        alias_parent = self.root / "alias-temp"
        alias_parent.mkdir()
        alias = alias_parent / "prepared-short-name"
        with mock.patch.object(prep.os.path, "realpath", side_effect=lambda value: str(value).replace(
                str(alias_parent), str(self.root))):
            with mock.patch.object(prep.tempfile, "gettempdir", return_value=str(self.root)):
                resolved = prep.validate_destination(alias)
        self.assertEqual(resolved, self.root / "prepared-short-name")

    def test_write_failure_never_publishes_manifest_or_deletes_destination(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        original = prep.copy_hashed

        def fail_write(source, target, algorithm, limit):
            if isinstance(target.name, str) and target.name.endswith("service.exe"):
                raise OSError("synthetic disk error")
            return original(source, target, algorithm, limit)

        with mock.patch.object(prep, "copy_hashed", side_effect=fail_write):
            with self.assertRaises(OSError):
                self.prepare(pin)
        self.assertTrue(self.destination.exists())
        self.assertFalse((self.destination / "manifest.json").exists())
        self.assertTrue((self.cache / pin.filename).exists())

    def test_manifest_serialization_failure_never_leaves_final_or_own_temporary(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        cached = (self.cache / pin.filename).read_bytes()

        def fail_dump(value, output, **kwargs):
            output.write('{"schema":')
            output.flush()
            raise OSError("synthetic manifest serialization failure")

        with mock.patch.object(prep.json, "dump", side_effect=fail_dump):
            with self.assertRaisesRegex(OSError, "manifest serialization"):
                self.prepare(pin)
        self.assertFalse((self.destination / "manifest.json").exists())
        self.assertEqual(list(self.destination.glob(".manifest-*.tmp")), [])
        self.assertEqual((self.cache / pin.filename).read_bytes(), cached)
        self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"good")

    def test_manifest_fsync_or_publication_failure_removes_only_own_temporary(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        cached = (self.cache / pin.filename).read_bytes()
        for operation in ("fsync", "link"):
            with self.subTest(operation=operation):
                self.destination = self.root / operation

                def fail(*args, **kwargs):
                    (self.destination / ".manifest-unrelated.tmp").write_bytes(b"preserve")
                    raise OSError("synthetic manifest publication failure")

                with mock.patch.object(prep.os, operation, side_effect=fail):
                    with self.assertRaisesRegex(OSError, "manifest publication"):
                        self.prepare(pin)
                self.assertFalse((self.destination / "manifest.json").exists())
                self.assertEqual(
                    [p.name for p in self.destination.glob(".manifest-*.tmp")],
                    [".manifest-unrelated.tmp"],
                )
                self.assertEqual((self.destination / ".manifest-unrelated.tmp").read_bytes(), b"preserve")
                self.assertEqual((self.cache / pin.filename).read_bytes(), cached)
                self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"good")

    def test_manifest_existing_at_publication_is_never_overwritten_or_removed(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        original_link = os.link

        def competing_final(source, target):
            target.write_bytes(b"existing final belongs to another writer")
            return original_link(source, target)

        with mock.patch.object(prep.os, "link", side_effect=competing_final):
            with self.assertRaises(FileExistsError):
                self.prepare(pin)
        self.assertEqual((self.destination / "manifest.json").read_bytes(),
                         b"existing final belongs to another writer")
        self.assertEqual(list(self.destination.glob(".manifest-*.tmp")), [])
        self.assertEqual((self.destination / "bin/synthetic/bin/service.exe").read_bytes(), b"good")

    def test_manifest_publication_uses_complete_synced_closed_file(self):
        pin = self.archive([("package/bin/service.exe", b"good")])
        original_dump, original_link, original_fsync = json.dump, os.link, os.fsync
        streams = []
        events = []

        def capture_dump(value, output, **kwargs):
            streams.append(output)
            return original_dump(value, output, **kwargs)

        def sync(fd):
            self.assertFalse(streams[0].closed)
            # Reabrir confirma que flush precedeu fsync.
            json.loads(pathlib.Path(streams[0].name).read_text(encoding="utf-8"))
            original_fsync(fd)
            events.append("synced")

        def publish(source, target):
            self.assertTrue(streams[0].closed)
            self.assertEqual(events, ["synced"])
            self.assertFalse(target.exists())
            self.assertEqual(source.parent, target.parent)
            json.loads(source.read_text(encoding="utf-8"))
            original_link(source, target)
            events.append("published")

        with mock.patch.object(prep.json, "dump", side_effect=capture_dump), \
                mock.patch.object(prep.os, "fsync", side_effect=sync), \
                mock.patch.object(prep.os, "link", side_effect=publish):
            result = self.prepare(pin)
        self.assertEqual(events, ["synced", "published"])
        self.assertEqual(json.loads((self.destination / "manifest.json").read_text(encoding="utf-8")), result)
        self.assertEqual(list(self.destination.glob(".manifest-*.tmp")), [])
        self.assertEqual((self.destination / "manifest.json").stat().st_nlink, 1)

    def test_real_pins_match_upstream_versions_and_requested_content(self):
        pins = {p.name: p for p in prep.PINS}
        self.assertEqual(set(pins), {"go", "postgrest", "postgres"})
        self.assertEqual(pins["go"].digest, "8d4ed9a270b33df7a6d3ff3a5316e103e0042fcc4f0c9a80e40378700bab6794")
        self.assertEqual(pins["postgrest"].digest, "0265772defae0fc24615ccb1e5a40c3f81d59f8f2fbc57ab20ac8e1d1aa7d0a3")
        self.assertEqual(pins["postgres"].digest, "z1/SIyBulCYPWYsLWDkgniAYqSd2KBc48zwPOPpyu2YGYIoQ5kRCU6bEJ2q/lcsBuseAdWAn1lBg7KiI/pIg4Q==")
        source = SCRIPT.parent.parent / "fetch-local-stack.sh"
        shell = source.read_text(encoding="utf-8")
        # Windows and Darwin use independently verified native artifacts; a
        # Windows-only patch update must not silently rewrite the Darwin pin.
        self.assertIn('PG_NPM_VERSION="17.10.0-beta.17"', shell)
        self.assertIn(f'POSTGREST_VERSION="{pins["postgrest"].version}"', shell)
        self.assertIn('GOTRUE_COMMIT="4fa66ba71d8c55b5c95cd5635766ed8bbae6d96a"', shell)


if __name__ == "__main__":
    unittest.main()
