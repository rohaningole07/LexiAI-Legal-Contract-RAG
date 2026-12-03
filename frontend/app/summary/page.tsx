"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  FileText,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle,
  Download,
} from "lucide-react";

import AuthGuard from "@/components/AuthGuard";
import { getToken, removeToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Summary() {
  const router = useRouter();

  const [documentId, setDocumentId] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [summary, setSummary] = useState("");

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    setDocumentId(
      localStorage.getItem("lexiai_document_id") || ""
    );

    setDocumentName(
      localStorage.getItem("lexiai_document_name") || ""
    );
  }, []);

  async function generateSummary() {
    if (!documentId) {
      setError("Please upload a contract before generating a summary.");
      return;
    }

    const token = getToken();

    if (!token) {
      removeToken();
      router.replace("/login");
      return;
    }

    setLoading(true);
    setError("");
    setSummary("");

    try {
      const response = await fetch(
        `${API_URL}/api/summary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            document_id: documentId,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        removeToken();
        localStorage.removeItem("lexiai_user");
        router.replace("/login");
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Summary generation failed."
        );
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

  async function downloadReport() {
    if (!documentId) {
      setError("Please select a contract first.");
      return;
    }

    const token = getToken();

    if (!token) {
      removeToken();
      router.replace("/login");
      return;
    }

    setDownloading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/reports/pdf`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            document_id: documentId,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        removeToken();
        localStorage.removeItem("lexiai_user");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
          errorData.detail || "PDF report generation failed."
        );
      }

      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadUrl;

      const safeName = documentName
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      link.download = `LexiAI_Report_${safeName}.pdf`;

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      window.URL.revokeObjectURL(downloadUrl);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download PDF report."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-8">

        {/* Header */}
        <h1 className="text-3xl font-bold text-gray-900">
          Contract Summary
        </h1>

        <p className="mt-2 text-gray-500">
          Generate AI-powered summaries of your legal contracts.
        </p>

        {/* Selected Contract */}
        <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-lg bg-blue-100 p-3">
              <FileText
                className="text-blue-600"
                size={24}
              />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Selected Contract
              </h2>

              <p className="text-sm text-gray-500 break-all">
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
                <Loader2
                  className="animate-spin"
                  size={20}
                />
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

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-600">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* Summary Result */}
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

            {/* Download PDF Button */}
            <div className="mt-8 border-t pt-6">

              <h3 className="text-lg font-semibold text-gray-900">
                Download Your Report
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Download a professional PDF containing the contract
                summary, risk analysis, missing clauses and findings.
              </p>

              <button
                onClick={downloadReport}
                disabled={downloading}
                className="mt-5 flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <Loader2
                      size={20}
                      className="animate-spin"
                    />
                    Generating PDF Report...
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    Download PDF Report
                  </>
                )}
              </button>

            </div>

            <p className="mt-8 border-t pt-4 text-xs text-gray-400">
              AI-generated summary. Verify important legal information
              against the original contract.
            </p>

          </div>
        )}

      </div>
    </AuthGuard>
  );
}