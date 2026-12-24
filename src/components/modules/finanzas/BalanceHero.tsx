"use client";

import React from "react";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { formatMonthLabel, formatPEN, formatPercent } from "@/lib/format";

interface BalanceHeroProps {
  monthKey: string;
  totalIncome: number;
  totalExpense: number;
  privacyMode: boolean;
}

export function BalanceHero({
  monthKey,
  totalIncome,
  totalExpense,
  privacyMode,
}: BalanceHeroProps) {
  const balance = totalIncome - totalExpense;
  const isNegative = balance < 0;
  const spentPercent =
    totalIncome > 0 ? Math.min(100, Math.round((totalExpense / totalIncome) * 100)) : 0;

  return (
    <section
      aria-label="Resumen mensual"
      className="relative overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/75 p-5 sm:p-6 shadow-xs"
    >
      <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Wallet className="w-3.5 h-3.5 text-emerald-500" />
              <span>Disponible real del mes · {formatMonthLabel(monthKey)}</span>
            </div>
            <div
              data-testid="available-balance"
              className={`mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight ${
                isNegative
                  ? "text-rose-500"
                  : "text-zinc-900 dark:text-zinc-50"
              }`}
            >
              {formatPEN(balance, privacyMode)}
            </div>
          </div>

          {totalIncome > 0 && (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/70 px-3 py-2 text-right">
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Gastado del ingreso
              </div>
              <div
                className={`text-sm font-semibold ${
                  spentPercent > 90
                    ? "text-rose-500"
                    : spentPercent > 70
                    ? "text-amber-500"
                    : "text-emerald-500"
                }`}
              >
                {privacyMode ? "••%" : formatPercent(totalExpense, totalIncome)}
              </div>
            </div>
          )}
        </div>

        {/* Barra de consumo de ingresos */}
        {totalIncome > 0 && (
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  spentPercent > 90
                    ? "bg-rose-500"
                    : spentPercent > 70
                    ? "bg-amber-400"
                    : "bg-emerald-500"
                }`}
                style={{ width: `${spentPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
              <span>Ingresos del mes</span>
            </div>
            <div
              data-testid="total-income"
              className="mt-1 text-lg sm:text-xl font-semibold text-emerald-600 dark:text-emerald-400"
            >
              {formatPEN(totalIncome, privacyMode)}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-950/60 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" />
              <span>Gastos del mes</span>
            </div>
            <div
              data-testid="total-expense"
              className="mt-1 text-lg sm:text-xl font-semibold text-rose-600 dark:text-rose-400"
            >
              {formatPEN(totalExpense, privacyMode)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
