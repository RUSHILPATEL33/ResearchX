
import re


def filter_verified_claims(fact_check: str):

    supported = []
    partially_supported = []
    excluded = []

    supported_ids = []
    partially_supported_ids = []
    processed_ids = set()

    def add_claim(claim_id, claim_text, classification, evidence):

        claim_id = claim_id.upper()
        classification = classification.upper()

        if claim_id in processed_ids:
            return

        processed_ids.add(claim_id)

        claim_info = (
            f"Claim ID: {claim_id}\n"
            f"Claim: {claim_text}\n"
            f"Evidence: {evidence}\n"
        )

        if classification == "SUPPORTED":
            supported.append(claim_info)
            supported_ids.append(claim_id)

        elif classification == "PARTIALLY SUPPORTED":
            partially_supported.append(claim_info)
            partially_supported_ids.append(claim_id)

        elif classification == "NOT SUPPORTED":
            excluded.append({
                "id": claim_id,
                "details": claim_info
            })

    # FORMAT 1: Markdown tables
    for line in fact_check.splitlines():

        if not line.strip().startswith("|"):
            continue

        cells = [
            cell.strip()
            for cell in line.strip().strip("|").split("|")
        ]

        if len(cells) < 3:
            continue

        # Skip table separator rows
        if all(
            re.fullmatch(r"[-:\s]+", cell)
            for cell in cells
        ):
            continue

        id_match = re.search(
            r"\b([RA]\d+)\b",
            cells[0],
            re.IGNORECASE
        )

        if not id_match:
            continue

        claim_id = id_match.group(1)

        # Old format: ID | Claim | Classification | Evidence | Sources
        if (
            len(cells) >= 5
            and re.fullmatch(r"\**[RA]\d+\**", cells[0], re.IGNORECASE)
        ):
            claim_text = cells[1]
            classification = cells[2].strip().upper()
            evidence = cells[3]

        # New format: Claim | Classification | Evidence | Sources
        else:
            claim_text = re.sub(
                r"^\s*\*{0,2}[RA]\d+\*{0,2}\s*:\s*",
                "",
                cells[0],
                flags=re.IGNORECASE
            )

            classification = cells[1].strip().upper()
            evidence = cells[2]

        if classification not in [
            "SUPPORTED",
            "PARTIALLY SUPPORTED",
            "NOT SUPPORTED"
        ]:
            continue

        add_claim(
            claim_id,
            claim_text,
            classification,
            evidence
        )

    # FORMAT 2: Plain-text or Markdown claim blocks
    if not processed_ids:

        claim_blocks = re.split(
            r"(?=^\s*\*{0,2}Claim\s+[RA]\d+:)",
            fact_check,
            flags=re.MULTILINE | re.IGNORECASE
        )

        for block in claim_blocks:

            claim_match = re.search(
                r"^\s*\*{0,2}Claim\s+([RA]\d+):\*{0,2}\s*(.*)",
                block,
                re.MULTILINE | re.IGNORECASE
            )

            classification_match = re.search(
                r"\*{0,2}Classification:\*{0,2}\s*"
                r"(SUPPORTED|PARTIALLY SUPPORTED|NOT SUPPORTED)",
                block,
                re.IGNORECASE
            )

            evidence_match = re.search(
                r"\*{0,2}Evidence:\*{0,2}\s*(.*?)(?=\n\s*\*{0,2}Sources:|\Z)",
                block,
                re.DOTALL | re.IGNORECASE
            )

            if not claim_match or not classification_match:
                continue

            claim_id = claim_match.group(1)
            claim_text = claim_match.group(2).strip()
            classification = classification_match.group(1)

            evidence = (
                evidence_match.group(1).strip()
                if evidence_match
                else "No evidence details provided."
            )

            add_claim(
                claim_id,
                claim_text,
                classification,
                evidence
            )

    # Validate parsing
    if not processed_ids:
        raise ValueError(
            "Claim filter could not parse any claims. "
            "Check the Fact Checker's output format."
        )

    verified_context = (
        "SUPPORTED CLAIMS:\n\n"
        + "\n".join(supported)
        + "\n\nPARTIALLY SUPPORTED CLAIMS:\n\n"
        + "\n".join(partially_supported)
    )

    excluded_context = "\n".join(
        claim["details"] for claim in excluded
    )

    return {
        "verified_context": verified_context,
        "excluded_context": excluded_context,
        "supported_count": len(supported),
        "partially_supported_count": len(partially_supported),
        "excluded_claims": [claim["id"] for claim in excluded],
        "approved_claim_ids": (
            supported_ids + partially_supported_ids
        )
    }


def validate_report(report: str, filtered: dict):

    approved_ids = set(filtered["approved_claim_ids"])
    excluded_ids = set(filtered["excluded_claims"])

    violations = []
    current_section = None

    lines = report.splitlines()

    for index, raw_line in enumerate(lines):

        line = raw_line.strip()

        if not line:
            continue

        section_match = re.match(
            r"^#{0,6}\s*(\d+)\.\s+",
            line
        )

        if section_match:
            current_section = int(section_match.group(1))
            continue

        if current_section == 9:
            continue

        if re.fullmatch(r"[\|\s\-:]+", line):
            continue

        if line.startswith("|") and index + 1 < len(lines):

            next_line = lines[index + 1].strip()

            if re.fullmatch(r"[\|\s\-:]+", next_line):
                continue

        claim_ids = set(
            re.findall(r"\b[RA]\d+\b", line)
        )

        invalid_ids = claim_ids - approved_ids - excluded_ids

        if invalid_ids:
            violations.append(
                f"Line {index + 1}: Invalid claim IDs: "
                f"{sorted(invalid_ids)}"
            )

        if current_section in [1, 2, 3, 4, 5, 6, 8]:

            if not claim_ids.intersection(approved_ids):
                violations.append(
                    f"Line {index + 1}: Missing approved "
                    f"claim reference: {line[:100]}"
                )

            if claim_ids.intersection(excluded_ids):
                violations.append(
                    f"Line {index + 1}: Unsupported claim "
                    f"appears in main report."
                )

    return {
        "valid": len(violations) == 0,
        "violations": violations
    }
