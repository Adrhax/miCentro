"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { getTodayISO } from "@/lib/format";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PRIORITIES,
  PAYMENT_METHODS,
  PRIORITY_META,
  type ExpenseCategory,
  type ExpensePriority,
  type ExpenseRecord,
  type PaymentMethod,
} from "@/types/finanzas";

interface ExpenseFormModalProps {
  isOpen: boolean;
  defaultMonthKey: string;
  initialRecord?: ExpenseRecord | null;
  onClose: () => void;
  onSubmit: (data: {
    amount: number;
    date: string;
    paymentMethod: PaymentMethod;
    category: ExpenseCategory;
    reason: string;
    priority: ExpensePriority;
  }) => Promise<void>;
}

export function ExpenseFormModal({
  isOpen,
  defaultMonthKey,
  initialRecord,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) {
  const defaultDate = getTodayISO().startsWith(defaultMonthKey)
    ? getTodayISO()
    : `${defaultMonthKey}-01`;

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Yape/Plin");
  const [category, setCategory] = useState<ExpenseCategory>("Comida");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<ExpensePriority | "">("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialRecord) {
      setAmount(String(initialRecord.amount));
      setDate(initialRecord.date);
      setPaymentMethod(initialRecord.paymentMethod);
      setCategory(initialRecord.category);
      setReason(initialRecord.reason);
      setPriority(initialRecord.priority);
    } else {
      setAmount("");
      setDate(
        getTodayISO().startsWith(defaultMonthKey)
          ? getTodayISO()
          : `${defaultMonthKey}-01`
      );
      setPaymentMethod("Yape/Plin");
      setCategory("Comida");
      setReason("");
      setPriority("");
    }
  }, [isOpen, initialRecord, defaultMonthKey]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Ingresa un monto válido mayor a S/ 0.00.");
      return;
    }

    if (!reason.trim()) {
      setError("El motivo / descripción es obligatorio para saber en qué se fue el dinero.");
      return;
    }

    if (!priority) {
      setError("Selecciona el nivel de necesidad / prioridad del gasto.");
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit({
        amount: parsedAmount,
        date,
        paymentMethod,
        category,
        reason: reason.trim(),
        priority,
      });
      onClose();
    } catch {
      setError("No se pudo guardar el gasto.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-500">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <h2
              id="expense-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {initialRecord ? "Editar Gasto" : "Registrar Gasto"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="expense-amount"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Monto (S/ PEN) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-500">
                  S/
                </span>
                <input
                  id="expense-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 pl-9 pr-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="expense-date"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Fecha *
              </label>
              <input
                id="expense-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          {/* Motivo obligatorio */}
          <div>
            <label
              htmlFor="expense-reason"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
            >
              Motivo / Descripción *{" "}
              <span className="text-[11px] font-normal text-zinc-400">
                (Obligatorio)
              </span>
            </label>
            <input
              id="expense-reason"
              type="text"
              required
              placeholder="Ej. Pasajes a la universidad, menú del día, copias..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>

          {/* Nivel de prioridad obligatorio */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              Nivel de Necesidad / Prioridad *{" "}
              <span className="text-[11px] font-normal text-zinc-400">
                (Obligatorio)
              </span>
            </span>
            <div className="space-y-2">
              {EXPENSE_PRIORITIES.map((prio) => {
                const meta = PRIORITY_META[prio];
                const active = priority === prio;
                return (
                  <button
                    key={prio}
                    type="button"
                    data-testid={`priority-option-${prio}`}
                    onClick={() => setPriority(prio)}
                    className={`w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? meta.activeClass
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full ${meta.dotColor} mt-1 shrink-0`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">
                        {meta.label}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {meta.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categoría */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              Categoría *
            </span>
            <div className="grid grid-cols-3 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "border-emerald-500 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Método de pago */}
          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              Cuenta / Método de pago *
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "border-emerald-500 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              data-testid="submit-expense-btn"
              className="rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSaving
                ? "Guardando..."
                : initialRecord
                ? "Guardar cambios"
                : "Guardar gasto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
