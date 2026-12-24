import type { SyncRecord } from "./core";

export const INCOME_SOURCES = [
  "Beca",
  "Propina",
  "Bono",
  "Pago externo",
  "Otro",
] as const;

export type IncomeSource = (typeof INCOME_SOURCES)[number];

export const PAYMENT_METHODS = [
  "Efectivo",
  "Yape/Plin",
  "Tarjeta Débito",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const EXPENSE_CATEGORIES = [
  "Comida",
  "Transporte",
  "Estudios",
  "Ocio",
  "Salud",
  "Otros",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_PRIORITIES = [
  "imprescindible",
  "flexible",
  "gusto",
] as const;

export type ExpensePriority = (typeof EXPENSE_PRIORITIES)[number];

export interface PriorityMeta {
  value: ExpensePriority;
  label: string;
  shortLabel: string;
  description: string;
  dotColor: string;
  barColor: string;
  badgeClass: string;
  activeClass: string;
}

export const PRIORITY_META: Record<ExpensePriority, PriorityMeta> = {
  imprescindible: {
    value: "imprescindible",
    label: "Imprescindible / Necesario",
    shortLabel: "Necesario",
    description: "Pasajes, comida básica, materiales de estudio",
    dotColor: "bg-rose-500",
    barColor: "bg-rose-500",
    badgeClass:
      "bg-rose-500/12 text-rose-500 dark:text-rose-400 border border-rose-500/25",
    activeClass:
      "border-rose-500 bg-rose-500/12 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/40",
  },
  flexible: {
    value: "flexible",
    label: "Importante pero flexible",
    shortLabel: "Flexible",
    description: "Recargas extra, ropa necesaria, mejoras",
    dotColor: "bg-amber-400",
    barColor: "bg-amber-400",
    badgeClass:
      "bg-amber-500/12 text-amber-600 dark:text-amber-300 border border-amber-500/25",
    activeClass:
      "border-amber-400 bg-amber-500/12 text-amber-700 dark:text-amber-200 ring-1 ring-amber-400/40",
  },
  gusto: {
    value: "gusto",
    label: "Prescindible / Gusto",
    shortLabel: "Gusto",
    description: "Antojos, salidas, compras impulsivas",
    dotColor: "bg-sky-500",
    barColor: "bg-sky-500",
    badgeClass:
      "bg-sky-500/12 text-sky-600 dark:text-sky-300 border border-sky-500/25",
    activeClass:
      "border-sky-500 bg-sky-500/12 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/40",
  },
};

export interface IncomeRecord extends SyncRecord {
  amount: number;
  date: string; // YYYY-MM-DD
  source: IncomeSource;
  note?: string;
  isRecurringBeca?: boolean;
}

export interface ExpenseRecord extends SyncRecord {
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  category: ExpenseCategory;
  reason: string; // Obligatorio: Motivo / Descripción
  priority: ExpensePriority; // Obligatorio: Nivel de necesidad
}

export interface FinanceSettings {
  id: string; // UUID fijo para configuración única
  monthlyBecaAmount: number;
  becaLabel: string;
  updatedAt: number;
}

export const DEFAULT_FINANCE_SETTINGS_ID =
  "00000000-0000-4000-8000-000000000001";

export const DEFAULT_FINANCE_SETTINGS: FinanceSettings = {
  id: DEFAULT_FINANCE_SETTINGS_ID,
  monthlyBecaAmount: 830,
  becaLabel: "Beca mensual",
  updatedAt: 0,
};

export interface MiCentroBackup {
  app: "MiCentro";
  schemaVersion: 1;
  exportedAt: number;
  modules: {
    finanzas: {
      settings: FinanceSettings | null;
      incomes: IncomeRecord[];
      expenses: ExpenseRecord[];
    };
  };
}
