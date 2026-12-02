from app.services.rag_service import ask_question

DOCUMENT_ID = "b52cf251-bef3-4920-ab42-79490c971708"

question = "What are the responsibilities and duties of the consultant?"

print("\nLexiAI Legal Assistant")
print("=" * 50)

print("Question:", question)
print("\nGenerating answer...\n")

result = ask_question(
    question=question,
    document_id=DOCUMENT_ID
)

print("ANSWER:")
print(result["answer"])

print("\nSOURCE REFERENCES:")

for source in result["sources"]:
    print(
        f"Page: {source['page']} | "
        f"Chunk: {source['chunk_id']}"
    )

print("=" * 50)