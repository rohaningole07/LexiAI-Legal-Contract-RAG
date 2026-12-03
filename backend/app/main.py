from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models.user import User
from app.models.document import Document

from app.routes.upload import router as upload_router
from app.routes.chat import router as chat_router
from app.routes.summary import router as summary_router
from app.routes.auth import router as auth_router
from app.routes.risk import router as risk_router
from app.routes.compare import router as compare_router
from app.routes.documents import router as documents_router
from app.routes.report import router as report_router


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="LexiAI API",
    description="AI-Powered Legal Contract Intelligence System",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(upload_router)
app.include_router(chat_router)
app.include_router(summary_router)
app.include_router(auth_router)
app.include_router(risk_router)
app.include_router(compare_router)
app.include_router(documents_router)
app.include_router(report_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to LexiAI API",
        "status": "Running Successfully"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "LexiAI"
    }