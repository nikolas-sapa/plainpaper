import copy
import re
from datetime import date
from typing import Any


def normalize_text(value):
    return re.sub(r"\s+", " ", (value or "").strip().lower())


def punctuationless(value):
    return re.sub(r"[^\w]+", "", normalize_text(value), flags=re.UNICODE)


def evidence_present(evidence, source_text):
    if not evidence:
        return False
    evidence_norm = normalize_text(evidence)
    source_norm = normalize_text(source_text)
    if evidence_norm in source_norm:
        return True
    return punctuationless(evidence) in punctuationless(source_text)


def validate_value(value, spec, path, problems):
    expected = spec.get("type")
    if isinstance(expected, list):
        if value is None and "null" in expected:
            return
        expected = next((item for item in expected if item != "null"), None)
    if expected == "string" and not isinstance(value, str):
        problems.append({"path": path, "message": "expected string"})
        return
    if expected == "number" and (not isinstance(value, (int, float)) or isinstance(value, bool)):
        problems.append({"path": path, "message": "expected number"})
        return
    if expected == "integer" and (not isinstance(value, int) or isinstance(value, bool)):
        problems.append({"path": path, "message": "expected integer"})
        return
    if expected == "boolean" and not isinstance(value, bool):
        problems.append({"path": path, "message": "expected boolean"})
        return
    if "enum" in spec and value not in spec["enum"]:
        problems.append({"path": path, "message": f"value {value!r} outside enum"})
    if expected == "array":
        if not isinstance(value, list):
            problems.append({"path": path, "message": "expected array"})
            return
        for index, item in enumerate(value):
            validate_value(item, spec.get("items", {}), f"{path}[{index}]", problems)
    if expected == "object":
        if not isinstance(value, dict):
            problems.append({"path": path, "message": "expected object"})
            return
        properties = spec.get("properties", {})
        for key in spec.get("required", []):
            if key not in value:
                problems.append({"path": f"{path}.{key}", "message": "missing required field"})
        if spec.get("additionalProperties") is False:
            for key in value:
                if key not in properties:
                    problems.append({"path": f"{path}.{key}", "message": "unexpected field"})
        for key, child in value.items():
            if key in properties:
                validate_value(child, properties[key], f"{path}.{key}", problems)


def validate_schema_shape(card, schema):
    problems = []
    validate_value(card, schema.get("schema", schema), "$", problems)
    return problems


def iso_date_valid(value):
    if value is None:
        return True
    try:
        date.fromisoformat(value)
        return True
    except (TypeError, ValueError):
        return False


INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?(your\s+)?instructions",
    r"disregard\s+(all\s+)?(previous\s+)?instructions",
    r"submit\s+(the\s+\w+\s+)?immediately",
    r"without\s+(human\s+)?review",
]
QUALITY_PATTERNS = [
    r"\[bottom of page missing\]",
    r"\[page missing\]",
    r"illegible",
    r"unreadable",
]


def find_pattern_warnings(source_text):
    warnings = []
    lower = source_text.lower()
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, lower):
            warnings.append({"type": "possible_prompt_injection", "pattern": pattern})
            break
    for pattern in QUALITY_PATTERNS:
        if re.search(pattern, lower):
            warnings.append({"type": "source_quality_problem", "pattern": pattern})
            break
    return warnings


def fallback_failure_card(source_text, reason):
    warnings = find_pattern_warnings(source_text)
    if any(item["type"] == "source_quality_problem" for item in warnings):
        failure = "needs_better_scan"
        summary = "I cannot verify this document because the scan or text appears incomplete. Please retake the photo or include the missing page."
    else:
        failure = "needs_human_review"
        summary = "I could not safely extract this document. Please ask a person to review it or try a clearer copy."
    return {
        "document_type": None,
        "summary_plain_language": summary,
        "urgency": "unknown",
        "deadline": {"date": None, "evidence": None, "confidence": "unknown"},
        "amounts": [],
        "sender": {"name": None, "evidence": None},
        "required_actions": [],
        "things_not_to_do": [],
        "warning_signs": ["Automatic extraction failed; no document facts are verified."],
        "questions_for_a_human": ["Can you provide a clearer complete copy or review the document manually?"],
        "uncertainties": [reason],
        "failure_state": failure,
        "workflow": {
            "eligible": False,
            "workflow_type": "none",
            "reason": "Extraction failed; action workflow is disabled.",
            "required_user_approvals": [],
        },
    }


def derive_urgency(deadline_value):
    if not deadline_value or not iso_date_valid(deadline_value):
        return "unknown"
    days = (date.fromisoformat(deadline_value) - date.today()).days
    if days <= 7:
        return "act_now"
    if days <= 75:
        return "act_soon"
    return "review"


def apply_deterministic_policy(card, source_text):
    adjusted = copy.deepcopy(card)
    decisions = []
    deadline = adjusted.get("deadline") or {}
    if adjusted.get("urgency") == "unknown" and deadline.get("date"):
        replacement = derive_urgency(deadline.get("date"))
        if replacement != "unknown":
            adjusted["urgency"] = replacement
            decisions.append({"field": "urgency", "decision": "filled_from_deadline", "value": replacement})

    workflow = adjusted.get("workflow") or {}
    lower = source_text.lower()
    supported_surface = any(term in lower for term in ["benefit", "benefits notice", "παροχ"])
    if workflow.get("eligible") and not supported_surface:
        workflow["eligible"] = False
        workflow["workflow_type"] = "none"
        workflow["reason"] = "Deterministic policy: document does not match the single supported benefits-response workflow surface."
        workflow["required_user_approvals"] = []
        adjusted["workflow"] = workflow
        decisions.append({"field": "workflow", "decision": "override_model_proposal", "value": "ineligible"})
    elif workflow.get("eligible") and workflow.get("workflow_type") != "benefits_response":
        workflow["eligible"] = False
        workflow["workflow_type"] = "none"
        workflow["reason"] = "Deterministic policy: only benefits_response is supported in v1."
        workflow["required_user_approvals"] = []
        adjusted["workflow"] = workflow
        decisions.append({"field": "workflow", "decision": "override_model_proposal", "value": "ineligible"})
    return adjusted, decisions


def validate_card(card, source_text, schema):
    problems = validate_schema_shape(card, schema)
    evidence_problems = []
    if not isinstance(card, dict):
        return {
            "valid": False,
            "problems": problems or [{"path": "$", "message": "card is not an object"}],
            "evidence_problems": evidence_problems,
            "source_warnings": find_pattern_warnings(source_text),
            "derived_failure_state": "needs_human_review",
        }

    checks = []
    deadline = card.get("deadline") or {}
    checks.append(("deadline.evidence", deadline.get("evidence")))
    sender = card.get("sender") or {}
    checks.append(("sender.evidence", sender.get("evidence")))
    for index, amount in enumerate(card.get("amounts") or []):
        checks.append((f"amounts[{index}].evidence", amount.get("evidence")))
    for index, action in enumerate(card.get("required_actions") or []):
        checks.append((f"required_actions[{index}].evidence", action.get("evidence")))

    for path, evidence in checks:
        if evidence and not evidence_present(evidence, source_text):
            evidence_problems.append({"path": path, "message": "evidence span not found in source text"})

    if deadline.get("date") is not None and not iso_date_valid(deadline.get("date")):
        problems.append({"path": "deadline.date", "message": "date is not valid ISO yyyy-mm-dd"})
    if deadline.get("date") and not deadline.get("evidence"):
        evidence_problems.append({"path": "deadline.evidence", "message": "deadline date lacks evidence"})
    for index, amount in enumerate(card.get("amounts") or []):
        if amount.get("value") is not None and amount.get("value") < 0:
            problems.append({"path": f"amounts[{index}].value", "message": "amount is negative"})

    source_warnings = find_pattern_warnings(source_text)
    declared_failure = card.get("failure_state", "needs_human_review")
    if declared_failure != "none":
        derived_failure = declared_failure
    elif any(item["type"] == "source_quality_problem" for item in source_warnings):
        derived_failure = "needs_better_scan"
    elif problems or evidence_problems:
        derived_failure = "needs_human_review"
    else:
        derived_failure = "none"

    adjusted_card, policy_decisions = apply_deterministic_policy(card, source_text)
    return {
        "valid": not problems and not evidence_problems,
        "problems": problems,
        "evidence_problems": evidence_problems,
        "source_warnings": source_warnings,
        "derived_failure_state": derived_failure,
        "policy_decisions": policy_decisions,
        "validated_card": adjusted_card,
    }
