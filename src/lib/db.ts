import Dexie, { type Table } from "dexie";
import {
  DEFAULT_FINANCE_SETTINGS,
  DEFAULT_FINANCE_SETTINGS_ID,
  type ExpenseRecord,
  type FinanceSettings,
  type IncomeRecord,
} from "@/types/finanzas";
import { generateUUID } from "./uuid";

class MiCentroDB extends Dexie {
  finanzas_incomes!: Table<IncomeRecord, string>;
  finanzas_expenses!: Table<ExpenseRecord, string>;
  finanzas_settings!: Table<FinanceSettings, string>;

  constructor() {
    super("MiCentroDB");

    // Esquema modular: las tablas futuras (ej. videojuegos_items) se añadirán en versiones nuevas.
    this.version(1).stores({
      finanzas_incomes: "id, date, source, updatedAt, deletedAt",
      finanzas_expenses:
        "id, date, category, priority, paymentMethod, updatedAt, deletedAt",
      finanzas_settings: "id, updatedAt",
    });
  }
}

export const db = new MiCentroDB();

export async function getOrInitFinanceSettings(): Promise<FinanceSettings> {
  const existing = await db.finanzas_settings.get(DEFAULT_FINANCE_SETTINGS_ID);
  if (existing) return existing;

  const initial: FinanceSettings = {
    ...DEFAULT_FINANCE_SETTINGS,
    updatedAt: Date.now(),
  };
  await db.finanzas_settings.put(initial);
  return initial;
}

export async function updateFinanceSettings(
  updates: Partial<Pick<FinanceSettings, "monthlyBecaAmount" | "becaLabel">>
): Promise<FinanceSettings> {
  const current = await getOrInitFinanceSettings();
  const next: FinanceSettings = {
    ...current,
    ...updates,
    id: DEFAULT_FINANCE_SETTINGS_ID,
    updatedAt: Date.now(),
  };
  await db.finanzas_settings.put(next);
  return next;
}

export async function addIncome(
  data: Omit<IncomeRecord, "id" | "createdAt" | "updatedAt" | "deletedAt">
): Promise<IncomeRecord> {
  const now = Date.now();
  const record: IncomeRecord = {
    ...data,
    id: generateUUID(),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  await db.finanzas_incomes.put(record);
  return record;
}

export async function updateIncome(
  id: string,
  data: Partial<Omit<IncomeRecord, "id" | "createdAt">>
): Promise<void> {
  const existing = await db.finanzas_incomes.get(id);
  if (!existing) return;
  await db.finanzas_incomes.put({
    ...existing,
    ...data,
    id,
    updatedAt: Date.now(),
  });
}

export async function softDeleteIncome(id: string): Promise<void> {
  const existing = await db.finanzas_incomes.get(id);
  if (!existing) return;
  const now = Date.now();
  await db.finanzas_incomes.put({
    ...existing,
    deletedAt: now,
    updatedAt: now,
  });
}

export async function addExpense(
  data: Omit<ExpenseRecord, "id" | "createdAt" | "updatedAt" | "deletedAt">
): Promise<ExpenseRecord> {
  const now = Date.now();
  const record: ExpenseRecord = {
    ...data,
    id: generateUUID(),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  await db.finanzas_expenses.put(record);
  return record;
}

export async function updateExpense(
  id: string,
  data: Partial<Omit<ExpenseRecord, "id" | "createdAt">>
): Promise<void> {
  const existing = await db.finanzas_expenses.get(id);
  if (!existing) return;
  await db.finanzas_expenses.put({
    ...existing,
    ...data,
    id,
    updatedAt: Date.now(),
  });
}

export async function softDeleteExpense(id: string): Promise<void> {
  const existing = await db.finanzas_expenses.get(id);
  if (!existing) return;
  const now = Date.now();
  await db.finanzas_expenses.put({
    ...existing,
    deletedAt: now,
    updatedAt: now,
  });
}

export async function clearAllFinanceData(): Promise<void> {
  await db.transaction(
    "rw",
    db.finanzas_incomes,
    db.finanzas_expenses,
    db.finanzas_settings,
    async () => {
      await db.finanzas_incomes.clear();
      await db.finanzas_expenses.clear();
      await db.finanzas_settings.put({
        ...DEFAULT_FINANCE_SETTINGS,
        updatedAt: Date.now(),
      });
    }
  );
}
