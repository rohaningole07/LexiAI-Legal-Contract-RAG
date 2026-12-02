import pymupdf
from pathlib import Path
from app.services.chunking_service import create_chunks

# Your previously uploaded contract
pdf_path = Path("uploads/b52cf251-bef3-4920-ab42-79490c971708.pdf")

if not pdf_path.exists():
    print("PDF not found:", pdf_path)
    exit()

# Extract text page by page
pdf = pymupdf.open(pdf_path)

pages = []

for page_number, page in enumerate(pdf, start=1):
    pages.append({
        "page": page_number,
        "text": page.get_text("text")
    })

pdf.close()

# Generate chunks
chunks = create_chunks(
    pages=pages,
    document_id="b52cf251-bef3-4920-ab42-79490c971708"
)

# Display results
print("\n========== LEXIAI CHUNKING TEST ==========")
print("Total pages:", len(pages))
print("Total chunks:", len(chunks))

if chunks:
    print("\nFirst chunk:")
    print("Chunk ID:", chunks[0]["chunk_id"])
    print("Document ID:", chunks[0]["document_id"])
    print("Page:", chunks[0]["page"])
    print("Characters:", len(chunks[0]["text"]))
    print("Text preview:")
    print(chunks[0]["text"][:300])

print("\n========== TEST COMPLETED ==========")