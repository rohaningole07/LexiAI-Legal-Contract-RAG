"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/summary";

export default function Summary() {
  const [documentId, setDocumentId] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDocumentId(localStorage.getItem("lexiai_document_id") || "");
    setDocumentName(localStorage.getItem("lexiai_document_name") || "");
  }, []);

  async function generateSummary() {
    if (!documentId) {
      setError("Please upload a contract before generating a summary.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          document_id: documentId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Summary generation failed.");
      }

      setSummary(result.data.summary);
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
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-900">
        Contract Summary
      </h1>

      <p className="mt-2 text-gray-500">
        Generate AI-powered summaries of your legal contracts.
      </p>

      <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3">
            <FileText className="text-blue-600" size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Selected Contract
            </h2>
            <p className="text-sm text-gray-500">
              {documentName || "No contract selected"}
            </p>
          </div>
        </div>

        <button
          onClick={generateSummary}
          disabled={loading || !documentId}
          className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Generating Summary...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate Summary
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-600">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {summary && (
        <div className="mt-8 rounded-xl border bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-2 text-green-600">
            <CheckCircle size={22} />
            <span className="font-semibold">
              Summary Generated Successfully
            </span>
          </div>

          <div className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
            {summary}
          </div>

          <p className="mt-8 border-t pt-4 text-xs text-gray-400">
            AI-generated summary. Verify important legal information
            against the original contract.
          </p>
        </div>
      )}
    </div>
  );
}