"use client";

import { useState, ChangeEvent } from "react";
import { FileText, Upload, CheckCircle, Loader2, AlertCircle } from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/upload";

interface UploadedDocument {
  document_id: string;
  original_filename: string;
  total_pages: number;
  total_characters: number;
  total_chunks: number;
}

export default function Documents() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [uploadedDocument, setUploadedDocument] =
    useState<UploadedDocument | null>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    setError("");
    setSuccess("");
    setUploadedDocument(null);

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      setSelectedFile(null);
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
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Upload failed.");
      }

      const document = result.document as UploadedDocument;

      // Save the selected document in browser storage.
      localStorage.setItem("lexiai_document_id", document.document_id);
      localStorage.setItem(
        "lexiai_document_name",
        document.original_filename
      );

      setUploadedDocument(document);
      setSuccess("Your contract has been uploaded and indexed successfully!");
      setSelectedFile(null);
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

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900">
        My Documents
      </h1>

      <p className="mt-2 text-gray-500">
        Manage and analyze your legal contracts.
      </p>

      <div className="mt-10 rounded-xl border-2 border-dashed border-gray-300 p-16 text-center">
        <Upload size={40} className="mx-auto text-blue-600" />

        <h2 className="mt-4 text-xl font-semibold">
          Upload Your Contract
        </h2>

        <p className="mt-2 text-gray-500">
          Upload PDF documents to analyze them using AI.
        </p>

        <input
          id="pdf-upload"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <label
          htmlFor="pdf-upload"
          className="mt-6 inline-flex cursor-pointer items-center rounded-lg bg-blue-600 px-6 py-3 text-white transition hover:bg-blue-700"
        >
          <FileText className="mr-2" size={18} />
          Choose PDF
        </label>

        {selectedFile && (
          <div className="mt-5">
            <p className="text-sm font-medium text-gray-700">
              Selected: {selectedFile.name}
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

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-green-700">
            <CheckCircle size={20} />
            Upload Successful
          </div>

          <p className="mt-2 text-sm text-green-700">{success}</p>

          {uploadedDocument && (
            <div className="mt-4 space-y-2 text-sm text-gray-700">
              <p><strong>File:</strong> {uploadedDocument.original_filename}</p>
              <p><strong>Pages:</strong> {uploadedDocument.total_pages}</p>
              <p><strong>Text characters:</strong> {uploadedDocument.total_characters}</p>
              <p><strong>Indexed chunks:</strong> {uploadedDocument.total_chunks}</p>
              <p className="break-all">
                <strong>Document ID:</strong> {uploadedDocument.document_id}
              </p>
            </div>
          )}

          <a
            href="/chat"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
          >
            Start Chatting →
          </a>
        </div>
      )}
    </div>
  );
}