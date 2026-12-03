import json
import re

from app.services.llm_service import client, MODEL


def analyze_contract_risks(contract_text: str):
    """
    Analyze contract text and return structured risk findings.
    """

    prompt = f"""
You are LexiAI, an AI-powered legal contract risk analysis assistant.

Analyze the supplied contract carefully.

Identify:
1. High-risk clauses.
2. Medium-risk clauses.
3. Low-risk clauses.
4. Missing or unclear important contractual protections.

For every identified risk, provide:
- title
- severity: High, Medium, or Low
- clause_reference: exact page or section reference from the supplied text
- explanation: why this clause may create risk
- recommendation: what the user should review or clarify

Important rules:
- Analyze ONLY the supplied contract.
- Never invent clauses, section numbers, or page numbers.
- Do not assume that a missing clause is legally required.
- If something is unclear, explicitly say so.
- Do not present the analysis as professional legal advice.
- Keep explanations understandable to non-lawyers.
- Do not classify a clause as risky merely because it is present.
- If no risks are identified, return an empty risks array.

Return ONLY valid JSON using this exact structure:

{{
    "overall_risk": "High",
    "risk_summary": "Short overview of the contract risks.",
    "risks": [
        {{
            "title": "Example risk",
            "severity": "High",
            "clause_reference": "Section 3.2",
            "explanation": "Explanation of the potential risk.",
            "recommendation": "Suggested action for review."
        }}
    ],
    "missing_clauses": [
        {{
            "title": "Example missing protection",
            "explanation": "Why this information may be important.",
            "recommendation": "What should be clarified."
        }}
    ]
}}

The overall_risk must be High, Medium, Low, or Not Determined.

CONTRACT TEXT:
{contract_text}
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    response_text = response.text.strip()

    # Remove optional Markdown JSON code fences.
    response_text = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        response_text,
        flags=re.IGNORECASE
    ).strip()

    try:
        result = json.loads(response_text)
    except json.JSONDecodeError as exc:
        raise ValueError(
            "Gemini returned an invalid risk analysis response."
        ) from exc

    if not isinstance(result, dict):
        raise ValueError("Invalid risk analysis format.")

    if result.get("overall_risk") not in [
        "High", "Medium", "Low", "Not Determined"
    ]:
        result["overall_risk"] = "Not Determined"

    if not isinstance(result.get("risks"), list):
        result["risks"] = []

    if not isinstance(result.get("missing_clauses"), list):
        result["missing_clauses"] = []

    return result