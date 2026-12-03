from uuid import UUID

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.routes.auth import get_current_user

from app.services.rag_service import ask_question

router = APIRouter(prefix="/api", tags=["AI Chat"])


class ChatRequest(BaseModel):
    document_id: str
    question: str = Field(min_length=1, max_length=2000)


@router.post("/chat")
async def chat_with_document(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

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
            detail="Document not found."
        )

    try:
        result = ask_question(
            question=request.question.strip(),
            document_id=document_id,
            owner_id=current_user.id
        )

        return {
            "success": True,
            "data": result
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to process your question. Please try again."
        )