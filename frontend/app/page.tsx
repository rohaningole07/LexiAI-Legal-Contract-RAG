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
} from "lucide-react";

export default function Home() {
  return (

    <div className="flex min-h-screen bg-gray-50">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1">

        <Header />

        <main className="p-8">

          {/* Welcome */}
          <div className="mb-8">

            <h1 className="text-2xl font-bold text-gray-900">
              Welcome to LexiAI 👋
            </h1>

            <p className="text-gray-500 mt-2">
              Understand your contracts smarter with AI.
            </p>

          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

            <StatsCard
              title="Total Documents"
              value="12"
              description="Documents in your workspace"
              icon={FileText}
            />

            <StatsCard
              title="AI Conversations"
              value="28"
              description="Questions answered"
              icon={MessageSquare}
            />

            <StatsCard
              title="Documents Processed"
              value="10"
              description="Successfully processed"
              icon={ShieldCheck}
            />

            <StatsCard
              title="Pending Documents"
              value="2"
              description="Awaiting processing"
              icon={Clock}
            />

          </div>

          {/* Upload Section */}
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-xl p-8 text-white mb-8">

            <div className="flex flex-col md:flex-row justify-between items-center gap-5">

              <div>
                <h2 className="text-2xl font-bold">
                  Analyze Your Legal Contracts
                </h2>

                <p className="text-blue-100 mt-2">
                  Upload your PDF and let AI help you understand every clause.
                </p>
              </div>

              <button className="bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-50 transition">
                <Upload size={19} />
                Upload Document
                <ArrowRight size={18} />
              </button>

            </div>

          </div>

          {/* Recent Documents */}
          <RecentDocuments />

        </main>

      </div>

    </div>

  );
}