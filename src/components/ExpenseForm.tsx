"use client";

import { useState, useEffect } from "react";
import { Expense, Category, CATEGORIES } from "@/types/expense";
import { format } from "date-fns";
import { X, Plus, Save } from "lucide-react";

interface ExpenseFormProps {
  onAdd: (data: Omit<Expense, "id" | "createdAt">) => void;
  onUpdate?: (id: string, data: Omit<Expense, "id" | "createdAt">) => void;
  editingExpense?: Expense | null;
  onCancelEdit?: () => void;
}

interface FormValues {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

interface FormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

const EMPTY_FORM: FormValues = {
  date: format(new Date(), "yyyy-MM-dd"),
  amount: "",
  category: "Food",
  description: "",
};

export default function ExpenseForm({
  onAdd,
  onUpdate,
  editingExpense,
  onCancelEdit,
}: ExpenseFormProps) {
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setForm({
        date: editingExpense.date,
        amount: editingExpense.amount.toFixed(2),
        category: editingExpense.category,
        description: editingExpense.description,
      });
      setErrors({});
      setSubmitted(false);
    } else {
      setForm(EMPTY_FORM);
      setErrors({});
    }
  }, [editingExpense]);

  function validate(values: FormValues): FormErrors {
    const errs: FormErrors = {};
    if (!values.date) errs.date = "Date is required";
    const amt = parseFloat(values.amount);
    if (!values.amount) {
      errs.amount = "Amount is required";
    } else if (isNaN(amt) || amt <= 0) {
      errs.amount = "Amount must be a positive number";
    } else if (amt > 1_000_000) {
      errs.amount = "Amount is too large";
    }
    if (!values.description.trim()) {
      errs.description = "Description is required";
    } else if (values.description.trim().length > 200) {
      errs.description = "Description too long (max 200 chars)";
    }
    return errs;
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (submitted) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const data: Omit<Expense, "id" | "createdAt"> = {
      date: form.date,
      amount: parseFloat(parseFloat(form.amount).toFixed(2)),
      category: form.category as Category,
      description: form.description.trim(),
    };

    if (editingExpense && onUpdate) {
      onUpdate(editingExpense.id, data);
    } else {
      onAdd(data);
    }

    setForm({ ...EMPTY_FORM, date: form.date });
    setErrors({});
    setSubmitted(false);
  }

  const isEditing = !!editingExpense;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          {isEditing ? "Edit Expense" : "Add Expense"}
        </h2>
        {isEditing && onCancelEdit && (
          <button
            onClick={onCancelEdit}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            max={format(new Date(), "yyyy-MM-dd")}
            className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
              errors.date ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
            }`}
          />
          {errors.date && (
            <p className="mt-1 text-xs text-red-500">{errors.date}</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount (USD)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              $
            </span>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0.01"
              className={`w-full pl-7 pr-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                errors.amount ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
              }`}
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-xs text-red-500">{errors.amount}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What did you spend on?"
            rows={2}
            className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none ${
              errors.description
                ? "border-red-400 bg-red-50"
                : "border-gray-200 bg-gray-50"
            }`}
          />
          <div className="flex justify-between mt-1">
            {errors.description ? (
              <p className="text-xs text-red-500">{errors.description}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400">
              {form.description.length}/200
            </span>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isEditing ? (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Add Expense
            </>
          )}
        </button>
      </form>
    </div>
  );
}
