import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export default function StatsCard({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">

      <div className="flex justify-between items-center">

        <p className="text-sm text-gray-500">
          {title}
        </p>

        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
          <Icon size={21} />
        </div>

      </div>

      <h2 className="text-3xl font-bold text-gray-900 mt-4">
        {value}
      </h2>

      <p className="text-sm text-gray-500 mt-2">
        {description}
      </p>

    </div>
  );
}