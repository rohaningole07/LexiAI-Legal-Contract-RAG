from pathlib import Path
import chromadb

from app.services.embedding_service import (
    generate_embeddings,
    generate_embeddings_for_query
)


CHROMA_DIR = Path(__file__).resolve().parents[2] / "chroma_db"
CHROMA_DIR.mkdir(parents=True, exist_ok=True)


client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)


collection = client.get_or_create_collection(
    name="lexiai_contract_chunks",
    metadata={"hnsw:space": "cosine"}
)


def store_chunks(chunks, owner_id):
    """
    Store PDF and DOCX chunks with appropriate citation metadata.
    """

    if not chunks:
        return 0

    texts = [chunk["text"] for chunk in chunks]

    embeddings = generate_embeddings(texts)

    if len(embeddings) != len(chunks):
        raise ValueError("Embedding count does not match chunk count.")

    metadatas = []

    for chunk in chunks:

        metadata = {
            "document_id": chunk["document_id"],
            "owner_id": owner_id,
            "chunk_id": chunk["chunk_id"]
        }

        # PDF metadata
        if "page" in chunk:
            metadata["document_type"] = "pdf"
            metadata["page"] = chunk["page"]

        # DOCX metadata
        elif "section" in chunk:
            metadata["document_type"] = "docx"
            metadata["section"] = chunk["section"]
            metadata["section_title"] = chunk["section_title"]

        metadatas.append(metadata)

    collection.upsert(
        ids=[
            f'{chunk["document_id"]}_{chunk["chunk_id"]}'
            for chunk in chunks
        ],
        embeddings=embeddings,
        documents=texts,
        metadatas=metadatas
    )

    return len(chunks)


def get_collection_count():
    return collection.count()


def search_chunks(query, document_id, owner_id, n_results=5):
    """
    Retrieve chunks belonging to a specific user and document.
    Preserve PDF page or DOCX section metadata.
    """

    if collection.count() == 0:
        return []

    query_embedding = generate_embeddings_for_query(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results,
        where={
            "$and": [
                {"document_id": document_id},
                {"owner_id": owner_id}
            ]
        }
    )

    matched_chunks = []

    if not results["documents"] or not results["documents"][0]:
        return []

    for i in range(len(results["documents"][0])):

        metadata = results["metadatas"][0][i]

        chunk = {
            "text": results["documents"][0][i],
            "chunk_id": metadata["chunk_id"],
            "document_type": metadata.get("document_type", "pdf"),
            "distance": results["distances"][0][i]
        }

        if "section" in metadata:
            chunk["section"] = metadata["section"]
            chunk["section_title"] = metadata.get(
                "section_title", ""
            )

        else:
            chunk["page"] = metadata.get("page")

        matched_chunks.append(chunk)

    return matched_chunks