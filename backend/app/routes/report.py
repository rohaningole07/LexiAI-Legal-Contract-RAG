from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pathlib import Path
from uuid import UUID
from sqlalchemy.orm import Session

import pymupdf

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.routes.auth import get_current_user

from app.services.docx_service import process_docx
from app.services.llm_service import generate_summary
from app.services.risk_service import analyze_contract_risks
from app.services.pdf_report_service import generate_pdf_report


router = APIRouter(
    prefix="/api",
    tags=["PDF Reports"]
)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class ReportRequest(BaseModel):
    document_id: str


def extract_contract_text(document_id, filename):

    pdf_path = UPLOAD_DIR / f"{document_id}.pdf"
    docx_path = UPLOAD_DIR / f"{document_id}.docx"

    contract_parts = []

    if pdf_path.is_file():

        pdf = pymupdf.open(pdf_path)

        try:
            for page_number, page in enumerate(pdf, start=1):

                text = page.get_text("text").strip()

                if text:
                    contract_parts.append(
                        f"[Page {page_number}]\n{text}"
                    )

        finally:
            pdf.close()

    elif docx_path.is_file():

        result = process_docx(
            docx_path.read_bytes(),
            filename,
            save_to_disk=False
        )

        for section in result["sections"]:

            reference = f"Section {section['section']}"

            if section.get("section_title"):
                reference += f" - {section['section_title']}"

            contract_parts.append(
                f"[{reference}]\n{section['text']}"
            )

    else:
        raise HTTPException(
            status_code=404,
            detail="Contract file not found."
        )

    if not contract_parts:
        raise HTTPException(
            status_code=422,
            detail="No readable contract text found."
        )

    return "\n\n".join(contract_parts)


def format_risk_analysis(analysis):

    lines = []

    lines.append("## Overall Risk")
    lines.append(str(analysis.get("overall_risk", "Not specified")))

    lines.append("")
    lines.append("## Risk Summary")
    lines.append(str(analysis.get("risk_summary", "Not available")))

    lines.append("")
    lines.append("## Identified Risks")

    risks = analysis.get("risks", [])

    if risks:
        for index, risk in enumerate(risks, start=1):

            lines.append(f"### Risk {index}")

            for key, value in risk.items():
                lines.append(
                    f"- {key.replace('_', ' ').title()}: {value}"
                )
    else:
        lines.append("No specific risks identified.")

    lines.append("")
    lines.append("## Missing Clauses")

    missing = analysis.get("missing_clauses", [])

    if missing:
        for index, clause in enumerate(missing, start=1):

            lines.append(f"### Missing Clause {index}")

            for key, value in clause.items():
                lines.append(
                    f"- {key.replace('_', ' ').title()}: {value}"
                )
    else:
        lines.append("No missing clauses identified.")

    return "\n".join(lines)


@router.post("/reports/pdf")
async def generate_contract_pdf_report(
    request: ReportRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Validate document ID
    try:
        document_id = str(UUID(request.document_id))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    # Verify ownership
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.owner_id == current_user.id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Contract not found."
        )

    try:

        # Extract contract text
        contract_text = extract_contract_text(
            document_id,
            document.original_filename
        )

        # Generate summary
        summary = generate_summary(contract_text)

        if not summary:
            raise HTTPException(
                status_code=502,
                detail="Unable to generate contract summary."
            )

        # Generate risk analysis
        analysis = analyze_contract_risks(contract_text)

        if not analysis:
            raise HTTPException(
                status_code=502,
                detail="Unable to generate risk analysis."
            )

        # Combine both results
        report_content = (
            "# Contract Summary\n\n"
            + str(summary)
            + "\n\n"
            + format_risk_analysis(analysis)
        )

        # Generate PDF
        pdf_buffer = generate_pdf_report(
            title="Contract Summary and Risk Analysis",
            document_name=document.original_filename,
            report_content=report_content,
            report_type="Contract Analysis Report"
        )

        safe_name = Path(
            document.original_filename
        ).stem.replace(" ", "_")

        filename = f"LexiAI_Report_{safe_name}.pdf"

        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    f'attachment; filename="{filename}"'
                )
            }
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate PDF report. Please try again."
        )