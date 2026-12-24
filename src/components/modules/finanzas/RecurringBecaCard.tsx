"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  GraduationCap,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { formatMonthLabel, formatPEN } from "@/lib/format";
import type { FinanceSettings } from "@/types/finanzas";

interface RecurringBecaCardProps {
  settings: FinanceSettings;
  monthKey: string;
  hasBecaThisMonth: boolean;
  privacyMode: boolean;
  onUpdateSettings: (amount: number, label: string) => Promise<void>;
  onApplyBecaForMonth: () => Promise<void>;
}

export function RecurringBecaCard({
  settings,
  monthKey,
  hasBecaThisMonth,
  privacyMode,
  onUpdateSettings,
  onApplyBecaForMonth,
}: RecurringBecaCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [amountInput, setAmountInput] = useState(
    String(settings.monthlyBecaAmount)
  );
  const [labelInput, setLabelInput] = useState(settings.becaLabel);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setAmountInput(String(settings.monthlyBecaAmount));
    setLabelInput(settings.becaLabel);
  }, [settings.monthlyBecaAmount, settings.becaLabel]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    setIsSaving(true);
    try {
      await onUpdateSettings(
        numeric,
        labelInput.trim() || "Beca mensual"
      );
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/12 text-emerald-500 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Ingreso base recurrente ({settings.becaLabel})
              </h3>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-emerald-500 transition-colors cursor-pointer"
                  title="Editar monto base de la beca"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              )}
            </div>

            {!isEditing ? (
              <div className="mt-1 flex items-center gap-2.5 flex-wrap">
                <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {formatPEN(settings.monthlyBecaAmount, privacyMode)}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  / mes configurado
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSave}
                className="mt-2 flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder="Etiqueta (ej. Beca mensual)"
                  className="w-40 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                    S/
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-28 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 pl-7 pr-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center rounded-lg border border-zinc-300 dark:border-zinc-700 px-2 py-1.5 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="shrink-0">
          {hasBecaThisMonth ? (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Beca registrada en {formatMonthLabel(monthKey)}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onApplyBecaForMonth}
              data-testid="register-monthly-beca-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                Registrar beca ({formatPEN(settings.monthlyBecaAmount, privacyMode)})
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
