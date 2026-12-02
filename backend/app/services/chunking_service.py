def create_chunks(pages, document_id, chunk_size=1000, overlap=150):
    """
    Split PDF page text into smaller chunks.
    Preserve document ID and page number for citations.
    """

    chunks = []

    for page_data in pages:
        text = page_data["text"].strip()
        page_number = page_data["page"]

        if not text:
            continue

        start = 0

        while start < len(text):
            end = min(start + chunk_size, len(text))

            # Try to end at a word boundary
            if end < len(text):
                boundary = text.rfind(" ", start, end)
                if boundary > start:
                    end = boundary

            chunk_text = text[start:end].strip()

            if chunk_text:
                chunks.append({
                    "chunk_id": len(chunks),
                    "document_id": document_id,
                    "page": page_number,
                    "text": chunk_text
                })

            if end >= len(text):
                break

            start = max(start + 1, end - overlap)

    return chunks