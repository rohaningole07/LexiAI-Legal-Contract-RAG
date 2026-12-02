from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.rag_service import ask_question

router = APIRouter(prefix="/api", tags=["AI Chat"])


class ChatRequest(BaseModel):
    document_id: str
    question: str


@router.post("/chat")
async def chat_with_document(request: ChatRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    try:
        result = ask_question(
            question=request.question,
            document_id=request.document_id
        )

        return {
            "success": True,
            "data": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )