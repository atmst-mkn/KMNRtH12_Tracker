import { type ClassValue, clsx } from "clsx";
import { Expense, Category, CATEGORIES } from "@/types/expense";
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlySpending(expenses: Expense[], date: Date = new Date()): number {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return expenses
    .filter((e) => {
      try {
        return isWithinInterval(parseISO(e.date), { start, end });
      } catch {
        return false;
      }
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getSpendingByCategory(expenses: Expense[]): Record<Category, number> {
  const result = {} as Record<Category, number>;
  CATEGORIES.forEach((c) => (result[c] = 0));
  expenses.forEach((e) => {
    result[e.category] = (result[e.category] || 0) + e.amount;
  });
  return result;
}

export function getTopCategory(expenses: Expense[]): { category: Category; amount: number } | null {
  if (expenses.length === 0) return null;
  const byCategory = getSpendingByCategory(expenses);
  const top = CATEGORIES.reduce((best, cat) =>
    byCategory[cat] > byCategory[best] ? cat : best
  );
  return { category: top, amount: byCategory[top] };
}

export function getMonthlyTrend(
  expenses: Expense[],
  months: number = 6
): { month: string; amount: number }[] {
  const result: { month: string; amount: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = startOfMonth(d);
    const end = endOfMonth(d);
    const amount = expenses
      .filter((e) => {
        try {
          return isWithinInterval(parseISO(e.date), { start, end });
        } catch {
          return false;
        }
      })
      .reduce((sum, e) => sum + e.amount, 0);
    result.push({ month: format(d, "MMM yyyy"), amount });
  }
  return result;
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Amount", "Category", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.amount.toFixed(2),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expenses-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
