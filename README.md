# ⚖️ LexiAI – AI-Powered Legal Contract Intelligence

LexiAI is an AI-powered legal contract intelligence platform designed to simplify the process of understanding, analyzing, and managing legal documents.

Using Retrieval-Augmented Generation (RAG), LexiAI allows users to upload legal contracts, ask questions about their contents, generate summaries, identify potential risks, and compare multiple contracts through an interactive web application.

The platform aims to make complex legal documents easier to understand through AI-powered assistance.

---

## 🚀 Key Features

### 1. 📄 Document Management

- Upload PDF and DOCX legal documents.
- Extract text from uploaded documents.
- Process documents into smaller chunks.
- Store document information securely.
- View and manage uploaded documents.
- Track document processing status.

### 2. 🤖 AI Legal Chatbot

- Ask natural-language questions about uploaded contracts.
- Get context-aware answers using RAG.
- Retrieve relevant information from document content.
- Ask follow-up questions about contracts.

### 3. 📝 Contract Summarization

- Generate AI-powered contract summaries.
- Understand important contract clauses.
- Extract key information from legal documents.
- Reduce the time required to review lengthy contracts.

### 4. ⚠️ Contract Risk Analysis

- Identify potentially risky contract clauses.
- Highlight important legal obligations.
- Understand potential contractual concerns.
- Present risk analysis in a structured format.

### 5. 🔍 Contract Comparison

- Compare two legal contracts.
- Identify differences in contractual clauses.
- Analyze changes in payment terms, obligations and conditions.
- Understand similarities and differences between documents.

### 6. 📑 PDF Report Generation

- Generate downloadable PDF reports.
- Export contract analysis and summaries.
- Present information in a structured document format.

### 7. 🔐 Authentication & Security

- User registration and login.
- JWT-based authentication.
- Password hashing.
- Protected application routes.
- User-specific document access.

### 8. ⚙️ User Settings

- View and update profile information.
- Change account password.
- Manage account settings.
- Secure logout functionality.

---

## 🛠️ Technology Stack

| Category          | Technologies                         |
| ----------------- | ------------------------------------ |
| Frontend          | Next.js, React.js, TypeScript        |
| Styling           | Tailwind CSS                         |
| Backend           | Python, FastAPI                      |
| AI Model          | Google Gemini                        |
| AI Architecture   | Retrieval-Augmented Generation (RAG) |
| Vector Database   | ChromaDB                             |
| Database          | SQLite                               |
| ORM               | SQLAlchemy                           |
| Authentication    | JWT                                  |
| Password Security | Argon2                               |
| PDF Processing    | PyMuPDF                              |
| DOCX Processing   | python-docx                          |
| PDF Generation    | ReportLab                            |
| Icons             | Lucide React                         |

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   ▼
          NEXT.JS FRONTEND
                   |
                   ▼
             FASTAPI BACKEND
                   |
          ┌────────┼─────────┐
          |        |         |
          ▼        ▼         ▼
      AUTH API  DOCUMENT   AI SERVICES
                   API        |
                   |          |
                   ▼          ▼
              PDF/DOCX    GOOGLE GEMINI
              EXTRACTION       |
                   |           |
                   ▼           |
              TEXT CHUNKING    |
                   |           |
                   ▼           |
              EMBEDDINGS      |
                   |           |
                   ▼           |
                CHROMADB ◄─────┘
                   |
                   ▼
             RETRIEVAL
                   |
                   ▼
              AI RESPONSE
                   |
                   ▼
              NEXT.JS UI
```

---

## 📂 Project Structure

```text
Legal Contract RAG System/
│
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   ├── register/
│   │   ├── documents/
│   │   ├── chat/
│   │   ├── summary/
│   │   ├── risk-analysis/
│   │   ├── compare/
│   │   ├── settings/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── models/
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.13
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd "Legal Contract RAG System"
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```cmd
venv\Scripts\activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Create a `.env` file in the backend directory and configure the required environment variables:

```env
JWT_SECRET_KEY=your_secure_random_secret
GEMINI_API_KEY=your_gemini_api_key
```

Add any other environment variables required by your backend configuration.

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:3000
```

---

## 🔄 How LexiAI Works

1. The user registers and logs into the application.
2. The user uploads a legal contract in PDF or DOCX format.
3. The backend extracts text from the uploaded document.
4. Extracted content is divided into smaller text chunks.
5. Document chunks are converted into embeddings.
6. Embeddings are stored in ChromaDB.
7. When the user asks a question, relevant document chunks are retrieved.
8. Retrieved context is passed to Google Gemini.
9. Gemini generates a response based on the retrieved contract information.
10. The response is displayed in the frontend.

---

## 🔒 Security Considerations

- Passwords are hashed before database storage.
- JWT authentication protects authorized endpoints.
- Document access is restricted according to user ownership.
- API keys and secret credentials should be stored in environment variables.
- Sensitive configuration files must not be committed to GitHub.

**Important:** LexiAI is an AI-assisted document analysis tool and does not replace professional legal advice. AI-generated results should be reviewed by a qualified legal professional.

---

## 🧪 Testing

The following application workflows should be tested before production deployment:

- User registration and authentication.
- PDF and DOCX document uploads.
- AI chatbot responses and document references.
- Contract summary generation.
- Contract risk analysis.
- Contract comparison.
- PDF report generation and downloads.
- Invalid document handling.
- API error handling and authorization.

---

## 🚀 Future Enhancements

- Support for additional document formats.
- Improved AI response accuracy.
- Advanced legal clause classification.
- Multi-language contract analysis.
- Advanced document search.
- Enhanced risk scoring.
- Cloud-based document storage.
- Production database integration.
- Improved document analytics.

---

## 👨‍💻 Project Information

**Project Name:** LexiAI – AI-Powered Legal Contract Intelligence

**Project Category:** Artificial Intelligence / Generative AI / Full-Stack Development

**Architecture:** Retrieval-Augmented Generation (RAG)

**Purpose:** Simplify legal contract understanding and analysis using AI.

---

## 📜 Disclaimer

LexiAI is developed for educational and informational purposes. It provides AI-assisted contract analysis and should not be considered a substitute for professional legal consultation.

---

⭐ If you find this project interesting, consider giving the repository a star!

## 📸 Application Screenshots

### Login Page

![Login page](Screenshots/login.png)

### Dashboard

![LexiAI Dashboard](Screenshots/dashboard.png)

### My Document

![My Document](Screenshots/mydocument.png)

### AI Contract Chatbot

![AI Chatbot](Screenshots/AI legal assistance.png)

### Contract Summary

![Contract Summary](Screenshots/contract summary.png)

### Contract Risk Analysis

![Risk Analysis](Screenshots/risk analysis.png)

### Contract Comparison

![Contract Comparison](Screenshots/comparison.png)
