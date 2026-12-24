"use client";

import React from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowRight,
  Gamepad2,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { HUB_MODULES } from "@/config/modules";
import { db } from "@/lib/db";
import {
  formatMonthLabel,
  formatPEN,
  getCurrentMonthKey,
} from "@/lib/format";
import { useAppPreferences } from "@/context/AppPreferencesContext";

export default function HubHomePage() {
  const { privacyMode, openSyncModal } = useAppPreferences();
  const currentMonth = getCurrentMonthKey();

  const summary = useLiveQuery(async () => {
    const [incomes, expenses] = await Promise.all([
      db.finanzas_incomes.toArray(),
      db.finanzas_expenses.toArray(),
    ]);

    const activeIncomes = incomes.filter(
      (i) => !i.deletedAt && i.date.startsWith(currentMonth)
    );
    const activeExpenses = expenses.filter(
      (e) => !e.deletedAt && e.date.startsWith(currentMonth)
    );

    const totalIncome = activeIncomes.reduce((acc, i) => acc + i.amount, 0);
    const totalExpense = activeExpenses.reduce((acc, e) => acc + e.amount, 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      movementsCount: activeIncomes.length + activeExpenses.length,
    };
  }, [currentMonth]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Tus datos viven 100% en este dispositivo</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Bienvenido a MiCentro
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xl">
              Tu espacio personal modular sin nube ni cuentas externas. Empieza
              administrando tu beca y gastos en el módulo de Finanzas Personales.
            </p>
          </div>
          <Link
            href="/finanzas"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm px-4 py-2.5 transition-colors shrink-0"
          >
            <span>Abrir Finanzas</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Tarjetas de módulos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Módulos del Hub
          </h3>
          <span className="text-xs text-zinc-500">Fase 1 activa</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HUB_MODULES.map((mod) => {
            const isFinanzas = mod.id === "finanzas";
            return (
              <Link
                key={mod.id}
                href={mod.href}
                className={`group rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                  isFinanzas
                    ? "border-emerald-500/30 bg-white dark:bg-zinc-900/70 hover:border-emerald-500/70 shadow-sm"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/30 hover:border-zinc-400 dark:hover:border-zinc-700"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`p-2.5 rounded-xl ${
                        isFinanzas
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-violet-500/12 text-violet-400"
                      }`}
                    >
                      {isFinanzas ? (
                        <Wallet className="w-5 h-5" />
                      ) : (
                        <Gamepad2 className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        mod.status === "activo"
                          ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                          : "bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {mod.status === "activo" ? "Activo · Fase 1" : "Próximamente"}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 transition-colors">
                      {mod.name}
                    </h4>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                      {mod.description}
                    </p>
                  </div>
                </div>

                {isFinanzas ? (
                  <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-zinc-500">
                        Disponible · {formatMonthLabel(currentMonth)}
                      </div>
                      <div className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                        {formatPEN(summary?.balance ?? 0, privacyMode)}
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-zinc-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                  </div>
                ) : (
                  <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                    <span>Arquitectura lista para agregar tablas en IndexedDB</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Info de arquitectura local */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold">IndexedDB Offline</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Tus ingresos, gastos y configuración se guardan directo en el
              navegador usando Dexie.js, sin depender de internet.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openSyncModal}
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-emerald-500/50 p-4 flex items-start gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="p-2 rounded-xl bg-emerald-500/12 text-emerald-500">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold">
              Smart Merge entre PC y Celular
            </h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Exporta o fusiona archivos .json sin duplicados ni pérdida de
              datos al mover registros entre tu laptop y tu Samsung.
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
