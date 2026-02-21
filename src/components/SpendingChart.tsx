"use client";

import { Expense, CATEGORY_COLORS, Category, CATEGORIES } from "@/types/expense";
import { getMonthlyTrend, getSpendingByCategory, formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useState } from "react";

interface SpendingChartProps {
  expenses: Expense[];
}

type ChartView = "trend" | "breakdown";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-2.5 text-sm">
        <p className="font-medium text-gray-700">{label}</p>
        <p className="text-blue-600 font-semibold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

function CustomPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-2.5 text-sm">
        <p className="font-medium text-gray-700">{payload[0].name}</p>
        <p className="font-semibold" style={{ color: CATEGORY_COLORS[payload[0].name as Category] }}>
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
}

export default function SpendingChart({ expenses }: SpendingChartProps) {
  const [view, setView] = useState<ChartView>("trend");
  const trend = getMonthlyTrend(expenses, 6);
  const byCategory = getSpendingByCategory(expenses);
  const pieData = CATEGORIES.filter((c) => byCategory[c] > 0).map((c) => ({
    name: c,
    value: byCategory[c],
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-gray-900">Analytics</h2>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          <button
            onClick={() => setView("trend")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              view === "trend"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Monthly Trend
          </button>
          <button
            onClick={() => setView("breakdown")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              view === "breakdown"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            By Category
          </button>
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-300 text-sm">
          No data to display
        </div>
      ) : view === "trend" ? (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f3f4f6" }} />
              <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : pieData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-300 text-sm">
          No category data
        </div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={CATEGORY_COLORS[entry.name as Category]}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(value: string) => (
                  <span style={{ fontSize: 11, color: "#6b7280" }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
