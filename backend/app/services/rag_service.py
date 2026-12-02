from app.services.vector_store_service import search_chunks
from app.services.llm_service import generate_answer


def ask_question(question, document_id):
    """
    Complete RAG pipeline:
    1. Search relevant contract chunks.
    2. Build context from retrieved chunks.
    3. Generate an answer using Gemini.
    """

    # Step 1: Retrieve relevant chunks
    retrieved_chunks = search_chunks(
        query=question,
        document_id=document_id,
        n_results=5
    )

    # Step 2: Check whether relevant information exists
    if not retrieved_chunks:
        return {
            "question": question,
            "answer": "I could not find relevant information in the uploaded contract.",
            "sources": []
        }

    # Step 3: Prepare contract context
    context_parts = []

    sources = []

    for chunk in retrieved_chunks:
        page = chunk["page"]
        text = chunk["text"]

        context_parts.append(
            f"[Page {page}]\n{text}"
        )

        sources.append({
            "page": page,
            "chunk_id": chunk["chunk_id"],
            "distance": chunk["distance"]
        })

    context = "\n\n".join(context_parts)

    # Step 4: Generate answer using Gemini
    answer = generate_answer(
        question=question,
        context=context
    )

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }