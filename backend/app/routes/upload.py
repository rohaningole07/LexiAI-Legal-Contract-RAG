from fastapi import APIRouter, UploadFile, File, HTTPException

from app.services.pdf_service import process_pdf
from app.services.chunking_service import create_chunks
from app.services.vector_store_service import store_chunks

router = APIRouter(prefix="/api", tags=["Document Upload"])

MAX_FILE_SIZE = 10 * 1024 * 1024


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Invalid file type."
        )

    file_bytes = await file.read(MAX_FILE_SIZE + 1)

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must be less than 10 MB."
        )

    if not file_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file."
        )

    try:
        # Step 1: Extract text from PDF
        result = process_pdf(file_bytes, file.filename)

        document_id = result["document_id"]

        # Step 2: Divide extracted text into chunks
        chunks = create_chunks(
            pages=result["pages"],
            document_id=document_id
        )

        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="No readable text chunks found in PDF."
            )

        # Step 3: Generate embeddings and store in ChromaDB
        stored_chunks = store_chunks(chunks)

        # Step 4: Return document information
        return {
            "success": True,
            "message": "PDF uploaded, processed, and indexed successfully.",
            "document": {
                "document_id": document_id,
                "original_filename": result["original_filename"],
                "total_pages": result["total_pages"],
                "total_characters": result["total_characters"],
                "total_chunks": stored_chunks
            }
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Document processing failed. Please try again."
        )