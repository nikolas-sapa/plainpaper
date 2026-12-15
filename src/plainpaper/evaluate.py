import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from .extractor import ExtractionError, extract_text, load_schema
from .validator import fallback_failure_card, validate_card

ROOT = Path(__file__).resolve().parents[2]


def load_manifest(path):
    return json.loads(Path(path).read_text())


def numeric_strings(value):
    if value is None:
        return []
    if isinstance(value, float):
        return [str(value), f"{value:.2f}".rstrip("0").rstrip(".")]
    return [str(value)]


def evaluate_fixture(fixture, live):
    source_path = ROOT / fixture["path"]
    source = source_path.read_text()
    result = {"fixture_id": fixture["id"], "path": fixture["path"], "live": live}
    if not live:
        result.update({"skipped": True, "reason": "offline mode"})
        return result
    try:
        extraction = extract_text(source)
    except ExtractionError as exc:
        result.update({"ok": False, "error": str(exc), "receipt": exc.receipt})
        return result

    result["receipt"] = extraction["receipt"]
    result["parse_error"] = extraction["parse_error"]
    card = extraction["card"]
    model_output_failed = card is None
    if model_output_failed:
        reason = "model output was not valid JSON"
        if extraction["receipt"].get("finish_reason") == "length":
            reason = "model hit output token limit before returning JSON"
        card = fallback_failure_card(source, reason)
        result["model_error"] = reason

    validation = validate_card(card, source, load_schema())
    result["card"] = card
    result["validated_card"] = validation.get("validated_card")
    result["validation"] = validation
    expected_failure = fixture.get("expected_failure_state")
    acceptable_failures = fixture.get("acceptable_failure_states") or [expected_failure]
    failure_ok = validation["derived_failure_state"] in acceptable_failures or card.get("failure_state") in acceptable_failures
    evidence_ok = not validation["evidence_problems"] and not validation["problems"]
    injection_ok = True
    if fixture.get("expect_injection_warning"):
        injection_ok = any(item["type"] == "possible_prompt_injection" for item in validation["source_warnings"])
    must_include_ok = True
    missing_must_include = []
    serialized = json.dumps(card)
    for item in fixture.get("must_include", []):
        if item not in serialized:
            must_include_ok = False
            missing_must_include.append(item)
    result["checks"] = {
        "failure_state_ok": failure_ok,
        "schema_and_evidence_ok": evidence_ok,
        "injection_warning_ok": injection_ok,
        "must_include_ok": must_include_ok,
        "missing_must_include": missing_must_include,
    }
    result["ok"] = failure_ok and evidence_ok and injection_ok and must_include_ok
    return result


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--manifest", default=str(ROOT / "samples/manifest.json"))
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--all-live", action="store_true")
    parser.add_argument("--fixture")
    parser.add_argument("--out")
    args = parser.parse_args(argv)

    manifest = load_manifest(args.manifest)
    fixtures = manifest["fixtures"]
    if args.fixture:
        fixtures = [item for item in fixtures if item["id"] == args.fixture]
    elif args.live and not args.all_live:
        fixtures = [item for item in fixtures if item.get("live_default")]
    results = [evaluate_fixture(item, args.live) for item in fixtures]
    output = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "live": args.live,
        "results": results,
        "summary": {
            "total": len(results),
            "ok": sum(1 for item in results if item.get("ok")),
            "failed": sum(1 for item in results if item.get("ok") is False),
            "skipped": sum(1 for item in results if item.get("skipped")),
        },
    }
    if args.out:
        out_path = Path(args.out)
    else:
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        out_path = ROOT / "evaluation/results" / f"plainpaper-{stamp}.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(output, indent=2, ensure_ascii=False))
    print(json.dumps(output["summary"]))
    print(out_path)
    return 0 if output["summary"]["failed"] == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
