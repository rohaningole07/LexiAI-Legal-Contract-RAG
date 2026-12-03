"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Scale,
  FileText,
  ArrowLeftRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  GitCompareArrows,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import AuthGuard from "@/components/AuthGuard";
import { getToken, removeToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface DocumentItem {
  document_id: string;
  original_filename: string;
  total_pages: number;
  total_chunks: number;
  file_type: string;
  created_at: string;
}

interface ComparisonResult {
  contract_a: {
    id: string;
    name: string;
  };
  contract_b: {
    id: string;
    name: string;
  };
  comparison: string;
}

export default function ComparePage() {
  const router = useRouter();

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [contractA, setContractA] = useState("");
  const [contractB, setContractB] = useState("");

  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [comparing, setComparing] = useState(false);

  const [comparison, setComparison] =
    useState<ComparisonResult | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const token = getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/documents`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.status === 401 || response.status === 403) {
        removeToken();
        router.replace("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.detail || "Unable to load your documents."
        );
      }

      setDocuments(result.documents || []);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoadingDocuments(false);
    }
  };

  const handleCompare = async () => {
    setError("");
    setComparison(null);

    if (!contractA || !contractB) {
      setError("Please select both contracts.");
      return;
    }

    if (contractA === contractB) {
      setError("Please select two different contracts.");
      return;
    }

    try {
      setComparing(true);

      const token = getToken();

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/compare`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          contract_a_id: contractA,
          contract_b_id: contractB,
        }),
      });

      const result = await response.json();

      if (response.status === 401 || response.status === 403) {
        removeToken();
        router.replace("/login");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.detail || "Contract comparison failed."
        );
      }

      setComparison(result.data);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setComparing(false);
    }
  };

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />

        <main className="flex-1 p-6 md:p-10 overflow-x-hidden">

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
                <Scale size={27} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Contract Comparison
                </h1>

                <p className="text-gray-500 text-sm">
                  Compare two legal contracts using AI.
                </p>
              </div>
            </div>
          </div>

          {/* Selection Card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">

            <div className="flex items-center gap-2 mb-6">
              <GitCompareArrows
                className="text-blue-600"
                size={21}
              />

              <h2 className="text-lg font-semibold text-gray-900">
                Select Contracts
              </h2>
            </div>

            {loadingDocuments ? (
              <div className="flex items-center gap-3 text-gray-500 py-8">
                <Loader2 className="animate-spin" />
                Loading your documents...
              </div>
            ) : documents.length < 2 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5 text-yellow-800">
                <AlertCircle className="inline mr-2" size={19} />
                You need at least two uploaded contracts to compare.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* Contract A */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Contract A
                    </label>

                    <div className="relative">
                      <FileText
                        className="absolute left-3 top-3.5 text-gray-400"
                        size={19}
                      />

                      <select
                        value={contractA}
                        onChange={(e) => {
                          setContractA(e.target.value);
                          setComparison(null);
                          setError("");
                        }}
                        className="w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="">
                          Select first contract
                        </option>

                        {documents.map((doc) => (
                          <option
                            key={doc.document_id}
                            value={doc.document_id}
                          >
                            {doc.original_filename} (
                            {doc.file_type.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Contract B */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Contract B
                    </label>

                    <div className="relative">
                      <FileText
                        className="absolute left-3 top-3.5 text-gray-400"
                        size={19}
                      />

                      <select
                        value={contractB}
                        onChange={(e) => {
                          setContractB(e.target.value);
                          setComparison(null);
                          setError("");
                        }}
                        className="w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="">
                          Select second contract
                        </option>

                        {documents.map((doc) => (
                          <option
                            key={doc.document_id}
                            value={doc.document_id}
                          >
                            {doc.original_filename} (
                            {doc.file_type.toUpperCase()})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                </div>

                {/* Selected Contract Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">

                  {[contractA, contractB].map((id, index) => {
                    const doc = documents.find(
                      (item) => item.document_id === id
                    );

                    return (
                      <div
                        key={index}
                        className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                      >
                        <p className="text-xs text-gray-500 mb-1">
                          {index === 0 ? "First Contract" : "Second Contract"}
                        </p>

                        <p className="font-medium text-gray-800 text-sm break-all">
                          {doc?.original_filename || "No contract selected"}
                        </p>

                        {doc && (
                          <p className="text-xs text-gray-500 mt-2">
                            {doc.file_type.toUpperCase()} ·{" "}
                            {doc.total_pages > 0
                              ? `${doc.total_pages} pages`
                              : "DOCX document"}{" "}
                            · {doc.total_chunks} chunks
                          </p>
                        )}
                      </div>
                    );
                  })}

                </div>

                {/* Compare Button */}
                <button
                  onClick={handleCompare}
                  disabled={comparing || !contractA || !contractB}
                  className="mt-7 w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-8 py-3 rounded-xl transition"
                >
                  {comparing ? (
                    <>
                      <Loader2
                        size={19}
                        className="animate-spin"
                      />
                      Comparing Contracts...
                    </>
                  ) : (
                    <>
                      <ArrowLeftRight size={19} />
                      Compare Contracts
                    </>
                  )}
                </button>
              </>
            )}

            {/* Error */}
            {error && (
              <div className="mt-5 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex gap-2">
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />
                <p className="text-sm">{error}</p>
              </div>
            )}

          </div>

          {/* Comparison Result */}
          {comparison && (
            <div className="mt-8 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

              <div className="bg-green-50 border-b border-green-100 p-5 flex items-center gap-3">
                <CheckCircle
                  className="text-green-600"
                  size={24}
                />

                <div>
                  <h2 className="font-bold text-green-800">
                    Comparison Completed
                  </h2>

                  <p className="text-sm text-green-700">
                    AI analysis of both contracts is ready.
                  </p>
                </div>
              </div>

              {/* Contract Names */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 border-b border-gray-100">

                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-xs text-blue-600 font-semibold mb-2">
                    CONTRACT A
                  </p>

                  <p className="text-sm font-medium text-gray-800 break-all">
                    {comparison.contract_a.name}
                  </p>
                </div>

                <div className="bg-purple-50 rounded-xl p-4">
                  <p className="text-xs text-purple-600 font-semibold mb-2">
                    CONTRACT B
                  </p>

                  <p className="text-sm font-medium text-gray-800 break-all">
                    {comparison.contract_b.name}
                  </p>
                </div>

              </div>

              {/* AI Report */}
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  AI Comparison Report
                </h3>

                <div className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                  {comparison.comparison}
                </div>
              </div>

            </div>
          )}

          {/* Disclaimer */}
          <div className="mt-8 text-xs text-gray-500 bg-gray-100 rounded-xl p-4">
            <strong>Disclaimer:</strong> AI-generated contract comparisons
            are for informational purposes only and do not constitute
            professional legal advice. Always consult a qualified legal
            professional before making contractual decisions.
          </div>

        </main>
      </div>
    </AuthGuard>
  );
}