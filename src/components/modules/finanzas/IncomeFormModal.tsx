"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownLeft, X } from "lucide-react";
import { getTodayISO } from "@/lib/format";
import {
  INCOME_SOURCES,
  type IncomeRecord,
  type IncomeSource,
} from "@/types/finanzas";

interface IncomeFormModalProps {
  isOpen: boolean;
  defaultMonthKey: string;
  initialRecord?: IncomeRecord | null;
  onClose: () => void;
  onSubmit: (data: {
    amount: number;
    date: string;
    source: IncomeSource;
    note?: string;
  }) => Promise<void>;
}

export function IncomeFormModal({
  isOpen,
  defaultMonthKey,
  initialRecord,
  onClose,
  onSubmit,
}: IncomeFormModalProps) {
  const defaultDate = getTodayISO().startsWith(defaultMonthKey)
    ? getTodayISO()
    : `${defaultMonthKey}-01`;

  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [source, setSource] = useState<IncomeSource>("Propina");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (initialRecord) {
      setAmount(String(initialRecord.amount));
      setDate(initialRecord.date);
      setSource(initialRecord.source);
      setNote(initialRecord.note ?? "");
    } else {
      setAmount("");
      setDate(
        getTodayISO().startsWith(defaultMonthKey)
          ? getTodayISO()
          : `${defaultMonthKey}-01`
      );
      setSource("Propina");
      setNote("");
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

    setIsSaving(true);
    try {
      await onSubmit({
        amount: parsedAmount,
        date,
        source,
        note: note.trim() || undefined,
      });
      onClose();
    } catch {
      setError("No se pudo guardar el ingreso.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="income-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <h2
              id="income-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {initialRecord ? "Editar Ingreso" : "Registrar Ingreso"}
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
                htmlFor="income-amount"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Monto (S/ PEN) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-500">
                  S/
                </span>
                <input
                  id="income-amount"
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
                htmlFor="income-date"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
              >
                Fecha *
              </label>
              <input
                id="income-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              Origen del ingreso *
            </span>
            <div className="flex flex-wrap gap-2">
              {INCOME_SOURCES.map((src) => {
                const active = source === src;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSource(src)}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-emerald-500/40"
                        : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                    }`}
                  >
                    {src}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="income-note"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
            >
              Nota opcional
            </label>
            <input
              id="income-note"
              type="text"
              placeholder="Ej. Depósito mensual, apoyo familiar, proyecto extra..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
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
              className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSaving
                ? "Guardando..."
                : initialRecord
                ? "Guardar cambios"
                : "Guardar ingreso"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
