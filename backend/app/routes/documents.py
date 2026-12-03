from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.document import Document
from app.routes.auth import get_current_user


router = APIRouter(
    prefix="/api",
    tags=["My Documents"]
)


@router.get("/documents")
async def get_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    documents = (
        db.query(Document)
        .filter(Document.owner_id == current_user.id)
        .order_by(Document.created_at.desc())
        .all()
    )

    total_documents = len(documents)

    processed_documents = sum(
        1 for document in documents
        if document.total_chunks > 0
    )

    pending_documents = total_documents - processed_documents

    return {
        "success": True,

        "statistics": {
            "total_documents": total_documents,
            "processed_documents": processed_documents,
            "pending_documents": pending_documents
        },

        "total_documents": total_documents,

        "documents": [
            {
                "document_id": document.id,
                "original_filename": document.original_filename,
                "total_pages": document.total_pages,
                "total_chunks": document.total_chunks,
                "file_type": document.original_filename.rsplit(".", 1)[-1].lower(),
                "status": (
                    "Processed"
                    if document.total_chunks > 0
                    else "Pending"
                ),
                "created_at": document.created_at
            }
            for document in documents
        ]
    }