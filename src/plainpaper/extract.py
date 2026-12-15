import argparse
import json
from pathlib import Path

from .extractor import extract_text, load_schema
from .validator import validate_card


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("document", type=Path)
    parser.add_argument("--out", type=Path)
    args = parser.parse_args(argv)
    source = args.document.read_text()
    extraction = extract_text(source)
    validation = validate_card(extraction["card"], source, load_schema()) if extraction["card"] else None
    output = {"card": extraction["card"], "validation": validation, "receipt": extraction["receipt"], "parse_error": extraction["parse_error"]}
    text = json.dumps(output, indent=2, ensure_ascii=False)
    if args.out:
        args.out.write_text(text)
    print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
