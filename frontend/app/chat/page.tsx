"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Send,
  Bot,
  User,
  FileText,
  Loader2,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import AuthGuard from "@/components/AuthGuard";
import { getToken, removeToken } from "@/lib/auth";

const API_URL = "http://127.0.0.1:8000/api/chat";

interface Source {
  type?: "pdf" | "docx";
  page?: number;
  section?: string;
  section_title?: string;
  chunk_id: number;
  distance: number;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export default function Chat() {
  const router = useRouter();

  const [documentId, setDocumentId] = useState("");
  const [documentName, setDocumentName] = useState("");

  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedId = localStorage.getItem("lexiai_document_id");
    const savedName = localStorage.getItem("lexiai_document_name");

    if (savedId) {
      setDocumentId(savedId);
    }

    if (savedName) {
      setDocumentName(savedName);
    }
  }, []);

  async function handleSend(e: FormEvent) {
    e.preventDefault();

    if (!question.trim() || loading) return;

    if (!documentId) {
      setError("No contract selected. Please upload a PDF or DOCX file first.");
      return;
    }

    const token = getToken();

    if (!token) {
      removeToken();
      localStorage.removeItem("lexiai_user");
      router.replace("/login");
      return;
    }

    const userQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion },
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          document_id: documentId,
          question: userQuestion,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        removeToken();
        localStorage.removeItem("lexiai_user");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.detail || "Something went wrong. Please try again."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.data.answer,
          sources: result.data.sources,
        },
      ]);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to LexiAI."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="flex h-[calc(100vh-80px)] flex-col bg-gray-50 p-4 md:p-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            AI Legal Assistant
          </h1>

          <p className="mt-2 text-gray-500">
            Ask questions and understand your legal contracts with AI.
          </p>
        </div>

        {/* Chat Container */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">

          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b p-4">
            <div className="rounded-xl bg-blue-100 p-3">
              <Bot className="h-6 w-6 text-blue-600" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                LexiAI Assistant
              </h2>

              <p className="text-sm text-green-600">
                {documentName || "No document selected"}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6">

            {/* Welcome Screen */}
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">

                <div className="mb-4 rounded-2xl bg-blue-100 p-5">
                  <Bot className="h-10 w-10 text-blue-600" />
                </div>

                <h3 className="text-xl font-semibold text-gray-900">
                  Welcome to LexiAI
                </h3>

                <p className="mt-2 max-w-md text-gray-500">
                  Your AI-powered legal contract assistant.
                  Ask questions about your uploaded contract
                  and get answers with source references.
                </p>

                {/* Suggested Questions */}
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {[
                    "What are the consultant's responsibilities?",
                    "Explain the termination clause.",
                    "What are the insurance requirements?",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuestion(suggestion)}
                      className="rounded-full border px-4 py-2 text-sm text-gray-600 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

              </div>
            )}

            {/* Chat Messages */}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                {message.role === "assistant" && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-blue-100 p-2">
                    <Bot className="h-5 w-5 text-blue-600" />
                  </div>
                )}

                <div className="max-w-[85%]">

                  {/* Message Content */}
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          h1: ({ children }) => (
                            <h1 className="mb-3 mt-4 text-xl font-bold">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="mb-3 mt-4 text-lg font-bold">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="mb-2 mt-3 text-base font-bold">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => (
                            <p className="mb-3 leading-7">
                              {children}
                            </p>
                          ),
                          ul: ({ children }) => (
                            <ul className="mb-4 ml-6 list-disc space-y-2">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="mb-4 ml-6 list-decimal space-y-2">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="pl-1 leading-7">
                              {children}
                            </li>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-bold text-gray-900">
                              {children}
                            </strong>
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="whitespace-pre-wrap">
                        {message.content}
                      </p>
                    )}
                  </div>

                  {/* Source References */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 rounded-xl border bg-white p-3">

                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                        <FileText className="h-4 w-4 text-blue-600" />
                        Contract References
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {message.sources.map((source, sourceIndex) => (
                          <span
                            key={sourceIndex}
                            className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                          >
                            {source.type === "docx" ? (
                              <>
                                Section {source.section}

                                {source.section_title &&
                                  ` – ${source.section_title}`}
                              </>
                            ) : (
                              <>Page {source.page}</>
                            )}
                          </span>
                        ))}
                      </div>

                    </div>
                  )}

                </div>

                {message.role === "user" && (
                  <div className="h-9 w-9 shrink-0 rounded-full bg-gray-200 p-2">
                    <User className="h-5 w-5 text-gray-600" />
                  </div>
                )}

              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-blue-100 p-2">
                  <Bot className="h-5 w-5 text-blue-600" />
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  LexiAI is thinking...
                </div>
              </div>
            )}

            <div />
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-4 mb-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Input Area */}
          <form
            onSubmit={handleSend}
            className="border-t bg-white p-4"
          >
            <div className="flex items-center gap-3 rounded-xl border bg-gray-50 px-4 py-2 focus-within:border-blue-500">

              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask anything about your contract..."
                className="flex-1 bg-transparent py-2 text-sm text-gray-800 outline-none"
                disabled={loading}
              />

              <button
                type="submit"
                disabled={!question.trim() || loading}
                className="rounded-lg bg-blue-600 p-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>

            </div>

            <p className="mt-2 text-center text-xs text-gray-400">
              LexiAI can make mistakes. Verify important legal information
              against the original contract.
            </p>
          </form>

        </div>
      </div>
    </AuthGuard>
  );
}