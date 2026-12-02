from pathlib import Path
import chromadb

from app.services.embedding_service import (
    generate_embeddings,
    generate_embeddings_for_query
)


# Store ChromaDB data inside the backend folder
CHROMA_DIR = Path(__file__).resolve().parents[2] / "chroma_db"
CHROMA_DIR.mkdir(parents=True, exist_ok=True)


# Initialize persistent ChromaDB
client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)


# Create or connect to collection
collection = client.get_or_create_collection(
    name="lexiai_contract_chunks",
    metadata={"hnsw:space": "cosine"}
)


def store_chunks(chunks):
    """
    Generate embeddings and store contract chunks in ChromaDB.
    """

    if not chunks:
        return 0

    texts = [chunk["text"] for chunk in chunks]

    # Generate Gemini embeddings
    embeddings = generate_embeddings(texts)

    if len(embeddings) != len(chunks):
        raise ValueError("Embedding count does not match chunk count.")

    # Store chunks and metadata
    collection.upsert(
        ids=[
            f'{chunk["document_id"]}_{chunk["chunk_id"]}'
            for chunk in chunks
        ],
        embeddings=embeddings,
        documents=texts,
        metadatas=[
            {
                "document_id": chunk["document_id"],
                "page": chunk["page"],
                "chunk_id": chunk["chunk_id"]
            }
            for chunk in chunks
        ]
    )

    return len(chunks)


def get_collection_count():
    """
    Return the total number of stored chunks.
    """
    return collection.count()

def search_chunks(query, document_id, n_results=5):
    """
    Search for relevant contract chunks using semantic similarity.
    Only searches within the specified document.
    """

    if collection.count() == 0:
        return []

    # Generate embedding for the user's question
    query_embedding = generate_embeddings_for_query(query)

    # Limit results to available chunks
    result_count = min(n_results, collection.count())

    # Search ChromaDB
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=result_count,
        where={"document_id": document_id}
    )

    # Format search results
    matched_chunks = []

    for i in range(len(results["documents"][0])):
        matched_chunks.append({
            "text": results["documents"][0][i],
            "page": results["metadatas"][0][i]["page"],
            "chunk_id": results["metadatas"][0][i]["chunk_id"],
            "distance": results["distances"][0][i]
        })

    return matched_chunks