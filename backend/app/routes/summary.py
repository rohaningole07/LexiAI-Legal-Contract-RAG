from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from pathlib import Path
from uuid import UUID
import pymupdf

from app.services.llm_service import generate_summary

router = APIRouter(prefix="/api", tags=["Contract Summary"])

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"


class SummaryRequest(BaseModel):
    document_id: str


@router.post("/summary")
async def create_contract_summary(request: SummaryRequest):

    try:
        document_id = str(UUID(request.document_id))
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    file_path = UPLOAD_DIR / f"{document_id}.pdf"

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Contract not found. Please upload the PDF again."
        )

    try:
        pdf = pymupdf.open(file_path)

        pages = []

        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text").strip()

            if text:
                pages.append(
                    f"[Page {page_number}]\n{text}"
                )

        pdf.close()

        if not pages:
            raise HTTPException(
                status_code=422,
                detail="No readable text found in this contract."
            )

        contract_text = "\n\n".join(pages)

        summary = generate_summary(contract_text)

        return {
            "success": True,
            "message": "Contract summary generated successfully.",
            "data": {
                "document_id": document_id,
                "summary": summary
            }
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate contract summary. Please try again."
        )