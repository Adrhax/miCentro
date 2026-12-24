"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  Filter,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { formatPEN, formatShortDate } from "@/lib/format";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PRIORITIES,
  INCOME_SOURCES,
  PRIORITY_META,
  type ExpenseCategory,
  type ExpensePriority,
  type ExpenseRecord,
  type IncomeRecord,
  type IncomeSource,
} from "@/types/finanzas";

interface TransactionsHistoryProps {
  incomes: IncomeRecord[];
  expenses: ExpenseRecord[];
  privacyMode: boolean;
  onEditIncome: (record: IncomeRecord) => void;
  onDeleteIncome: (id: string) => Promise<void>;
  onEditExpense: (record: ExpenseRecord) => void;
  onDeleteExpense: (id: string) => Promise<void>;
}

type UnifiedItem =
  | { kind: "income"; record: IncomeRecord }
  | { kind: "expense"; record: ExpenseRecord };

export function TransactionsHistory({
  incomes,
  expenses,
  privacyMode,
  onEditIncome,
  onDeleteIncome,
  onEditExpense,
  onDeleteExpense,
}: TransactionsHistoryProps) {
  const [typeFilter, setTypeFilter] = useState<"all" | "expense" | "income">(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | "all">(
    "all"
  );
  const [priorityFilter, setPriorityFilter] = useState<ExpensePriority | "all">(
    "all"
  );
  const [sourceFilter, setSourceFilter] = useState<IncomeSource | "all">("all");
  const [search, setSearch] = useState("");

  const hasActiveFilters =
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    priorityFilter !== "all" ||
    sourceFilter !== "all" ||
    search.trim().length > 0;

  const resetFilters = () => {
    setTypeFilter("all");
    setCategoryFilter("all");
    setPriorityFilter("all");
    setSourceFilter("all");
    setSearch("");
  };

  const items = useMemo<UnifiedItem[]>(() => {
    const query = search.trim().toLowerCase();
    const list: UnifiedItem[] = [];

    const includeIncomes =
      typeFilter !== "expense" &&
      categoryFilter === "all" &&
      priorityFilter === "all";

    const includeExpenses =
      typeFilter !== "income" && sourceFilter === "all";

    if (includeIncomes) {
      for (const inc of incomes) {
        if (sourceFilter !== "all" && inc.source !== sourceFilter) continue;
        if (query) {
          const hay = `${inc.source} ${inc.note ?? ""}`.toLowerCase();
          if (!hay.includes(query)) continue;
        }
        list.push({ kind: "income", record: inc });
      }
    }

    if (includeExpenses) {
      for (const exp of expenses) {
        if (categoryFilter !== "all" && exp.category !== categoryFilter) {
          continue;
        }
        if (priorityFilter !== "all" && exp.priority !== priorityFilter) {
          continue;
        }
        if (query) {
          const hay =
            `${exp.reason} ${exp.category} ${exp.paymentMethod} ${PRIORITY_META[exp.priority].label}`.toLowerCase();
          if (!hay.includes(query)) continue;
        }
        list.push({ kind: "expense", record: exp });
      }
    }

    list.sort((a, b) => {
      if (a.record.date !== b.record.date) {
        return b.record.date.localeCompare(a.record.date);
      }
      return b.record.createdAt - a.record.createdAt;
    });

    return list;
  }, [
    incomes,
    expenses,
    typeFilter,
    categoryFilter,
    priorityFilter,
    sourceFilter,
    search,
  ]);

  return (
    <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Historial de movimientos
          </h3>
          <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {items.length}
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Filtros */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Búsqueda */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por motivo, nota o método..."
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>

          {/* Tipo */}
          <select
            aria-label="Filtrar por tipo de movimiento"
            value={typeFilter}
            onChange={(e) => {
              const val = e.target.value as "all" | "expense" | "income";
              setTypeFilter(val);
              if (val === "income") {
                setCategoryFilter("all");
                setPriorityFilter("all");
              } else if (val === "expense") {
                setSourceFilter("all");
              }
            }}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          >
            <option value="all">Todos los movimientos</option>
            <option value="expense">Solo Gastos</option>
            <option value="income">Solo Ingresos</option>
          </select>

          {/* Categoría de gasto */}
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            disabled={typeFilter === "income"}
            onChange={(e) =>
              setCategoryFilter(e.target.value as ExpenseCategory | "all")
            }
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-40"
          >
            <option value="all">Todas las categorías</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Tipo / origen de ingreso */}
          <select
            aria-label="Filtrar por origen de ingreso"
            value={sourceFilter}
            disabled={typeFilter === "expense"}
            onChange={(e) =>
              setSourceFilter(e.target.value as IncomeSource | "all")
            }
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-40"
          >
            <option value="all">Todo origen de ingreso</option>
            {INCOME_SOURCES.map((src) => (
              <option key={src} value={src}>
                Ingreso: {src}
              </option>
            ))}
          </select>
        </div>

        {/* Pills de prioridad */}
        {typeFilter !== "income" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-zinc-500 mr-1">Prioridad:</span>
            <button
              type="button"
              onClick={() => setPriorityFilter("all")}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                priorityFilter === "all"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              }`}
            >
              Todas
            </button>
            {EXPENSE_PRIORITIES.map((prio) => {
              const meta = PRIORITY_META[prio];
              const active = priorityFilter === prio;
              return (
                <button
                  key={prio}
                  type="button"
                  onClick={() =>
                    setPriorityFilter(active ? "all" : prio)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? meta.activeClass
                      : "border-transparent bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${meta.dotColor}`}
                  />
                  <span>{meta.shortLabel}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lista de movimientos */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 p-8 text-center space-y-1">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No se encontraron movimientos
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {hasActiveFilters
              ? "Prueba cambiando o limpiando los filtros activos."
              : "Registra tu beca mensual, un ingreso extra o un gasto para comenzar."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
          {items.map((item) => {
            if (item.kind === "income") {
              const inc = item.record;
              return (
                <div
                  key={`inc-${inc.id}`}
                  data-testid="transaction-item-income"
                  className="py-3.5 flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                      <ArrowDownLeft className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {inc.note || `Ingreso · ${inc.source}`}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          {inc.source}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {formatShortDate(inc.date)} · Ingreso
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400">
                      + {formatPEN(inc.amount, privacyMode)}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEditIncome(inc)}
                        aria-label="Editar ingreso"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIncome(inc.id)}
                        aria-label="Eliminar ingreso"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            const exp = item.record;
            const meta = PRIORITY_META[exp.priority];
            return (
              <div
                key={`exp-${exp.id}`}
                data-testid="transaction-item-expense"
                className="py-3.5 flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 flex items-center justify-center shrink-0 mt-0.5"
                    title={meta.label}
                  >
                    <span className={`w-3 h-3 rounded-full ${meta.dotColor}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 break-words">
                      {exp.reason}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ${meta.badgeClass}`}
                      >
                        {meta.shortLabel}
                      </span>
                      <span className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-zinc-600 dark:text-zinc-300">
                        {exp.category}
                      </span>
                      <span className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-zinc-600 dark:text-zinc-300">
                        {exp.paymentMethod}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-500">
                        · {formatShortDate(exp.date)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                    - {formatPEN(exp.amount, privacyMode)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onEditExpense(exp)}
                      aria-label="Editar gasto"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label="Eliminar gasto"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
