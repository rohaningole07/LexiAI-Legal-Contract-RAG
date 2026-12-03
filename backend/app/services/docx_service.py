from pathlib import Path
from uuid import uuid4
from io import BytesIO
import re

from docx import Document as DocxDocument
from fastapi import HTTPException


UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# Detect headings such as:
# 3.1 Term
# 3.2 Termination for Convenience
# Section 3.3 - Termination for Cause

SECTION_PATTERN = re.compile(
    r"^\s*(?:Section\s+)?(\d+(?:\.\d+)+)"
    r"\s*[-–—:.)]?\s*(.*?)\s*$",
    re.IGNORECASE
)


def process_docx(
    file_bytes: bytes,
    original_filename: str,
    save_to_disk: bool = True
):

    try:
        document = DocxDocument(BytesIO(file_bytes))

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted DOCX file."
        )

    sections = []
    current_section = None

    for paragraph in document.paragraphs:

        text = paragraph.text.strip()

        if not text:
            continue

        match = SECTION_PATTERN.match(text)

        if match:

            section_number = match.group(1)
            section_title = match.group(2).strip()

            current_section = {
                "section": section_number,
                "section_title": section_title or "Untitled",
                "text": text
            }

            sections.append(current_section)

        else:

            if current_section is None:
                current_section = {
                    "section": "Introduction",
                    "section_title": "General Content",
                    "text": ""
                }

                sections.append(current_section)

            current_section["text"] += "\n" + text

    if not sections:
        raise HTTPException(
            status_code=422,
            detail="No readable text found in DOCX file."
        )

    total_text = "\n".join(
        section["text"] for section in sections
    )

    document_id = None
    saved_filename = None

    if save_to_disk:

        document_id = str(uuid4())

        saved_filename = f"{document_id}.docx"

        file_path = UPLOAD_DIR / saved_filename
        file_path.write_bytes(file_bytes)

    return {
        "document_id": document_id,
        "original_filename": original_filename,
        "saved_filename": saved_filename,
        "total_sections": len(sections),
        "total_characters": len(total_text),
        "extracted_text": total_text,
        "sections": sections
    }