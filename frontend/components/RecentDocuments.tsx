"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  FileText,
  Loader2,
  AlertCircle,
  SearchX,
} from "lucide-react";

import { getToken, removeToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface Document {
  document_id: string;
  original_filename: string;
  total_pages: number;
  total_chunks: number;
  file_type: string;
  status: string;
  created_at: string | null;
}

interface RecentDocumentsProps {
  searchQuery: string;
}

export default function RecentDocuments({
  searchQuery,
}: RecentDocumentsProps) {
  const router = useRouter();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDocuments = async () => {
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

        if (response.status === 401 || response.status === 403) {
          removeToken();
          localStorage.removeItem("lexiai_user");
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load documents.");
        }

        const result = await response.json();
        setDocuments(result.documents || []);
      } catch (err) {
        console.error("Recent documents error:", err);
        setError("Unable to load recent documents.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [router]);

  const formatDate = (date: string | null) => {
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
  };

  // Filter documents by filename
  const filteredDocuments = documents.filter((doc) =>
    doc.original_filename
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase())
  );

  // Show five recent results normally.
  // When searching, show every matching result.
  const displayedDocuments = searchQuery.trim()
    ? filteredDocuments
    : filteredDocuments.slice(0, 5);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">

      {/* Heading */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {searchQuery.trim() ? "Search Results" : "Recent Documents"}
          </h2>

          <p className="text-sm text-gray-500">
            {searchQuery.trim()
              ? `${filteredDocuments.length} matching documents`
              : "Your recently uploaded contracts"}
          </p>
        </div>

        {!searchQuery.trim() && (
          <button
            onClick={() => router.push("/documents")}
            className="text-blue-600 text-sm font-medium hover:text-blue-800"
          >
            View All →
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-10 text-gray-500">
          <Loader2 className="animate-spin mr-2" size={20} />
          Loading documents...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex items-center gap-2 text-red-600 py-6">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* No documents */}
      {!loading && !error && documents.length === 0 && (
        <div className="text-center py-10">
          <FileText size={40} className="mx-auto text-gray-300 mb-3" />

          <p className="text-gray-700 font-medium">
            No documents uploaded yet
          </p>

          <p className="text-sm text-gray-500 mt-1">
            Upload your first contract to get started.
          </p>

          <button
            onClick={() => router.push("/documents")}
            className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            Upload Document
          </button>
        </div>
      )}

      {/* No search matches */}
      {!loading &&
        !error &&
        documents.length > 0 &&
        searchQuery.trim() &&
        filteredDocuments.length === 0 && (
          <div className="text-center py-10">
            <SearchX size={40} className="mx-auto text-gray-300 mb-3" />

            <p className="text-gray-700 font-medium">
              No matching documents found
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Try searching with a different document name.
            </p>
          </div>
        )}

      {/* Documents */}
      {!loading && !error && displayedDocuments.length > 0 && (
        <div className="space-y-5">
          {displayedDocuments.map((doc) => (
            <div
              key={doc.document_id}
              className="flex items-center justify-between border-b border-gray-100 pb-4 gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="bg-blue-50 text-blue-600 p-3 rounded-lg shrink-0">
                  <FileText size={22} />
                </div>

                <div className="min-w-0">
                  <h3
                    className="text-sm font-medium text-gray-900 truncate"
                    title={doc.original_filename}
                  >
                    {doc.original_filename}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {doc.file_type.toUpperCase()} · {formatDate(doc.created_at)}
                  </p>
                </div>
              </div>

              <span
                className={`text-xs px-3 py-1 rounded-full shrink-0 ${
                  doc.status === "Processed"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {doc.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}