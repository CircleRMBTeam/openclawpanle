#!/usr/bin/env python3
"""Static-first binary triage helper.

Produce quick metadata useful for reverse-engineering kickoff:
- file type guess
- hashes (MD5/SHA1/SHA256)
- Shannon entropy
- printable strings
- simple IOC extraction (URLs, IPv4s)
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
from pathlib import Path
from typing import Dict, List


URL_RE = re.compile(rb"https?://[^\s\"'<>]+")
IP_RE = re.compile(rb"\b(?:\d{1,3}\.){3}\d{1,3}\b")


def sha_hashes(data: bytes) -> Dict[str, str]:
    return {
        "md5": hashlib.md5(data).hexdigest(),
        "sha1": hashlib.sha1(data).hexdigest(),
        "sha256": hashlib.sha256(data).hexdigest(),
    }


def shannon_entropy(data: bytes) -> float:
    if not data:
        return 0.0
    counts = [0] * 256
    for b in data:
        counts[b] += 1
    total = len(data)
    entropy = 0.0
    for c in counts:
        if c:
            p = c / total
            entropy -= p * math.log2(p)
    return entropy


def detect_magic(data: bytes) -> str:
    if data.startswith(b"MZ"):
        return "PE/COFF (likely Windows executable)"
    if data.startswith(b"\x7fELF"):
        return "ELF (likely Linux/Unix executable)"
    if data.startswith(b"\xfe\xed\xfa\xce") or data.startswith(b"\xfe\xed\xfa\xcf"):
        return "Mach-O (big-endian)"
    if data.startswith(b"\xce\xfa\xed\xfe") or data.startswith(b"\xcf\xfa\xed\xfe"):
        return "Mach-O (little-endian)"
    if data.startswith(b"PK\x03\x04"):
        return "ZIP/JAR/APK or packaged format"
    return "Unknown/other"


def extract_strings(data: bytes, min_len: int) -> List[str]:
    pattern = rb"[ -~]{" + str(min_len).encode("ascii") + rb",}"
    found = re.findall(pattern, data)
    return [s.decode("utf-8", errors="replace") for s in found]


def extract_iocs(data: bytes, max_items: int) -> Dict[str, List[str]]:
    urls = sorted({u.decode("utf-8", errors="replace") for u in URL_RE.findall(data)})
    ips = sorted({i.decode("ascii", errors="ignore") for i in IP_RE.findall(data)})
    return {
        "urls": urls[:max_items],
        "ipv4": ips[:max_items],
    }


def build_report(path: Path, min_len: int, max_strings: int, max_iocs: int) -> Dict[str, object]:
    data = path.read_bytes()
    strings = extract_strings(data, min_len)
    report = {
        "file": str(path),
        "size_bytes": len(data),
        "magic_guess": detect_magic(data),
        "entropy": round(shannon_entropy(data), 4),
        "hashes": sha_hashes(data),
        "string_count": len(strings),
        "strings_sample": strings[:max_strings],
        "iocs": extract_iocs(data, max_iocs),
        "notes": [
            "High entropy (>7.2) can indicate packing/encryption, but is not proof.",
            "Validate IOC hits manually; this script does not perform reputation checks.",
        ],
    }
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="Quick static triage for binary files.")
    parser.add_argument("target", help="Path to binary/sample file")
    parser.add_argument("--min-len", type=int, default=4, help="Minimum printable string length")
    parser.add_argument("--max-strings", type=int, default=60, help="Max strings in sample output")
    parser.add_argument("--max-iocs", type=int, default=40, help="Max IOC count per category")
    parser.add_argument("--json-out", help="Optional path to write JSON report")
    args = parser.parse_args()

    path = Path(args.target).expanduser().resolve()
    if not path.exists() or not path.is_file():
        raise SystemExit(f"Target not found or not a file: {path}")

    report = build_report(path, args.min_len, args.max_strings, args.max_iocs)
    print(json.dumps(report, indent=2, ensure_ascii=True))

    if args.json_out:
        out_path = Path(args.json_out).expanduser().resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(report, indent=2, ensure_ascii=True), encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
