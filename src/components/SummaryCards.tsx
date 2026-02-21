"use client";

import { Expense } from "@/types/expense";
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getTopCategory,
} from "@/lib/utils";
import { TrendingUp, Calendar, Tag, Receipt } from "lucide-react";

interface SummaryCardsProps {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: SummaryCardsProps) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const top = getTopCategory(expenses);
  const count = expenses.length;

  const cards = [
    {
      title: "Total Spending",
      value: formatCurrency(total),
      subtitle: `Across ${count} expense${count !== 1 ? "s" : ""}`,
      icon: Receipt,
      color: "bg-blue-500",
      light: "bg-blue-50 text-blue-600",
    },
    {
      title: "This Month",
      value: formatCurrency(monthly),
      subtitle: new Date().toLocaleString("default", { month: "long", year: "numeric" }),
      icon: Calendar,
      color: "bg-emerald-500",
      light: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Top Category",
      value: top ? top.category : "—",
      subtitle: top ? formatCurrency(top.amount) + " total" : "No expenses yet",
      icon: Tag,
      color: "bg-violet-500",
      light: "bg-violet-50 text-violet-600",
    },
    {
      title: "Daily Average",
      value:
        count > 0
          ? formatCurrency(
              total /
                Math.max(
                  1,
                  Math.ceil(
                    (Date.now() -
                      new Date(
                        expenses.reduce((min, e) => (e.date < min ? e.date : min), expenses[0]?.date ?? "")
                      ).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )
                )
            )
          : formatCurrency(0),
      subtitle: "Based on all time",
      icon: TrendingUp,
      color: "bg-amber-500",
      light: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4"
          >
            <div className={`p-3 rounded-xl ${card.light} shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-500 font-medium">{card.title}</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5 truncate">{card.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{card.subtitle}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
