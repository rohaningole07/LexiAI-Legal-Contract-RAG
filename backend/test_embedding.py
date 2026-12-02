from app.services.embedding_service import generate_embedding

sample_text = """
This agreement is between two parties.
The agreement may be terminated by either party.
"""

print("Generating Gemini embedding...")

vector = generate_embedding(sample_text)

print("\nEmbedding generated successfully!")
print("Vector dimensions:", len(vector))
print("First 5 values:", vector[:5])