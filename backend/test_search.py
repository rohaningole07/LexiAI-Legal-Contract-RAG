from app.services.vector_store_service import search_chunks

DOCUMENT_ID = "b52cf251-bef3-4920-ab42-79490c971708"

question = "What are the responsibilities and duties of the consultant?"

print("\nSearching contract...")
print("Question:", question)

results = search_chunks(
    query=question,
    document_id=DOCUMENT_ID,
    n_results=5
)

print("\nRelevant contract sections:\n")

for index, result in enumerate(results, start=1):
    print(f"Result {index}")
    print("Page:", result["page"])
    print("Distance:", result["distance"])
    print("Content:", result["text"][:500])
    print("-" * 60)