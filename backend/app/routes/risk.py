from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from pathlib import Path
from uuid import UUID
from sqlalchemy.orm import Session

import pymupdf

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.routes.auth import get_current_user
from app.services.risk_service import analyze_contract_risks
from app.services.docx_service import process_docx


router = APIRouter(
    prefix="/api",
    tags=["Contract Risk Analysis"]
)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class RiskAnalysisRequest(BaseModel):
    document_id: str


@router.post("/risk-analysis")
async def create_risk_analysis(
    request: RiskAnalysisRequest,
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

    # Verify document ownership
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.owner_id == current_user.id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Contract not found."
        )

    pdf_path = UPLOAD_DIR / f"{document_id}.pdf"
    docx_path = UPLOAD_DIR / f"{document_id}.docx"

    contract_parts = []

    try:
        # Process PDF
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

        # Process DOCX without creating duplicate files
        elif docx_path.is_file():

            file_bytes = docx_path.read_bytes()

            result = process_docx(
                file_bytes,
                document.original_filename,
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
                detail="Contract file not found. Please upload it again."
            )

        if not contract_parts:
            raise HTTPException(
                status_code=422,
                detail="No readable contract text found."
            )

        contract_text = "\n\n".join(contract_parts)

        # Generate risk analysis
        analysis = analyze_contract_risks(contract_text)

        return {
            "success": True,
            "message": "Contract risk analysis completed successfully.",
            "data": {
                "document_id": document_id,
                "document_name": document.original_filename,
                "analysis": analysis
            }
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to analyze contract risks. Please try again."
        )