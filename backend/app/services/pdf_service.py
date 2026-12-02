import pymupdf
from pathlib import Path
from uuid import uuid4
from fastapi import HTTPException

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def process_pdf(file_bytes: bytes, original_filename: str):

    try:
        pdf_document = pymupdf.open(
            stream=file_bytes,
            filetype="pdf"
        )
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted PDF file."
        )

    if pdf_document.page_count == 0:
        pdf_document.close()
        raise HTTPException(
            status_code=400,
            detail="PDF contains no pages."
        )

    extracted_pages = []

    for page_number, page in enumerate(pdf_document, start=1):
        text = page.get_text("text")

        extracted_pages.append({
            "page": page_number,
            "text": text
        })

    total_text = "\n".join(
        page["text"] for page in extracted_pages
    )

    if not total_text.strip():
        pdf_document.close()
        raise HTTPException(
            status_code=422,
            detail="No readable text found. OCR may be required."
        )

    document_id = str(uuid4())
    saved_filename = f"{document_id}.pdf"

    file_path = UPLOAD_DIR / saved_filename
    file_path.write_bytes(file_bytes)

    pdf_document.close()

    return {
        "document_id": document_id,
        "original_filename": original_filename,
        "saved_filename": saved_filename,
        "total_pages": len(extracted_pages),
        "total_characters": len(total_text),
        "extracted_text": total_text,
        "pages": extracted_pages
    }