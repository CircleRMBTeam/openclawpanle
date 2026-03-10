---
name: reverse-engineering
description: Static-first reverse engineering for executables, libraries, firmware blobs, and suspicious binaries. Use when Codex needs to inspect unknown binaries, analyze behavior, recover logic, locate vulnerability-relevant code paths, triage possible malware, solve crackme/CTF reversing tasks, or produce a structured technical report from disassembly/decompilation evidence.
---

# Reverse Engineering

## Overview

Run a deterministic, evidence-driven reversing workflow. Prioritize static analysis first, execute unknown binaries only in isolated environments, and always output findings with confidence level and evidence pointers (function names, offsets, strings, imports, traces).

## Workflow

### 1) Scope and safety

1. Identify target type and objective before touching tools.
2. Confirm legal/authorized scope for malware analysis, crackme, pentest, or incident response.
3. Avoid running unknown binaries on host; prefer VM/sandbox and snapshot first.

### 2) Initial triage

1. Run `scripts/binary_triage.py <path/to/binary>` to get hashes, entropy, printable strings, and potential IOCs.
2. Record SHA256 immediately for deduplication and threat-intel lookup.
3. Use output to decide whether the sample looks packed, obfuscated, scripted, or plain native code.

### 3) Static-first deep analysis

1. Choose tools by format:
   - PE/COFF: Ghidra or IDA for decompilation, `objdump`/`dumpbin` for quick metadata.
   - ELF: `readelf`, `objdump`, Ghidra/IDA/radare2.
   - Mach-O: `otool`, `nm`, Ghidra/IDA.
2. Build a function map first:
   - Entry point
   - Imports/exports
   - High-fan-out dispatcher functions
   - Crypto/network/process APIs
3. Trace only objective-relevant paths (license check, auth bypass, decryptor, C2 logic, parser bug path).
4. Rename symbols and annotate assumptions while reversing to avoid losing context.

### 4) Dynamic analysis only when needed

1. Trigger dynamic analysis if static analysis cannot resolve runtime behavior (packed code, runtime decryption, anti-debug branches).
2. Use controlled execution and collect:
   - Process tree
   - File/registry/network activity
   - Runtime decoded strings/config
3. Keep dynamic observations aligned with static addresses/functions.

### 5) Reporting format

1. State objective and sample identity (path + SHA256).
2. Summarize architecture/format/protections.
3. List key findings with confidence:
   - High: directly supported by code path or trace
   - Medium: likely based on converging evidence
   - Low: hypothesis requiring validation
4. Include reproducible evidence references (offsets, symbol names, command outputs).
5. End with unanswered questions and next concrete experiments.

## Use bundled resources

1. Use `scripts/binary_triage.py` for repeatable initial triage.
2. Read `references/reverse-checklist.md` when planning investigation flow or assembling final deliverables.
