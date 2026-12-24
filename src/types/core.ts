export interface SyncRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number | null;
}

export type ThemeMode = "dark" | "light";

export interface MergeSummary {
  incomesAdded: number;
  incomesUpdated: number;
  incomesUnchanged: number;
  expensesAdded: number;
  expensesUpdated: number;
  expensesUnchanged: number;
  settingsUpdated: boolean;
  message: string;
}
