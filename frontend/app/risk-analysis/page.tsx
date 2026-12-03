"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldAlert,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Info,
} from "lucide-react";

import AuthGuard from "@/components/AuthGuard";
import { getToken, removeToken } from "@/lib/auth";

const API_URL = "http://127.0.0.1:8000/api/risk-analysis";

interface Risk {
  title: string;
  severity: "High" | "Medium" | "Low";
  clause_reference: string;
  explanation: string;
  recommendation: string;
}

interface MissingClause {
  title: string;
  explanation: string;
  recommendation: string;
}

interface RiskAnalysis {
  overall_risk: string;
  risk_summary: string;
  risks: Risk[];
  missing_clauses: MissingClause[];
}

function getSeverityStyle(severity: string) {
  switch (severity?.toLowerCase()) {
    case "high":
      return "bg-red-100 text-red-700 border-red-200";

    case "medium":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";

    case "low":
      return "bg-green-100 text-green-700 border-green-200";

    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getOverallRiskStyle(risk: string) {
  switch (risk?.toLowerCase()) {
    case "high":
      return {
        icon: <AlertTriangle size={28} />,
        color: "text-red-600",
        background: "bg-red-50 border-red-200",
      };

    case "medium":
      return {
        icon: <AlertCircle size={28} />,
        color: "text-yellow-600",
        background: "bg-yellow-50 border-yellow-200",
      };

    case "low":
      return {
        icon: <ShieldCheck size={28} />,
        color: "text-green-600",
        background: "bg-green-50 border-green-200",
      };

    default:
      return {
        icon: <Info size={28} />,
        color: "text-gray-600",
        background: "bg-gray-50 border-gray-200",
      };
  }
}

export default function RiskAnalysisPage() {
  const router = useRouter();

  const [documentId, setDocumentId] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDocumentId(localStorage.getItem("lexiai_document_id") || "");
    setDocumentName(localStorage.getItem("lexiai_document_name") || "");
  }, []);

  async function analyzeRisks() {
    if (!documentId) {
      setError("Please upload a contract before analyzing risks.");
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
    setAnalysis(null);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          document_id: documentId,
        }),
      });

      if (response.status === 401 || response.status === 403) {
        removeToken();
        localStorage.removeItem("lexiai_user");
        router.replace("/login");
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Risk analysis failed."
        );
      }

      if (!result.success || !result.data?.analysis) {
  throw new Error("Invalid risk analysis response.");
}

setAnalysis(result.data.analysis);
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

  const overallStyle = analysis
    ? getOverallRiskStyle(analysis.overall_risk)
    : null;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 p-8">

        {/* Page Heading */}
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3">
              <ShieldAlert className="text-purple-600" size={28} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Contract Risk Analysis
              </h1>

              <p className="mt-1 text-gray-500">
                Identify potential risks and missing protections
                in your legal contracts.
              </p>
            </div>
          </div>
        </div>

        {/* Selected Contract */}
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
            onClick={analyzeRisks}
            disabled={loading || !documentId}
            className="mt-6 flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-3 text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analyzing Contract...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Analyze Contract Risks
              </>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-600">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Analysis Results */}
        {analysis && overallStyle && (
          <div className="mt-8 space-y-6">

            {/* Overall Risk */}
            <div
              className={`rounded-xl border p-6 ${overallStyle.background}`}
            >
              <div className="flex items-center gap-4">
                <div className={overallStyle.color}>
                  {overallStyle.icon}
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Overall Contract Risk
                  </p>

                  <h2
                    className={`mt-1 text-2xl font-bold ${overallStyle.color}`}
                  >
                    {analysis.overall_risk}
                  </h2>
                </div>
              </div>

              <p className="mt-4 leading-7 text-gray-700">
                {analysis.risk_summary}
              </p>
            </div>

            {/* Identified Risks */}
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <AlertTriangle className="text-orange-500" size={23} />

                <h2 className="text-xl font-bold text-gray-900">
                  Identified Risks
                </h2>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
                  {analysis.risks.length}
                </span>
              </div>

              {analysis.risks.length === 0 ? (
                <p className="text-gray-500">
                  No specific risks were identified.
                </p>
              ) : (
                <div className="space-y-5">
                  {analysis.risks.map((risk, index) => (
                    <div
                      key={index}
                      className="rounded-lg border p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="font-semibold text-gray-900">
                          {index + 1}. {risk.title}
                        </h3>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getSeverityStyle(
                            risk.severity
                          )}`}
                        >
                          {risk.severity} Risk
                        </span>
                      </div>

                      {risk.clause_reference && (
                        <p className="mt-3 text-sm font-medium text-blue-600">
                          Reference: {risk.clause_reference}
                        </p>
                      )}

                      <div className="mt-4">
                        <p className="text-sm font-semibold text-gray-700">
                          Explanation
                        </p>

                        <p className="mt-1 text-sm leading-6 text-gray-600">
                          {risk.explanation}
                        </p>
                      </div>

                      <div className="mt-4 rounded-lg bg-green-50 p-4">
                        <p className="text-sm font-semibold text-green-800">
                          Recommendation
                        </p>

                        <p className="mt-1 text-sm leading-6 text-green-700">
                          {risk.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Missing Clauses */}
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-2">
                <FileText className="text-orange-500" size={23} />

                <h2 className="text-xl font-bold text-gray-900">
                  Missing Clauses & Protections
                </h2>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
                  {analysis.missing_clauses.length}
                </span>
              </div>

              {analysis.missing_clauses.length === 0 ? (
                <p className="text-gray-500">
                  No missing clauses were identified by the analysis.
                </p>
              ) : (
                <div className="space-y-5">
                  {analysis.missing_clauses.map((clause, index) => (
                    <div
                      key={index}
                      className="rounded-lg border p-5"
                    >
                      <h3 className="font-semibold text-gray-900">
                        {index + 1}. {clause.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-gray-600">
                        {clause.explanation}
                      </p>

                      <div className="mt-4 rounded-lg bg-blue-50 p-4">
                        <p className="text-sm font-semibold text-blue-800">
                          Recommendation
                        </p>

                        <p className="mt-1 text-sm leading-6 text-blue-700">
                          {clause.recommendation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <Info className="mt-0.5 shrink-0 text-yellow-600" size={20} />

              <p className="text-sm leading-6 text-yellow-800">
                AI-generated risk analysis is intended to assist
                contract review. It does not replace professional
                legal advice. Verify all findings against the
                original contract.
              </p>
            </div>

          </div>
        )}
      </div>
    </AuthGuard>
  );
}