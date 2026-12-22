#!/usr/bin/env python3
"""Restore exact original static artwork assets without republishing the site or replacing code."""
import argparse
import concurrent.futures
import hashlib
import json
import tempfile
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path
HERE = Path(__file__).resolve().parent
ORIGIN = "https://visual-design-archive-33.racing-rose-7690.chatgpt.site/"
SNAPSHOT = ORIGIN + "interview-site.zip?version=resume-20261209"
SNAPSHOT_SHA = "a8e7bfd5f095bea4d7064c123aeef1130f3d14aa7fe65fde49a52248f06fe478"

def sha(data):
    return hashlib.sha256(data).hexdigest()

def exact(data, spec):
    return len(data) == spec["bytes"] and sha(data) == spec["sha256"]

def install(name, data, spec):
    if not exact(data, spec):
        return False
    dest = HERE / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return True

def fetch(name, spec):
    try:
        with urllib.request.urlopen(ORIGIN + urllib.parse.quote(name), timeout=20) as res:
            data = res.read(spec["bytes"] + 1)
        return name, install(name, data, spec)
    except Exception:
        return name, False

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--archive", type=Path, help="Exact earlier full portable ZIP, or verified base ZIP")
    args = ap.parse_args()
    manifest = json.loads((HERE / "assets-manifest.json").read_text())
    pending = {name: spec for name, spec in manifest.items()
               if not (HERE / name).is_file() or not exact((HERE / name).read_bytes(), spec)}
    if not pending:
        print("All original assets verified.")
        return
    with tempfile.TemporaryDirectory() as d:
        archive = args.archive
        if archive is None:
            archive = Path(d) / "original.zip"
            print("Downloading the original public portfolio asset snapshot...")
            urllib.request.urlretrieve(SNAPSHOT, archive)
            if sha(archive.read_bytes()) != SNAPSHOT_SHA:
                raise SystemExit("Original snapshot changed; use --archive with the approved Full ZIP instead.")
        with zipfile.ZipFile(archive) as z:
            members = set(z.namelist())
            for name, spec in list(pending.items()):
                if name in members and install(name, z.read(name), spec):
                    pending.pop(name)
        if pending and args.archive is None:
            print(f"Restoring {len(pending)} additional static resources from the original public site...")
            with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
                for name, ok in pool.map(lambda pair: fetch(*pair), list(pending.items())):
                    if ok:
                        pending.pop(name)
    if pending:
        print(f"Missing or changed assets: {len(pending)}. Use the exact Full ZIP with --archive.")
        for name in pending:
            print(name)
        raise SystemExit(1)
    print("All original assets verified; open index.html.")

if __name__ == "__main__":
    main()
