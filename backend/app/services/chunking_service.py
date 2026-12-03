def create_chunks(
    pages=None,
    sections=None,
    document_id=None,
    chunk_size=1000,
    overlap=150
):
    """
    Create chunks for PDF and DOCX documents.

    PDF chunks preserve actual page numbers.
    DOCX chunks preserve section numbers and titles.
    """

    chunks = []

    # PDF document processing
    if pages is not None:

        for page_data in pages:

            text = page_data["text"].strip()
            page_number = page_data["page"]

            if not text:
                continue

            start = 0

            while start < len(text):

                end = min(start + chunk_size, len(text))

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

    # DOCX document processing
    elif sections is not None:

        for section_data in sections:

            text = section_data["text"].strip()

            section_number = section_data["section"]
            section_title = section_data["section_title"]

            if not text:
                continue

            start = 0

            while start < len(text):

                end = min(start + chunk_size, len(text))

                if end < len(text):
                    boundary = text.rfind(" ", start, end)

                    if boundary > start:
                        end = boundary

                chunk_text = text[start:end].strip()

                if chunk_text:
                    chunks.append({
                        "chunk_id": len(chunks),
                        "document_id": document_id,
                        "section": section_number,
                        "section_title": section_title,
                        "text": chunk_text
                    })

                if end >= len(text):
                    break

                start = max(start + 1, end - overlap)

    return chunks