"use client";

import React from "react";
import { PieChart } from "lucide-react";
import { formatPEN, formatPercent } from "@/lib/format";
import {
  EXPENSE_PRIORITIES,
  PRIORITY_META,
  type ExpensePriority,
  type ExpenseRecord,
} from "@/types/finanzas";

interface PriorityDistributionProps {
  expenses: ExpenseRecord[];
  privacyMode: boolean;
}

export function PriorityDistribution({
  expenses,
  privacyMode,
}: PriorityDistributionProps) {
  const totals: Record<ExpensePriority, { amount: number; count: number }> = {
    imprescindible: { amount: 0, count: 0 },
    flexible: { amount: 0, count: 0 },
    gusto: { amount: 0, count: 0 },
  };

  let grandTotal = 0;
  for (const exp of expenses) {
    totals[exp.priority].amount += exp.amount;
    totals[exp.priority].count += 1;
    grandTotal += exp.amount;
  }

  const byMethod = expenses.reduce<Record<string, number>>((acc, exp) => {
    acc[exp.paymentMethod] = (acc[exp.paymentMethod] ?? 0) + exp.amount;
    return acc;
  }, {});

  const byCategory = expenses.reduce<Record<string, number>>((acc, exp) => {
    acc[exp.category] = (acc[exp.category] ?? 0) + exp.amount;
    return acc;
  }, {});

  const topCategories = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Distribución por Necesidad (Necesarios vs Gustos)
          </h3>
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {expenses.length} {expenses.length === 1 ? "gasto" : "gastos"}
        </span>
      </div>

      {grandTotal === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Aún no hay gastos registrados este mes. Cuando registres tus gastos,
          aquí verás cuánto se fue en necesidades imprescindibles vs gustos.
        </div>
      ) : (
        <>
          {/* Barra segmentada */}
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden flex">
              {EXPENSE_PRIORITIES.map((prio) => {
                const amount = totals[prio].amount;
                if (amount <= 0) return null;
                const widthPct = (amount / grandTotal) * 100;
                return (
                  <div
                    key={prio}
                    style={{ width: `${widthPct}%` }}
                    className={`${PRIORITY_META[prio].barColor} h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full`}
                    title={`${PRIORITY_META[prio].label}: ${formatPEN(amount, privacyMode)} (${formatPercent(amount, grandTotal)})`}
                  />
                );
              })}
            </div>
          </div>

          {/* Tarjetas por nivel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {EXPENSE_PRIORITIES.map((prio) => {
              const meta = PRIORITY_META[prio];
              const info = totals[prio];
              const pct = formatPercent(info.amount, grandTotal);

              return (
                <div
                  key={prio}
                  className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${meta.dotColor}`}
                      />
                      {meta.shortLabel}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {pct}
                    </span>
                  </div>
                  <div className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {formatPEN(info.amount, privacyMode)}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {info.count} {info.count === 1 ? "movimiento" : "movimientos"} ·{" "}
                    {meta.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Resumen compacto por método y top categorías */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/80">
            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Por método de pago
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(byMethod).map(([method, amt]) => (
                  <div
                    key={method}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {method}:
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatPEN(amt, privacyMode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Categorías con mayor gasto
              </div>
              <div className="flex flex-wrap gap-2">
                {topCategories.map(([cat, amt]) => (
                  <div
                    key={cat}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {cat}:
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatPEN(amt, privacyMode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
