"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense, ExpenseFilters, Category } from "@/types/expense";
import { generateId } from "@/lib/utils";
import { parseISO, isWithinInterval } from "date-fns";

const STORAGE_KEY = "expense-tracker-expenses";

const DEFAULT_FILTERS: ExpenseFilters = {
  search: "",
  category: "All",
  dateFrom: "",
  dateTo: "",
};

function loadFromStorage(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // ignore
  }
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadFromStorage());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveToStorage(expenses);
    }
  }, [expenses, isLoaded]);

  const addExpense = useCallback(
    (data: Omit<Expense, "id" | "createdAt">) => {
      const newExpense: Expense = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [newExpense, ...prev]);
      return newExpense;
    },
    []
  );

  const updateExpense = useCallback((id: string, data: Omit<Expense, "id" | "createdAt">) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...data } : e))
    );
    setEditingExpense(null);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setEditingExpense((prev) => (prev?.id === id ? null : prev));
  }, []);

  const filteredExpenses = expenses.filter((e) => {
    // Search
    if (
      filters.search &&
      !e.description.toLowerCase().includes(filters.search.toLowerCase()) &&
      !e.category.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }
    // Category
    if (filters.category !== "All" && e.category !== filters.category) {
      return false;
    }
    // Date range
    if (filters.dateFrom || filters.dateTo) {
      try {
        const expDate = parseISO(e.date);
        const from = filters.dateFrom ? parseISO(filters.dateFrom) : new Date(0);
        const to = filters.dateTo ? parseISO(filters.dateTo) : new Date(9999, 11, 31);
        if (!isWithinInterval(expDate, { start: from, end: to })) return false;
      } catch {
        return false;
      }
    }
    return true;
  });

  const clearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const startEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingExpense(null);
  }, []);

  return {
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
  };
}
