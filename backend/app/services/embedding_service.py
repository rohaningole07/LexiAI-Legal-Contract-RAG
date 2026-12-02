import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load environment variables from .env
load_dotenv()

# Get Gemini API key
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file")

# Initialize Gemini client
client = genai.Client(api_key=API_KEY)

# Embedding model
MODEL = "gemini-embedding-001"


def generate_embedding(text, task_type="RETRIEVAL_DOCUMENT"):
    """Generate embedding for a single text."""

    response = client.models.embed_content(
        model=MODEL,
        contents=text,
        config=types.EmbedContentConfig(
            task_type=task_type
        )
    )

    return response.embeddings[0].values


def generate_embeddings(texts):
    """Generate embeddings for multiple text chunks."""

    contents = [
        types.Content(parts=[types.Part(text=text)])
        for text in texts
    ]

    response = client.models.embed_content(
        model=MODEL,
        contents=contents,
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_DOCUMENT"
        )
    )

    return [
        embedding.values
        for embedding in response.embeddings
    ]

def generate_embeddings_for_query(text):
    """Generate embedding for a user's search query."""

    response = client.models.embed_content(
        model=MODEL,
        contents=text,
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_QUERY"
        )
    )

    return response.embeddings[0].values