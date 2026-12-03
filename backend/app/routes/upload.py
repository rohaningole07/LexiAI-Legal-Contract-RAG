from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.routes.auth import get_current_user

from app.services.pdf_service import process_pdf
from app.services.docx_service import process_docx
from app.services.chunking_service import create_chunks
from app.services.vector_store_service import store_chunks

router = APIRouter(prefix="/api", tags=["Document Upload"])

MAX_FILE_SIZE = 10 * 1024 * 1024


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required."
        )

    filename = file.filename.lower()

    file_bytes = await file.read(MAX_FILE_SIZE + 1)

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must be less than 10 MB."
        )

    try:

        # PDF PROCESSING
        if filename.endswith(".pdf"):

            if file.content_type != "application/pdf":
                raise HTTPException(
                    status_code=400,
                    detail="Invalid PDF file type."
                )

            if not file_bytes.startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid PDF file."
                )

            result = process_pdf(
                file_bytes,
                file.filename
            )

            document_id = result["document_id"]

            chunks = create_chunks(
                pages=result["pages"],
                document_id=document_id
            )

            total_pages = result["total_pages"]
            total_sections = 0

        # DOCX PROCESSING
        elif filename.endswith(".docx"):

            if file.content_type not in [
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "application/octet-stream"
            ]:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid DOCX file type."
                )

            if not file_bytes.startswith(b"PK"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid DOCX file."
                )

            result = process_docx(
                file_bytes,
                file.filename
            )

            document_id = result["document_id"]

            chunks = create_chunks(
                sections=result["sections"],
                document_id=document_id
            )

            total_pages = 0
            total_sections = result["total_sections"]

        else:

            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are allowed."
            )

        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="No readable text chunks found."
            )

        # STORE CHUNKS IN CHROMADB
        stored_chunks = store_chunks(
            chunks,
            owner_id=current_user.id
        )

        # SAVE DOCUMENT DETAILS IN DATABASE
        new_document = Document(
            id=document_id,
            owner_id=current_user.id,
            original_filename=result["original_filename"],
            total_pages=total_pages,
            total_chunks=stored_chunks
        )

        db.add(new_document)
        db.commit()

        return {
            "success": True,
            "message": "Document uploaded and securely indexed.",
            "document": {
                "document_id": document_id,
                "original_filename": result["original_filename"],
                "total_pages": total_pages,
                "total_sections": total_sections,
                "total_characters": result["total_characters"],
                "total_chunks": stored_chunks
            }
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Document processing failed. Please try again."
        )