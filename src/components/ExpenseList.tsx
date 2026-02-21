"use client";

import { useState } from "react";
import { Expense, CATEGORY_BG } from "@/types/expense";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Pencil, Trash2, ChevronDown, ChevronUp, FileText } from "lucide-react";

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  editingId?: string | null;
}

type SortKey = "date" | "amount" | "category";
type SortDir = "asc" | "desc";

export default function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  editingId,
}: ExpenseListProps) {
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...expenses].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "date") cmp = a.date.localeCompare(b.date);
    else if (sortKey === "amount") cmp = a.amount - b.amount;
    else if (sortKey === "category") cmp = a.category.localeCompare(b.category);
    return sortDir === "asc" ? cmp : -cmp;
  });

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col)
      return <ChevronDown className="w-3.5 h-3.5 text-gray-300 ml-0.5" />;
    return sortDir === "asc" ? (
      <ChevronUp className="w-3.5 h-3.5 text-blue-500 ml-0.5" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-blue-500 ml-0.5" />
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
        <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
        <p className="text-gray-400 font-medium">No expenses found</p>
        <p className="text-gray-300 text-sm mt-1">
          Add your first expense using the form on the left
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 font-medium text-gray-500">
                <button
                  onClick={() => toggleSort("date")}
                  className="flex items-center hover:text-gray-700 transition-colors"
                >
                  Date <SortIcon col="date" />
                </button>
              </th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Description</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">
                <button
                  onClick={() => toggleSort("category")}
                  className="flex items-center hover:text-gray-700 transition-colors"
                >
                  Category <SortIcon col="category" />
                </button>
              </th>
              <th className="text-right px-5 py-3 font-medium text-gray-500">
                <button
                  onClick={() => toggleSort("amount")}
                  className="flex items-center ml-auto hover:text-gray-700 transition-colors"
                >
                  Amount <SortIcon col="amount" />
                </button>
              </th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.map((expense) => (
              <tr
                key={expense.id}
                className={`group hover:bg-gray-50 transition-colors ${
                  editingId === expense.id ? "bg-blue-50" : ""
                }`}
              >
                <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap">
                  {formatDate(expense.date)}
                </td>
                <td className="px-5 py-3.5 text-gray-800 max-w-[250px]">
                  <span className="line-clamp-1">{expense.description}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right font-semibold text-gray-900 whitespace-nowrap">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(expense)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {deleteConfirm === expense.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            onDelete(expense.id);
                            setDeleteConfirm(null);
                          }}
                          className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-2 py-1 text-xs text-gray-500 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(expense.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {sorted.map((expense) => (
          <div
            key={expense.id}
            className={`p-4 ${editingId === expense.id ? "bg-blue-50" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-gray-900 text-sm truncate">
                  {expense.description}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-gray-900">
                  {formatCurrency(expense.amount)}
                </span>
                <button
                  onClick={() => onEdit(expense)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {deleteConfirm === expense.id ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        onDelete(expense.id);
                        setDeleteConfirm(null);
                      }}
                      className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="px-2 py-1 text-xs text-gray-500 border rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirm(expense.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
