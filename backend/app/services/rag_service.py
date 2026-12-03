from app.services.vector_store_service import search_chunks
from app.services.llm_service import generate_answer


def ask_question(question, document_id, owner_id):

    retrieved_chunks = search_chunks(
        query=question,
        document_id=document_id,
        owner_id=owner_id,
        n_results=5
    )

    if not retrieved_chunks:
        return {
            "question": question,
            "answer": "I could not find relevant information in the uploaded contract.",
            "sources": []
        }

    context_parts = []
    sources = []

    for chunk in retrieved_chunks:

        text = chunk["text"]

        # PDF citation
        if chunk["document_type"] == "pdf":

            page = chunk["page"]

            context_parts.append(
                f"[Page {page}]\n{text}"
            )

            sources.append({
                "type": "pdf",
                "page": page,
                "chunk_id": chunk["chunk_id"],
                "distance": chunk["distance"]
            })

        # DOCX citation
        elif chunk["document_type"] == "docx":

            section = chunk["section"]
            section_title = chunk.get("section_title", "")

            reference = f"Section {section}"

            if section_title:
                reference += f" – {section_title}"

            context_parts.append(
                f"[{reference}]\n{text}"
            )

            sources.append({
                "type": "docx",
                "section": section,
                "section_title": section_title,
                "chunk_id": chunk["chunk_id"],
                "distance": chunk["distance"]
            })

    context = "\n\n".join(context_parts)

    answer = generate_answer(
        question=question,
        context=context
    )

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }