# Nexus evidence requirements

The event requires meaningful Nexus usage from every builder. Signup alone is insufficient.

## Evidence each builder must produce

- Redacted Nexus Analytics dashboard screenshot showing real usage in the build window.
- Redacted Nexus Savings dashboard screenshot if available.
- Short note connecting usage to project work.
- Models or routing metadata where visible.
- No API keys, full account identifiers, or sensitive billing details in public artifacts.

## Evidence the project must produce

- Runtime model used or routed model metadata for representative calls.
- Latency and cost/usage receipts where available.
- Failure receipts: malformed output, timeout, retry, or validation refusal.
- A concise explanation of how Nexus contributed to implementation.

## Storage

Public-safe artifacts go in `evaluation/nexus/`.

Private unredacted screenshots stay outside git in the owner-controlled evidence folder.

## Suggested project note format

```md
# Nexus usage note — NAME

Date range:
Coding agent/tool:
Project tasks performed through Nexus:
Representative commits/PRs:
Runtime Fireworks usage:
Screenshots attached privately:
Public redacted artifact:
```

## Do not fabricate

Fabricated usage or results are disqualifying. If a dashboard does not show expected usage, investigate and document the gap honestly.
