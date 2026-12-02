import pymupdf

from app.services.chunking_service import create_chunks
from app.services.vector_store_service import (
    store_chunks,
    get_collection_count
)

PDF_PATH = "uploads/b52cf251-bef3-4920-ab42-79490c971708.pdf"

DOCUMENT_ID = "b52cf251-bef3-4920-ab42-79490c971708"

print("Reading PDF...")

pdf = pymupdf.open(PDF_PATH)

pages = []

for page_number, page in enumerate(pdf, start=1):
    pages.append({
        "page": page_number,
        "text": page.get_text("text")
    })

pdf.close()

print("Creating chunks...")

chunks = create_chunks(
    pages,
    DOCUMENT_ID
)

print("Total chunks:", len(chunks))

print("Generating embeddings and storing in ChromaDB...")

stored = store_chunks(chunks)

print("Successfully stored:", stored)

print("Total chunks in ChromaDB:", get_collection_count())