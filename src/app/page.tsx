"use client";

import { useExpenses } from "@/hooks/useExpenses";
import Navbar from "@/components/Navbar";
import SummaryCards from "@/components/SummaryCards";
import ExpenseForm from "@/components/ExpenseForm";
import FilterBar from "@/components/FilterBar";
import ExpenseList from "@/components/ExpenseList";
import SpendingChart from "@/components/SpendingChart";
import { formatCurrency, getTotalSpending } from "@/lib/utils";

export default function Home() {
  const {
    expenses,
    filteredExpenses,
    filters,
    setFilters,
    clearFilters,
    addExpense,
    updateExpense,
    deleteExpense,
    editingExpense,
    startEdit,
    cancelEdit,
    isLoaded,
  } = useExpenses();

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Loading your expenses…</p>
        </div>
      </div>
    );
  }

  const filteredTotal = getTotalSpending(filteredExpenses);
  const hasActiveFilters =
    filters.search || filters.category !== "All" || filters.dateFrom || filters.dateTo;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar expenses={expenses} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Summary */}
        <section>
          <SummaryCards expenses={expenses} />
        </section>

        {/* Charts */}
        <section>
          <SpendingChart expenses={expenses} />
        </section>

        {/* Main content */}
        <section className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
          {/* Left: Form */}
          <div className="lg:sticky lg:top-20">
            <ExpenseForm
              onAdd={addExpense}
              onUpdate={updateExpense}
              editingExpense={editingExpense}
              onCancelEdit={cancelEdit}
            />
          </div>

          {/* Right: Filters + List */}
          <div className="space-y-4 min-w-0">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onClear={clearFilters}
              totalCount={expenses.length}
              filteredCount={filteredExpenses.length}
            />

            {/* List header */}
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-gray-700">
                {hasActiveFilters ? "Filtered Expenses" : "All Expenses"}
                <span className="ml-2 text-gray-400 font-normal">
                  ({filteredExpenses.length})
                </span>
              </h2>
              {hasActiveFilters && filteredExpenses.length > 0 && (
                <p className="text-sm text-gray-500">
                  Total:{" "}
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(filteredTotal)}
                  </span>
                </p>
              )}
            </div>

            <ExpenseList
              expenses={filteredExpenses}
              onEdit={startEdit}
              onDelete={deleteExpense}
              editingId={editingExpense?.id}
            />
          </div>
        </section>
      </main>

      <footer className="mt-12 pb-8 text-center text-xs text-gray-300">
        ExpenseTracker &mdash; Data saved locally in your browser
      </footer>
    </div>
  );
}
