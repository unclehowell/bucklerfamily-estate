#!/usr/bin/env python3
"""Copy the pinned Legal Wiki Git source into dist/legal-wiki-archive.

The source repository is read-only. Every inventory entry is verified against the
source Git blob ID and the copied bytes are re-hashed as a Git blob. The build fails
closed on a missing file, an unexpected commit, or any mismatch.
"""
from __future__ import annotations
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
INVENTORY = ROOT / "data" / "wiki-retirement" / "source-inventory-2026-12-07.json"
REPOSITORY = "https://github.com/unclehowell/cedwyn-wiki.git"
ARCHIVE = DIST / "legal-wiki-archive"


def run(args: list[str], cwd: pathlib.Path | None = None, *, data: bytes | None = None) -> bytes:
    result = subprocess.run(args, cwd=str(cwd) if cwd else None, input=data, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, check=False)
    if result.returncode:
        raise RuntimeError(f"Command failed ({result.returncode}): {' '.join(args)}\n" +
                           result.stderr.decode("utf-8", "replace")[-2000:])
    return result.stdout


def git_blob_id(data: bytes) -> str:
    return run(["git", "hash-object", "--stdin"], data=data).decode("ascii").strip()


def main() -> None:
    if not INVENTORY.is_file():
        raise SystemExit(f"Missing Legal Wiki inventory: {INVENTORY}")
    inv = json.loads(INVENTORY.read_text(encoding="utf-8"))
    commit = str(inv.get("source_commit") or "")
    tree_expected = str(inv.get("source_tree_sha") or "")
    if len(commit) != 40 or len(tree_expected) != 40:
        raise SystemExit("Inventory must pin a full source commit SHA and Git tree SHA")
    entries = inv.get("entries") or []
    if not entries:
        raise SystemExit("Legal Wiki inventory is empty")

    with tempfile.TemporaryDirectory(prefix="legal-wiki-source-") as temp:
        checkout = pathlib.Path(temp) / "wiki"
        run(["git", "clone", "--quiet", "--depth", "1", "--no-checkout", "--branch", "main",
             REPOSITORY, str(checkout)])
        run(["git", "fetch", "--quiet", "--depth", "1", "origin", commit], cwd=checkout)
        run(["git", "checkout", "--quiet", "--detach", commit], cwd=checkout)
        actual_commit = run(["git", "rev-parse", "HEAD"], cwd=checkout).decode("ascii").strip()
        actual_tree = run(["git", "rev-parse", "HEAD^{tree}"], cwd=checkout).decode("ascii").strip()
        if actual_commit != commit:
            raise SystemExit(f"Source commit mismatch: {actual_commit} != {commit}")
        if actual_tree != tree_expected:
            raise SystemExit(f"Source tree mismatch: {actual_tree} != {tree_expected}")

        if ARCHIVE.exists():
            shutil.rmtree(ARCHIVE)
        ARCHIVE.mkdir(parents=True)
        counts: dict[str, int] = {}
        total_bytes = 0
        for entry in entries:
            rel = pathlib.PurePosixPath(str(entry.get("path") or ""))
            if not rel.parts or rel.is_absolute() or any(p in ("", ".", "..") for p in rel.parts):
                raise SystemExit(f"Unsafe inventory path: {rel}")
            if ".git" in rel.parts:
                raise SystemExit(f"Refusing to copy Git internals: {rel}")
            expected_blob = str(entry.get("git_blob_sha") or "")
            if len(expected_blob) != 40:
                raise SystemExit(f"Missing/invalid Git blob SHA: {rel}")
            data = run(["git", "cat-file", "blob", expected_blob], cwd=checkout)
            actual_blob = git_blob_id(data)
            if actual_blob != expected_blob:
                raise SystemExit(f"Source blob checksum mismatch for {rel}: {actual_blob} != {expected_blob}")
            target = ARCHIVE.joinpath(*rel.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            copied_blob = git_blob_id(target.read_bytes())
            if copied_blob != expected_blob:
                raise SystemExit(f"Copied blob checksum mismatch for {rel}: {copied_blob} != {expected_blob}")
            kind = str(entry.get("kind") or "unclassified")
            counts[kind] = counts.get(kind, 0) + 1
            total_bytes += len(data)

    for kind, expected in (("rendered_page", int(inv.get("rendered_page_count", -1))),
                           ("pdf_attachment", int(inv.get("pdf_count", -1))),
                           ("image_asset", int(inv.get("image_count", -1)))):
        if counts.get(kind, 0) != expected:
            raise SystemExit(f"Archive {kind} count {counts.get(kind, 0)} != inventory {expected}")
    if len(entries) != int(inv.get("blob_count", -1)):
        raise SystemExit(f"Archive entries {len(entries)} != inventory blob_count {inv.get('blob_count')}")
    print(json.dumps({"status":"passed","source_commit":commit,"source_tree_sha":tree_expected,
                      "files_verified":len(entries),"bytes_copied":total_bytes,
                      "counts_by_kind":counts,"archive_root":str(ARCHIVE)},sort_keys=True))


if __name__ == "__main__":
    main()
