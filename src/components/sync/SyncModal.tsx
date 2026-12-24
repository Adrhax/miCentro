"use client";

import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileJson,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import { exportBackupToFile, smartMergeBackupJSON } from "@/lib/sync";
import type { MergeSummary } from "@/types/core";

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SyncModal({ isOpen, onClose }: SyncModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mergeResult, setMergeResult] = useState<MergeSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (!isOpen) return null;

  const handleExport = async () => {
    setErrorMessage(null);
    setMergeResult(null);
    setIsBusy(true);
    try {
      const info = await exportBackupToFile();
      const incLabel = info.incomesCount === 1 ? "ingreso" : "ingresos";
      const expLabel = info.expensesCount === 1 ? "gasto" : "gastos";
      setStatusMessage(
        `Respaldo descargado: ${info.filename} (${info.incomesCount} ${incLabel} y ${info.expensesCount} ${expLabel}).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "No se pudo exportar el respaldo."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setMergeResult(null);
    setIsBusy(true);

    try {
      const text = await file.text();
      const summary = await smartMergeBackupJSON(text);
      setMergeResult(summary);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al fusionar el archivo."
      );
    } finally {
      setIsBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/12 text-emerald-500">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="sync-modal-title"
                className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
              >
                Sincronización Inteligente (Smart Merge)
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                100% local mediante archivo .json, sin nube
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 p-3.5 text-xs text-zinc-600 dark:text-zinc-300 flex gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Al fusionar un archivo desde tu celular o laptop,{" "}
              <strong className="text-zinc-900 dark:text-zinc-100">
                no se borran tus registros actuales
              </strong>
              . Cada movimiento se compara por su <code className="font-mono">id</code>{" "}
              único y fecha de modificación (<code className="font-mono">updatedAt</code>
              ) para combinar cambios sin crear duplicados.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExport}
              disabled={isBusy}
              className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:border-emerald-500/60 hover:bg-emerald-500/5 p-4 text-left transition-all disabled:opacity-50 cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-500">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Exportar Respaldo (.json)
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Guarda tus finanzas locales para llevarlas a otro dispositivo.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 hover:border-sky-500/60 hover:bg-sky-500/5 p-4 text-left transition-all disabled:opacity-50 cursor-pointer"
            >
              <div className="p-2 rounded-lg bg-sky-500/15 text-sky-500">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Sincronizar / Fusionar (.json)
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Combina un respaldo externo con tus datos actuales sin duplicar.
                </p>
              </div>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            data-testid="smart-merge-file-input"
          />

          {statusMessage && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-700 dark:text-emerald-300 flex items-start gap-2.5">
              <FileJson className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {mergeResult && (
            <div
              data-testid="smart-merge-summary"
              className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2.5"
            >
              <div className="flex items-start gap-2.5 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">
                    Fusión inteligente completada
                  </p>
                  <p className="text-sm mt-0.5">{mergeResult.message}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                <div className="rounded-lg bg-white/70 dark:bg-zinc-900/70 p-2">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    +{mergeResult.incomesAdded + mergeResult.expensesAdded}
                  </div>
                  <div className="text-zinc-500">Agregados</div>
                </div>
                <div className="rounded-lg bg-white/70 dark:bg-zinc-900/70 p-2">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {mergeResult.incomesUpdated +
                      mergeResult.expensesUpdated +
                      (mergeResult.settingsUpdated ? 1 : 0)}
                  </div>
                  <div className="text-zinc-500">Actualizados</div>
                </div>
                <div className="rounded-lg bg-white/70 dark:bg-zinc-900/70 p-2">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {mergeResult.incomesUnchanged + mergeResult.expensesUnchanged}
                  </div>
                  <div className="text-zinc-500">Sin duplicar</div>
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-600 dark:text-rose-300 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
