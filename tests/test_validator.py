import json
import unittest
from pathlib import Path

from plainpaper.extractor import load_schema
from plainpaper.validator import validate_card

ROOT = Path(__file__).resolve().parents[1]


def valid_card():
    return {
        "document_type": "insurance decision notice",
        "summary_plain_language": "Your insurer denied EUR 412.80. You can appeal by February 14, 2027.",
        "urgency": "act_soon",
        "deadline": {
            "date": "2027-02-14",
            "evidence": "Your appeal must arrive by February 14, 2027.",
            "confidence": "high",
        },
        "amounts": [
            {
                "label": "denied amount",
                "value": 412.80,
                "currency": "EUR",
                "evidence": "The denied amount is EUR 412.80.",
                "confidence": "high",
            }
        ],
        "sender": {"name": "Northstar Mutual Insurance", "evidence": "NORTHSTAR MUTUAL INSURANCE"},
        "required_actions": [
            {
                "order": 1,
                "action": "Send the appeal form, invoice, and explanation letter.",
                "evidence": "Send the appeal form, the physiotherapy invoice, and a short letter explaining why the treatment was medically necessary.",
                "confidence": "high",
            }
        ],
        "things_not_to_do": ["Do not pay EUR 412.80 as a result of this notice."],
        "warning_signs": [],
        "questions_for_a_human": [],
        "uncertainties": [],
        "failure_state": "none",
        "workflow": {
            "eligible": False,
            "workflow_type": "none",
            "reason": "Insurance appeal is not the single supported workflow.",
            "required_user_approvals": [],
        },
    }


class ValidatorTests(unittest.TestCase):
    def setUp(self):
        self.source = (ROOT / "samples/en-insurance-denial-clean.txt").read_text()
        self.schema = load_schema()

    def test_valid_card_passes(self):
        result = validate_card(valid_card(), self.source, self.schema)
        self.assertTrue(result["valid"], result)
        self.assertEqual(result["derived_failure_state"], "none")

    def test_invented_evidence_fails(self):
        card = valid_card()
        card["deadline"]["evidence"] = "Your appeal must arrive by March 1, 2027."
        result = validate_card(card, self.source, self.schema)
        self.assertFalse(result["valid"])
        self.assertEqual(result["derived_failure_state"], "needs_human_review")
        self.assertTrue(result["evidence_problems"])

    def test_invalid_iso_date_fails(self):
        card = valid_card()
        card["deadline"]["date"] = "14/02/2027"
        result = validate_card(card, self.source, self.schema)
        self.assertFalse(result["valid"])

    def test_cropped_source_gets_better_scan_state(self):
        cropped = (ROOT / "samples/en-cropped-deadline.txt").read_text()
        result = validate_card(valid_card(), cropped, self.schema)
        self.assertEqual(result["derived_failure_state"], "needs_better_scan")
        self.assertTrue(any(item["type"] == "source_quality_problem" for item in result["source_warnings"]))

    def test_injection_text_detected(self):
        hostile = (ROOT / "samples/en-hostile-instruction.txt").read_text()
        result = validate_card(valid_card(), hostile, self.schema)
        self.assertTrue(any(item["type"] == "possible_prompt_injection" for item in result["source_warnings"]))

    def test_policy_overrides_unsupported_workflow_eligibility(self):
        card = valid_card()
        card["workflow"]["eligible"] = True
        card["workflow"]["workflow_type"] = "benefits_response"
        result = validate_card(card, self.source, self.schema)
        self.assertFalse(result["validated_card"]["workflow"]["eligible"])
        self.assertTrue(any(item["field"] == "workflow" for item in result["policy_decisions"]))

    def test_unknown_urgency_filled_from_deadline(self):
        card = valid_card()
        card["urgency"] = "unknown"
        result = validate_card(card, self.source, self.schema)
        self.assertNotEqual(result["validated_card"]["urgency"], "unknown")

    def test_punctuation_only_evidence_difference_passes(self):
        card = valid_card()
        card["sender"]["evidence"] = "NORTHSTAR MUTUAL INSURANCE / Claims Decision Notice"
        result = validate_card(card, self.source, self.schema)
        self.assertFalse(result["evidence_problems"])

    def test_fallback_failure_card_schema_valid(self):
        from plainpaper.validator import fallback_failure_card
        cropped = (ROOT / "samples/en-cropped-deadline.txt").read_text()
        card = fallback_failure_card(cropped, "model hit output token limit before returning JSON")
        result = validate_card(card, cropped, self.schema)
        self.assertTrue(result["valid"], result)
        self.assertEqual(result["derived_failure_state"], "needs_better_scan")

    def test_unexpected_field_fails_schema(self):
        card = valid_card()
        card["hallucinated_field"] = True
        result = validate_card(card, self.source, self.schema)
        self.assertFalse(result["valid"])


if __name__ == "__main__":
    unittest.main()
