"use client";

import React, { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Database,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  addExpense,
  addIncome,
  clearAllFinanceData,
  db,
  getOrInitFinanceSettings,
  softDeleteExpense,
  softDeleteIncome,
  updateExpense,
  updateFinanceSettings,
  updateIncome,
} from "@/lib/db";
import {
  formatMonthLabel,
  getCurrentMonthKey,
  getTodayISO,
  shiftMonthKey,
} from "@/lib/format";
import { loadSampleFinanceData } from "@/lib/seed";
import {
  DEFAULT_FINANCE_SETTINGS,
  DEFAULT_FINANCE_SETTINGS_ID,
  type ExpenseRecord,
  type IncomeRecord,
} from "@/types/finanzas";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { BalanceHero } from "./BalanceHero";
import { RecurringBecaCard } from "./RecurringBecaCard";
import { PriorityDistribution } from "./PriorityDistribution";
import { TransactionsHistory } from "./TransactionsHistory";
import { IncomeFormModal } from "./IncomeFormModal";
import { ExpenseFormModal } from "./ExpenseFormModal";

export function FinanzasDashboard() {
  const { privacyMode, openSyncModal } = useAppPreferences();
  const currentMonthKey = getCurrentMonthKey();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<IncomeRecord | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(
    null
  );

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    getOrInitFinanceSettings().catch(() => undefined);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const settings =
    useLiveQuery(
      () => db.finanzas_settings.get(DEFAULT_FINANCE_SETTINGS_ID),
      []
    ) ?? DEFAULT_FINANCE_SETTINGS;

  const monthData = useLiveQuery(async () => {
    const [allIncomes, allExpenses] = await Promise.all([
      db.finanzas_incomes.toArray(),
      db.finanzas_expenses.toArray(),
    ]);

    const incomes = allIncomes.filter(
      (i) => !i.deletedAt && i.date.startsWith(selectedMonth)
    );
    const expenses = allExpenses.filter(
      (e) => !e.deletedAt && e.date.startsWith(selectedMonth)
    );

    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const hasBecaThisMonth = incomes.some(
      (i) => i.source === "Beca" || i.isRecurringBeca
    );

    return {
      incomes,
      expenses,
      totalIncome,
      totalExpense,
      hasBecaThisMonth,
    };
  }, [selectedMonth]);

  const incomes = monthData?.incomes ?? [];
  const expenses = monthData?.expenses ?? [];
  const totalIncome = monthData?.totalIncome ?? 0;
  const totalExpense = monthData?.totalExpense ?? 0;
  const hasBecaThisMonth = monthData?.hasBecaThisMonth ?? false;

  const handleApplyBecaForMonth = async () => {
    const today = getTodayISO();
    const date = today.startsWith(selectedMonth)
      ? today
      : `${selectedMonth}-01`;
    await addIncome({
      amount: settings.monthlyBecaAmount,
      date,
      source: "Beca",
      note: `${settings.becaLabel} (${formatMonthLabel(selectedMonth)})`,
      isRecurringBeca: true,
    });
    showToast(`Beca de S/ ${settings.monthlyBecaAmount.toFixed(2)} registrada.`);
  };

  const handleLoadSample = async () => {
    const res = await loadSampleFinanceData(selectedMonth);
    showToast(
      `Datos de prueba cargados (${res.incomes} ingresos y ${res.expenses} gastos).`
    );
  };

  const handleClearAll = async () => {
    await clearAllFinanceData();
    setConfirmClearOpen(false);
    showToast("Se limpiaron todos los datos locales de finanzas.");
  };

  return (
    <div className="space-y-5">
      {/* Toast flotante */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 right-4 sm:right-6 z-50 rounded-xl border border-emerald-500/35 bg-zinc-900 text-zinc-100 px-4 py-2.5 text-xs sm:text-sm font-medium shadow-xl"
        >
          {toast}
        </div>
      )}

      {/* Barra superior del módulo: selector de mes + botones rápidos */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 self-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
            aria-label="Mes anterior"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-2.5 flex items-center gap-1.5 text-sm font-semibold min-w-[140px] justify-center">
            <Calendar className="w-4 h-4 text-emerald-500" />
            <span>{formatMonthLabel(selectedMonth)}</span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
            aria-label="Mes siguiente"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {selectedMonth !== currentMonthKey && (
            <button
              type="button"
              onClick={() => setSelectedMonth(currentMonthKey)}
              className="ml-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
            >
              Hoy
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            data-testid="open-expense-modal-btn"
            onClick={() => {
              setEditingExpense(null);
              setExpenseModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Gasto</span>
          </button>

          <button
            type="button"
            data-testid="open-income-modal-btn"
            onClick={() => {
              setEditingIncome(null);
              setIncomeModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs sm:text-sm px-4 py-2.5 transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Ingreso</span>
          </button>
        </div>
      </div>

      {/* Indicador principal: Disponible real del mes */}
      <BalanceHero
        monthKey={selectedMonth}
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        privacyMode={privacyMode}
      />

      {/* Beca recurrente editable */}
      <RecurringBecaCard
        settings={settings}
        monthKey={selectedMonth}
        hasBecaThisMonth={hasBecaThisMonth}
        privacyMode={privacyMode}
        onUpdateSettings={async (amount, label) => {
          await updateFinanceSettings({
            monthlyBecaAmount: amount,
            becaLabel: label,
          });
          showToast(`Beca base actualizada a S/ ${amount.toFixed(2)}.`);
        }}
        onApplyBecaForMonth={handleApplyBecaForMonth}
      />

      {/* Distribución por prioridad */}
      <PriorityDistribution expenses={expenses} privacyMode={privacyMode} />

      {/* Historial filtrable */}
      <TransactionsHistory
        incomes={incomes}
        expenses={expenses}
        privacyMode={privacyMode}
        onEditIncome={(rec) => {
          setEditingIncome(rec);
          setIncomeModalOpen(true);
        }}
        onDeleteIncome={async (id) => {
          await softDeleteIncome(id);
          showToast("Ingreso eliminado.");
        }}
        onEditExpense={(rec) => {
          setEditingExpense(rec);
          setExpenseModalOpen(true);
        }}
        onDeleteExpense={async (id) => {
          await softDeleteExpense(id);
          showToast("Gasto eliminado.");
        }}
      />

      {/* Herramientas locales: Smart Merge, Datos de prueba, Limpiar todo */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Gestión de datos locales
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Respalda/fusiona tus datos con otro dispositivo o prueba con ejemplos
            realistas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openSyncModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-emerald-500/50 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
            <span>Exportar / Smart Merge</span>
          </button>

          <button
            type="button"
            data-testid="load-sample-data-btn"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-sky-500/50 transition-colors cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-sky-500" />
            <span>Cargar datos de prueba</span>
          </button>

          <button
            type="button"
            data-testid="clear-all-data-btn"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpiar todo</span>
          </button>
        </div>
      </section>

      {/* Modal de Ingreso */}
      <IncomeFormModal
        isOpen={incomeModalOpen}
        defaultMonthKey={selectedMonth}
        initialRecord={editingIncome}
        onClose={() => {
          setIncomeModalOpen(false);
          setEditingIncome(null);
        }}
        onSubmit={async (data) => {
          if (editingIncome) {
            await updateIncome(editingIncome.id, data);
            showToast("Ingreso actualizado.");
          } else {
            await addIncome(data);
            showToast("Ingreso registrado.");
          }
        }}
      />

      {/* Modal de Gasto */}
      <ExpenseFormModal
        isOpen={expenseModalOpen}
        defaultMonthKey={selectedMonth}
        initialRecord={editingExpense}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={async (data) => {
          if (editingExpense) {
            await updateExpense(editingExpense.id, data);
            showToast("Gasto actualizado.");
          } else {
            await addExpense(data);
            showToast("Gasto registrado.");
          }
        }}
      />

      {/* Confirmación de limpiar todo */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4 shadow-2xl">
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                ¿Limpiar todos los datos locales?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Esta acción eliminará todos tus ingresos y gastos guardados en
                este navegador. Si deseas conservarlos, exporta un respaldo{" "}
                <code className="font-mono">.json</code> antes.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-testid="confirm-clear-all-btn"
                onClick={handleClearAll}
                className="rounded-xl bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Sí, limpiar todo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
