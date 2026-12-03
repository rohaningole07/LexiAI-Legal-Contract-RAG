"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatsCard from "@/components/StatsCard";
import RecentDocuments from "@/components/RecentDocuments";

import {
  FileText,
  MessageSquare,
  ShieldCheck,
  Clock,
  Upload,
  ArrowRight,
  Sparkles,
  Zap,
} from "lucide-react";

import { getToken, removeToken } from "@/lib/auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface DashboardStatistics {
  total_documents: number;
  processed_documents: number;
  pending_documents: number;
}

export default function Home() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");

  const [statistics, setStatistics] = useState<DashboardStatistics>({
    total_documents: 0,
    processed_documents: 0,
    pending_documents: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStatistics = async () => {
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
          throw new Error("Unable to load dashboard statistics.");
        }

        const result = await response.json();

        setStatistics({
          total_documents: result.statistics.total_documents,
          processed_documents: result.statistics.processed_documents,
          pending_documents: result.statistics.pending_documents,
        });
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStatistics();
  }, [router]);

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-[#f8fafc]">

        {/* SIDEBAR */}
        <Sidebar />

        <div className="flex-1 min-w-0">

          {/* HEADER */}
          <Header
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          <main className="relative p-5 sm:p-7 lg:p-8 overflow-hidden">

            {/* BACKGROUND DECORATION */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100/40 blur-[100px] rounded-full pointer-events-none" />

            <div className="relative z-10">

              {/* WELCOME SECTION */}
              <section className="mb-9 animate-slide-up">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-full text-xs font-semibold">
                        <Sparkles size={13} />
                        AI Legal Workspace
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                      Welcome to{" "}
                      <span className="gradient-text">
                        LexiAI
                      </span>
                    </h1>

                    <p className="text-slate-500 mt-2 text-sm sm:text-base">
                      Understand your contracts smarter with AI.
                      Your legal workspace is ready.
                    </p>
                  </div>

                  <div className="hidden lg:flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <Zap size={19} className="text-emerald-600" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        AI Workspace
                      </p>
                      <p className="text-[11px] text-emerald-600">
                        Ready to analyze
                      </p>
                    </div>
                  </div>

                </div>
              </section>

              {/* STATISTICS */}
              <section className="mb-9 animate-slide-up">

                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Workspace Overview
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Your document activity at a glance.
                    </p>
                  </div>

                  <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                    Live Statistics
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                  <div className="animate-slide-up [animation-delay:50ms]">
                    <StatsCard
                      title="Total Documents"
                      value={
                        loading
                          ? "..."
                          : String(statistics.total_documents)
                      }
                      description="Documents in your workspace"
                      icon={FileText}
                    />
                  </div>

                  <div className="animate-slide-up [animation-delay:100ms]">
                    <StatsCard
                      title="AI Conversations"
                      value="—"
                      description="Conversation tracking not connected yet"
                      icon={MessageSquare}
                    />
                  </div>

                  <div className="animate-slide-up [animation-delay:150ms]">
                    <StatsCard
                      title="Documents Processed"
                      value={
                        loading
                          ? "..."
                          : String(statistics.processed_documents)
                      }
                      description="Successfully processed"
                      icon={ShieldCheck}
                    />
                  </div>

                  <div className="animate-slide-up [animation-delay:200ms]">
                    <StatsCard
                      title="Pending Documents"
                      value={
                        loading
                          ? "..."
                          : String(statistics.pending_documents)
                      }
                      description="Awaiting processing"
                      icon={Clock}
                    />
                  </div>

                </div>
              </section>

              {/* UPLOAD BANNER */}
              <section className="relative overflow-hidden rounded-2xl mb-9 shadow-xl shadow-blue-900/10 animate-slide-up">

                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#1d4ed8] via-[#3730a3] to-[#4f46e5]" />

                {/* Decorative Shapes */}
                <div className="absolute -right-16 -top-32 w-80 h-80 rounded-full border border-white/10" />
                <div className="absolute -right-4 -bottom-48 w-96 h-96 rounded-full border border-white/10" />
                <div className="absolute right-40 top-0 w-40 h-40 bg-blue-400/20 blur-3xl rounded-full" />

                <div className="relative z-10 p-6 sm:p-9 lg:p-10">

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">

                    <div className="max-w-xl">

                      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-xs text-blue-100 mb-5">
                        <Sparkles size={13} />
                        Intelligent Contract Analysis
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                        Analyze Your Legal Contracts
                        <br />
                        <span className="text-blue-200">
                          With the Power of AI.
                        </span>
                      </h2>

                      <p className="text-blue-100 text-sm sm:text-base mt-4 leading-relaxed">
                        Upload your PDF or DOCX documents and let LexiAI
                        help you understand clauses, identify risks,
                        and generate intelligent summaries.
                      </p>

                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col gap-3 lg:min-w-[210px]">

                      <button
                        onClick={() => router.push("/documents")}
                        className="group flex items-center justify-center gap-3 bg-white text-blue-700 px-6 py-4 rounded-xl font-semibold text-sm shadow-lg hover:shadow-2xl hover:-translate-y-1 hover:bg-blue-50 active:scale-[0.98] transition-all duration-300"
                      >
                        <Upload size={19} />

                        Upload Document

                        <ArrowRight
                          size={18}
                          className="group-hover:translate-x-1 transition-transform duration-300"
                        />
                      </button>

                      <p className="text-center text-xs text-blue-200">
                        Supports PDF and DOCX files
                      </p>

                    </div>

                  </div>
                </div>
              </section>

              {/* RECENT DOCUMENTS */}
              <section className="animate-slide-up">
                <RecentDocuments searchQuery={searchQuery} />
              </section>

              {/* FOOTER */}
              <footer className="mt-10 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                <p className="text-xs text-slate-400">
                  © 2026 LexiAI. AI-powered Legal Intelligence.
                </p>

                <p className="text-xs text-slate-400">
                  Built for smarter contract management.
                </p>
              </footer>

            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}