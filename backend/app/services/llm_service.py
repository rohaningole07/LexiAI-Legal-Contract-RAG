import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file")

client = genai.Client(api_key=API_KEY)

MODEL = "gemini-3.5-flash-lite"


def generate_answer(question, context):
    """
    Generate an answer using retrieved contract information.
    """

    prompt = f"""
You are LexiAI, an AI-powered legal contract assistant.

Your job is to answer questions based ONLY on the provided
contract context.

IMPORTANT RULES:
1. Use only the information provided in the context.
2. Do not invent contract terms or information.
3. If the answer is not available, clearly say:
   "I could not find this information in the uploaded contract."
4. Mention relevant page numbers in your answer.
5. Explain legal terminology in simple language.
6. Do not present your response as professional legal advice.

CONTRACT CONTEXT:
{context}

USER QUESTION:
{question}

Provide a clear and structured answer.
Include page references wherever possible.
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    return response.text
def generate_summary(contract_text):

    prompt = f"""
You are LexiAI, an AI-powered legal contract assistant.

Analyze the following legal contract and generate a structured,
easy-to-understand summary.

Use ONLY the information available in the contract.
Never invent missing details.

Organize the summary using these sections:

1. CONTRACT OVERVIEW
Explain the purpose and nature of the agreement.

2. PARTIES INVOLVED
Identify the parties and their roles.

3. KEY RESPONSIBILITIES
Explain the important obligations of each party.

4. PAYMENT TERMS
Explain compensation, payment conditions, and financial obligations.

5. TERMINATION CONDITIONS
Explain how and when the agreement can be terminated.

6. IMPORTANT LEGAL CLAUSES
Explain important clauses such as insurance, indemnification,
confidentiality, liability, and dispute resolution, if present.

7. POTENTIAL RISKS
Highlight important conditions, restrictions, or obligations
that the parties should carefully review.

8. MISSING OR UNSPECIFIED INFORMATION
Mention important details that are not clearly specified.

Instructions:
- Use simple, professional language.
- Use headings and bullet points.
- Mention page numbers wherever possible.
- If a section is absent, explicitly say it is not specified.
- Do not provide professional legal advice.

CONTRACT TEXT:
{contract_text}
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    return response.text