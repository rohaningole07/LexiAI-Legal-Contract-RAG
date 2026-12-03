"use client";

import AuthGuard from "@/components/AuthGuard";
import { getToken } from "@/lib/auth";
import { useState, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";

import {
  FileText,
  Upload,
  CheckCircle,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface UploadedDocument {
  document_id: string;
  original_filename: string;
  total_pages: number;
  total_characters: number;
  total_chunks: number;
}

interface Document {
  document_id: string;
  original_filename: string;
  total_pages: number;
  total_chunks: number;
  file_type: string;
  status: string;
  created_at: string | null;
}

export default function Documents() {
  const router = useRouter();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [uploadedDocument, setUploadedDocument] =
    useState<UploadedDocument | null>(null);

  const [documents, setDocuments] = useState<Document[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState("");

  // Fetch all documents
  async function fetchDocuments() {
    setDocumentsLoading(true);
    setDocumentsError("");

    try {
      const token = getToken();

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/documents`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load your documents.");
      }

      const result = await response.json();
      setDocuments(result.documents || []);
    } catch (err) {
      setDocumentsError(
        err instanceof Error ? err.message : "Unable to load documents."
      );
    } finally {
      setDocumentsLoading(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    setError("");
    setSuccess("");
    setUploadedDocument(null);

    if (!file) return;

    const fileName = file.name.toLowerCase();

    const isPDF =
      fileName.endsWith(".pdf") &&
      (file.type === "application/pdf" || file.type === "");

    const isDOCX =
      fileName.endsWith(".docx") &&
      (
        file.type ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        file.type === "application/octet-stream" ||
        file.type === ""
      );

    if (!isPDF && !isDOCX) {
      setError("Please select a valid PDF or DOCX file.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile || loading) return;

    setLoading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please login again to upload documents.");
      }

      const response = await fetch(`${API_URL}/api/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Upload failed.");
      }

      const document = result.document as UploadedDocument;

      localStorage.setItem(
        "lexiai_document_id",
        document.document_id
      );

      localStorage.setItem(
        "lexiai_document_name",
        document.original_filename
      );

      setUploadedDocument(document);
      setSuccess("Your document has been uploaded and indexed successfully!");
      setSelectedFile(null);

      // Refresh document list after upload
      await fetchDocuments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to LexiAI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <AuthGuard>
      <div className="p-8">

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My Documents
          </h1>
          <p className="mt-2 text-gray-500">
            Manage and analyze your legal contracts.
          </p>
        </div>

        {/* Upload Section */}
        <div className="mb-10 rounded-xl border-2 border-dashed border-gray-300 p-10 text-center">
          <Upload size={40} className="mx-auto text-blue-600" />

          <h2 className="mt-4 text-xl font-semibold">
            Upload Your Contract
          </h2>

          <p className="mt-2 text-gray-500">
            Upload PDF or DOCX documents to analyze them using AI.
          </p>

          <p className="mt-1 text-sm text-gray-400">
            Maximum file size: 10 MB
          </p>

          <input
            id="document-upload"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            className="hidden"
          />

          <label
            htmlFor="document-upload"
            className="mt-6 inline-flex cursor-pointer items-center rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
          >
            <FileText className="mr-2" size={18} />
            Choose PDF / DOCX
          </label>

          {selectedFile && (
            <div className="mt-5">
              <p className="text-sm font-medium text-gray-700">
                Selected: {selectedFile.name}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>

              <button
                onClick={handleUpload}
                disabled={loading}
                className="mt-4 inline-flex items-center rounded-lg bg-green-600 px-6 py-3 text-white transition hover:bg-green-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" size={18} />
                    Processing contract...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2" size={18} />
                    Upload & Analyze
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Upload Messages */}
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center gap-2 font-semibold text-green-700">
              <CheckCircle size={20} />
              Upload Successful
            </div>

            <p className="mt-2 text-sm text-green-700">
              {success}
            </p>

            {uploadedDocument && (
              <div className="mt-4 space-y-2 text-sm text-gray-700">
                <p>
                  <strong>File:</strong>{" "}
                  {uploadedDocument.original_filename}
                </p>
                <p>
                  <strong>Pages:</strong>{" "}
                  {uploadedDocument.total_pages}
                </p>
                <p>
                  <strong>Text characters:</strong>{" "}
                  {uploadedDocument.total_characters}
                </p>
                <p>
                  <strong>Indexed chunks:</strong>{" "}
                  {uploadedDocument.total_chunks}
                </p>
              </div>
            )}

            <button
              onClick={() => router.push("/chat")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              Start Chatting →
            </button>
          </div>
        )}

        {/* All Documents Section */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                All Uploaded Documents
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {documents.length} documents in your workspace
              </p>
            </div>

            <button
              onClick={fetchDocuments}
              disabled={documentsLoading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw
                size={16}
                className={documentsLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {documentsLoading && (
            <div className="py-10 text-center text-gray-500">
              <Loader2 className="mx-auto mb-3 animate-spin" size={28} />
              Loading documents...
            </div>
          )}

          {!documentsLoading && documentsError && (
            <div className="py-8 text-center text-red-600">
              <AlertCircle className="mx-auto mb-2" size={28} />
              {documentsError}
            </div>
          )}

          {!documentsLoading &&
            !documentsError &&
            documents.length === 0 && (
              <div className="py-10 text-center">
                <FileText
                  size={40}
                  className="mx-auto mb-3 text-gray-300"
                />
                <p className="font-medium text-gray-700">
                  No documents uploaded yet
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Upload your first contract to get started.
                </p>
              </div>
            )}

          {!documentsLoading &&
            !documentsError &&
            documents.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200 text-sm text-gray-500">
                      <th className="px-4 py-3">Document</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Pages</th>
                      <th className="px-4 py-3">Upload Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map((doc) => (
                      <tr
                        key={doc.document_id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <FileText
                              size={22}
                              className="shrink-0 text-blue-600"
                            />
                            <span
                              className="max-w-xs truncate text-sm font-medium text-gray-800"
                              title={doc.original_filename}
                            >
                              {doc.original_filename}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600 uppercase">
                          {doc.file_type}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {doc.total_pages}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {formatDate(doc.created_at)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              doc.status === "Processed"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </div>
      </div>
    </AuthGuard>
  );
}