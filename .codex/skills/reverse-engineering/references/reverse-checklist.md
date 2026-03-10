# Reverse Engineering Checklist

## Goal framing

1. Define exact question to answer (what behavior/vulnerability/config to recover).
2. Capture target metadata: file path, size, SHA256, source, timestamp.
3. Confirm allowed scope and handling requirements.

## Static triage

1. Run `scripts/binary_triage.py`.
2. Record format/architecture/entropy and suspicious strings.
3. Note indicators of packing or obfuscation.

## Static deep dive

1. Identify entry point and initialization chain.
2. Map imports/exports and high-value APIs.
3. Build focused call graph around objective-relevant functions.
4. Rename symbols and annotate assumptions continuously.
5. Track constants, keys, protocol markers, and error messages.

## Dynamic (conditional)

1. Execute only inside isolated environment.
2. Capture filesystem/process/network traces.
3. Correlate runtime observations back to static function addresses.

## Report assembly

1. Summarize behavior and confidence.
2. Provide direct evidence: offsets, functions, strings, traces.
3. Separate facts from hypotheses.
4. List next verification steps if confidence is not high.
