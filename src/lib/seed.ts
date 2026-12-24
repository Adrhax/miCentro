import {
  DEFAULT_FINANCE_SETTINGS_ID,
  type ExpenseRecord,
  type IncomeRecord,
} from "@/types/finanzas";
import { db } from "./db";
import { getCurrentMonthKey } from "./format";
import { generateUUID } from "./uuid";

/**
 * Carga datos de prueba realistas para el mes actual (beca S/ 830 + extras + gastos con motivo y prioridad).
 */
export async function loadSampleFinanceData(
  targetMonthKey?: string
): Promise<{ incomes: number; expenses: number }> {
  const monthKey = targetMonthKey || getCurrentMonthKey();
  const now = Date.now();

  const makeDate = (day: number) =>
    `${monthKey}-${String(Math.min(day, 28)).padStart(2, "0")}`;

  const sampleIncomes: IncomeRecord[] = [
    {
      id: generateUUID(),
      amount: 830,
      date: makeDate(2),
      source: "Beca",
      note: "Depósito de beca mensual",
      isRecurringBeca: true,
      createdAt: now - 1000 * 60 * 60 * 24 * 12,
      updatedAt: now - 1000 * 60 * 60 * 24 * 12,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 60,
      date: makeDate(9),
      source: "Propina",
      note: "Propina familiar del fin de semana",
      createdAt: now - 1000 * 60 * 60 * 24 * 8,
      updatedAt: now - 1000 * 60 * 60 * 24 * 8,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 120,
      date: makeDate(14),
      source: "Pago externo",
      note: "Ayuda con formateo e instalación de PC",
      createdAt: now - 1000 * 60 * 60 * 24 * 5,
      updatedAt: now - 1000 * 60 * 60 * 24 * 5,
      deletedAt: null,
    },
  ];

  const sampleExpenses: ExpenseRecord[] = [
    {
      id: generateUUID(),
      amount: 95,
      date: makeDate(3),
      paymentMethod: "Efectivo",
      category: "Transporte",
      reason: "Recarga de tarjeta Metropolitano y pasajes de la semana",
      priority: "imprescindible",
      createdAt: now - 1000 * 60 * 60 * 24 * 11,
      updatedAt: now - 1000 * 60 * 60 * 24 * 11,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 168.5,
      date: makeDate(5),
      paymentMethod: "Yape/Plin",
      category: "Comida",
      reason: "Menús universitarios y compras básicas de desayuno",
      priority: "imprescindible",
      createdAt: now - 1000 * 60 * 60 * 24 * 10,
      updatedAt: now - 1000 * 60 * 60 * 24 * 10,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 42,
      date: makeDate(7),
      paymentMethod: "Yape/Plin",
      category: "Estudios",
      reason: "Copias, anillados de separatas y cuaderno cuadriculado",
      priority: "imprescindible",
      createdAt: now - 1000 * 60 * 60 * 24 * 9,
      updatedAt: now - 1000 * 60 * 60 * 24 * 9,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 39.9,
      date: makeDate(10),
      paymentMethod: "Tarjeta Débito",
      category: "Otros",
      reason: "Plan móvil mensual (recarga de datos y llamadas)",
      priority: "flexible",
      createdAt: now - 1000 * 60 * 60 * 24 * 7,
      updatedAt: now - 1000 * 60 * 60 * 24 * 7,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 55,
      date: makeDate(12),
      paymentMethod: "Yape/Plin",
      category: "Salud",
      reason: "Vitaminas y pastillas en farmacia para el resfrío",
      priority: "imprescindible",
      createdAt: now - 1000 * 60 * 60 * 24 * 6,
      updatedAt: now - 1000 * 60 * 60 * 24 * 6,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 64,
      date: makeDate(15),
      paymentMethod: "Tarjeta Débito",
      category: "Otros",
      reason: "Polo básico de algodón para ir a clases",
      priority: "flexible",
      createdAt: now - 1000 * 60 * 60 * 24 * 4,
      updatedAt: now - 1000 * 60 * 60 * 24 * 4,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 48,
      date: makeDate(17),
      paymentMethod: "Yape/Plin",
      category: "Ocio",
      reason: "Salida al cine y canchita con amigos después de parciales",
      priority: "gusto",
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
      updatedAt: now - 1000 * 60 * 60 * 24 * 2,
      deletedAt: null,
    },
    {
      id: generateUUID(),
      amount: 24.5,
      date: makeDate(19),
      paymentMethod: "Efectivo",
      category: "Comida",
      reason: "Café helado y postre de antojo en la tarde",
      priority: "gusto",
      createdAt: now - 1000 * 60 * 60 * 24,
      updatedAt: now - 1000 * 60 * 60 * 24,
      deletedAt: null,
    },
  ];

  await db.transaction(
    "rw",
    db.finanzas_incomes,
    db.finanzas_expenses,
    db.finanzas_settings,
    async () => {
      await db.finanzas_settings.put({
        id: DEFAULT_FINANCE_SETTINGS_ID,
        monthlyBecaAmount: 830,
        becaLabel: "Beca mensual",
        updatedAt: now,
      });
      await db.finanzas_incomes.bulkPut(sampleIncomes);
      await db.finanzas_expenses.bulkPut(sampleExpenses);
    }
  );

  return {
    incomes: sampleIncomes.length,
    expenses: sampleExpenses.length,
  };
}
