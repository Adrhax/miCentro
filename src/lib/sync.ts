import type { MergeSummary } from "@/types/core";
import {
  DEFAULT_FINANCE_SETTINGS_ID,
  EXPENSE_CATEGORIES,
  EXPENSE_PRIORITIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  type ExpenseRecord,
  type FinanceSettings,
  type IncomeRecord,
  type MiCentroBackup,
} from "@/types/finanzas";
import { db } from "./db";
import { getTodayISO } from "./format";

export async function buildBackupPayload(): Promise<MiCentroBackup> {
  const [settings, incomes, expenses] = await Promise.all([
    db.finanzas_settings.get(DEFAULT_FINANCE_SETTINGS_ID),
    db.finanzas_incomes.toArray(),
    db.finanzas_expenses.toArray(),
  ]);

  return {
    app: "MiCentro",
    schemaVersion: 1,
    exportedAt: Date.now(),
    modules: {
      finanzas: {
        settings: settings ?? null,
        incomes,
        expenses,
      },
    },
  };
}

export async function exportBackupToFile(): Promise<{
  filename: string;
  incomesCount: number;
  expensesCount: number;
}> {
  const payload = await buildBackupPayload();
  const filename = `micentro-respaldo-${getTodayISO()}.json`;
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return {
    filename,
    incomesCount: payload.modules.finanzas.incomes.filter((i) => !i.deletedAt)
      .length,
    expensesCount: payload.modules.finanzas.expenses.filter((e) => !e.deletedAt)
      .length,
  };
}

function isValidIncome(item: unknown): item is IncomeRecord {
  if (!item || typeof item !== "object") return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.amount === "number" &&
    Number.isFinite(r.amount) &&
    typeof r.date === "string" &&
    typeof r.updatedAt === "number" &&
    INCOME_SOURCES.includes(r.source as IncomeRecord["source"])
  );
}

function isValidExpense(item: unknown): item is ExpenseRecord {
  if (!item || typeof item !== "object") return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    r.id.length > 0 &&
    typeof r.amount === "number" &&
    Number.isFinite(r.amount) &&
    typeof r.date === "string" &&
    typeof r.reason === "string" &&
    typeof r.updatedAt === "number" &&
    EXPENSE_CATEGORIES.includes(r.category as ExpenseRecord["category"]) &&
    PAYMENT_METHODS.includes(r.paymentMethod as ExpenseRecord["paymentMethod"]) &&
    EXPENSE_PRIORITIES.includes(r.priority as ExpenseRecord["priority"])
  );
}

function isValidSettings(item: unknown): item is FinanceSettings {
  if (!item || typeof item !== "object") return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.monthlyBecaAmount === "number" &&
    Number.isFinite(r.monthlyBecaAmount) &&
    typeof r.updatedAt === "number"
  );
}

function formatMergeMessage(summary: Omit<MergeSummary, "message">): string {
  const parts: string[] = [];

  if (summary.expensesAdded > 0) {
    parts.push(
      `${summary.expensesAdded} ${summary.expensesAdded === 1 ? "gasto nuevo" : "gastos nuevos"}`
    );
  }
  if (summary.incomesAdded > 0) {
    parts.push(
      `${summary.incomesAdded} ${summary.incomesAdded === 1 ? "ingreso nuevo" : "ingresos nuevos"}`
    );
  }

  const totalUpdated = summary.expensesUpdated + summary.incomesUpdated;
  const addedSegment =
    parts.length > 0 ? `Se agregaron ${parts.join(" y ")}` : "";

  const updatedParts: string[] = [];
  if (summary.expensesUpdated > 0) {
    updatedParts.push(
      `${summary.expensesUpdated} ${summary.expensesUpdated === 1 ? "gasto" : "gastos"}`
    );
  }
  if (summary.incomesUpdated > 0) {
    updatedParts.push(
      `${summary.incomesUpdated} ${summary.incomesUpdated === 1 ? "ingreso" : "ingresos"}`
    );
  }
  if (summary.settingsUpdated) {
    updatedParts.push("la configuración de beca");
  }

  const updatedSegment =
    updatedParts.length > 0
      ? `se ${totalUpdated + (summary.settingsUpdated ? 1 : 0) === 1 ? "actualizó" : "actualizaron"} ${updatedParts.join(" y ")}`
      : "";

  if (addedSegment && updatedSegment) {
    return `${addedSegment} y ${updatedSegment}.`;
  }
  if (addedSegment) {
    return `${addedSegment}.`;
  }
  if (updatedSegment) {
    return `${updatedSegment.charAt(0).toUpperCase()}${updatedSegment.slice(1)}.`;
  }

  const unchanged = summary.expensesUnchanged + summary.incomesUnchanged;
  return unchanged > 0
    ? `Todo ya estaba sincronizado (${unchanged} ${unchanged === 1 ? "registro sin cambios" : "registros sin cambios"}, cero duplicados).`
    : "El archivo no contenía registros nuevos para fusionar.";
}

/**
 * Smart Merge: combina registros de un respaldo JSON sin borrar los datos locales.
 * Compara cada registro por `id` y mantiene la versión más reciente según `updatedAt`.
 */
export async function smartMergeBackupJSON(rawText: string): Promise<MergeSummary> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("El archivo seleccionado no es un JSON válido.");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    (parsed as MiCentroBackup).app !== "MiCentro" ||
    !(parsed as MiCentroBackup).modules?.finanzas
  ) {
    throw new Error(
      "El archivo no corresponde a un respaldo válido de MiCentro."
    );
  }

  const backup = parsed as MiCentroBackup;
  const incomingIncomes = Array.isArray(backup.modules.finanzas.incomes)
    ? backup.modules.finanzas.incomes.filter(isValidIncome)
    : [];
  const incomingExpenses = Array.isArray(backup.modules.finanzas.expenses)
    ? backup.modules.finanzas.expenses.filter(isValidExpense)
    : [];
  const incomingSettings = isValidSettings(backup.modules.finanzas.settings)
    ? backup.modules.finanzas.settings
    : null;

  let incomesAdded = 0;
  let incomesUpdated = 0;
  let incomesUnchanged = 0;
  let expensesAdded = 0;
  let expensesUpdated = 0;
  let expensesUnchanged = 0;
  let settingsUpdated = false;

  await db.transaction(
    "rw",
    db.finanzas_incomes,
    db.finanzas_expenses,
    db.finanzas_settings,
    async () => {
      const [localIncomes, localExpenses, localSettings] = await Promise.all([
        db.finanzas_incomes.toArray(),
        db.finanzas_expenses.toArray(),
        db.finanzas_settings.get(DEFAULT_FINANCE_SETTINGS_ID),
      ]);

      const localIncomeMap = new Map(localIncomes.map((i) => [i.id, i]));
      const localExpenseMap = new Map(localExpenses.map((e) => [e.id, e]));

      for (const incoming of incomingIncomes) {
        const local = localIncomeMap.get(incoming.id);
        if (!local) {
          await db.finanzas_incomes.put({
            ...incoming,
            createdAt: incoming.createdAt ?? incoming.updatedAt,
            deletedAt: incoming.deletedAt ?? null,
          });
          incomesAdded++;
        } else if (incoming.updatedAt > local.updatedAt) {
          await db.finanzas_incomes.put({
            ...incoming,
            createdAt: local.createdAt ?? incoming.createdAt ?? incoming.updatedAt,
            deletedAt: incoming.deletedAt ?? null,
          });
          incomesUpdated++;
        } else {
          incomesUnchanged++;
        }
      }

      for (const incoming of incomingExpenses) {
        const local = localExpenseMap.get(incoming.id);
        if (!local) {
          await db.finanzas_expenses.put({
            ...incoming,
            createdAt: incoming.createdAt ?? incoming.updatedAt,
            deletedAt: incoming.deletedAt ?? null,
          });
          expensesAdded++;
        } else if (incoming.updatedAt > local.updatedAt) {
          await db.finanzas_expenses.put({
            ...incoming,
            createdAt: local.createdAt ?? incoming.createdAt ?? incoming.updatedAt,
            deletedAt: incoming.deletedAt ?? null,
          });
          expensesUpdated++;
        } else {
          expensesUnchanged++;
        }
      }

      if (incomingSettings) {
        if (!localSettings || incomingSettings.updatedAt > localSettings.updatedAt) {
          await db.finanzas_settings.put({
            ...incomingSettings,
            id: DEFAULT_FINANCE_SETTINGS_ID,
          });
          settingsUpdated = true;
        }
      }
    }
  );

  const partial = {
    incomesAdded,
    incomesUpdated,
    incomesUnchanged,
    expensesAdded,
    expensesUpdated,
    expensesUnchanged,
    settingsUpdated,
  };

  return {
    ...partial,
    message: formatMergeMessage(partial),
  };
}
