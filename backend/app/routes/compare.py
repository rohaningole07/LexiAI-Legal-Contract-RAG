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
from app.services.llm_service import generate_contract_comparison
from app.services.docx_service import process_docx


router = APIRouter(
    prefix="/api",
    tags=["Contract Comparison"]
)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class CompareRequest(BaseModel):
    contract_a_id: str
    contract_b_id: str


def extract_contract_text(document_id, filename):

    pdf_path = UPLOAD_DIR / f"{document_id}.pdf"
    docx_path = UPLOAD_DIR / f"{document_id}.docx"

    contract_parts = []

    # Extract PDF text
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

    # Extract DOCX text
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
            detail=f"File not found for contract: {filename}"
        )

    if not contract_parts:
        raise HTTPException(
            status_code=422,
            detail=f"No readable text found in {filename}."
        )

    return "\n\n".join(contract_parts)


@router.post("/compare")
async def compare_contracts(
    request: CompareRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Validate both document IDs
    try:
        contract_a_id = str(UUID(request.contract_a_id))
        contract_b_id = str(UUID(request.contract_b_id))

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid contract ID."
        )

    if contract_a_id == contract_b_id:
        raise HTTPException(
            status_code=400,
            detail="Please select two different contracts."
        )

    # Verify ownership of Contract A
    contract_a = db.query(Document).filter(
        Document.id == contract_a_id,
        Document.owner_id == current_user.id
    ).first()

    if not contract_a:
        raise HTTPException(
            status_code=404,
            detail="Contract A not found."
        )

    # Verify ownership of Contract B
    contract_b = db.query(Document).filter(
        Document.id == contract_b_id,
        Document.owner_id == current_user.id
    ).first()

    if not contract_b:
        raise HTTPException(
            status_code=404,
            detail="Contract B not found."
        )

    try:

        # Extract text from both contracts
        text_a = extract_contract_text(
            contract_a_id,
            contract_a.original_filename
        )

        text_b = extract_contract_text(
            contract_b_id,
            contract_b.original_filename
        )

        # Generate AI comparison
        comparison = generate_contract_comparison(
            text_a,
            text_b
        )

        if not comparison:
            raise HTTPException(
                status_code=502,
                detail="AI comparison returned an empty response."
            )

        return {
            "success": True,
            "message": "Contract comparison completed successfully.",
            "data": {
                "contract_a": {
                    "id": contract_a_id,
                    "name": contract_a.original_filename
                },
                "contract_b": {
                    "id": contract_b_id,
                    "name": contract_b.original_filename
                },
                "comparison": comparison
            }
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to compare contracts. Please try again."
        )