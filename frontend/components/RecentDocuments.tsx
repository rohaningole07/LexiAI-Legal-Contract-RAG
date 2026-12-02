import { FileText, MoreHorizontal } from "lucide-react";

const documents = [
  {
    name: "Rental Agreement.pdf",
    type: "Rental Agreement",
    date: "01 Dec 2026",
    status: "Processed",
  },
  {
    name: "Employment Contract.pdf",
    type: "Employment",
    date: "29 Nov 2026",
    status: "Processed",
  },
  {
    name: "NDA Agreement.pdf",
    type: "Confidentiality",
    date: "27 Nov 2026",
    status: "Pending",
  },
];

export default function RecentDocuments() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">

      <div className="flex justify-between items-center mb-6">

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Documents
          </h2>

          <p className="text-sm text-gray-500">
            Your recently uploaded contracts
          </p>
        </div>

        <button className="text-blue-600 text-sm font-medium">
          View All
        </button>

      </div>

      <div className="space-y-5">

        {documents.map((doc) => (

          <div
            key={doc.name}
            className="flex items-center justify-between border-b border-gray-100 pb-4"
          >

            <div className="flex items-center gap-4">

              <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                <FileText size={22} />
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  {doc.name}
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  {doc.type} • {doc.date}
                </p>
              </div>

            </div>

            <div className="flex items-center gap-4">

              <span
                className={`text-xs px-3 py-1 rounded-full ${
                  doc.status === "Processed"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {doc.status}
              </span>

              <MoreHorizontal className="text-gray-400" size={20} />

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}