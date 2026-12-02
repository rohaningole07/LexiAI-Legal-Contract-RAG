from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.summary import router as summary_router
from app.routes.upload import router as upload_router
from app.routes.chat import router as chat_router


# Initialize FastAPI application
app = FastAPI(
    title="LexiAI API",
    description="AI-Powered Legal Contract Intelligence System",
    version="1.0.0"
)


# Configure CORS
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