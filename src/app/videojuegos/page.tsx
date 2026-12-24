import Link from "next/link";
import { ArrowLeft, Gamepad2, Layers, Sparkles } from "lucide-react";

export default function VideojuegosPlaceholderPage() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
          <Gamepad2 className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/12 text-violet-400 px-3 py-1 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Próximo Módulo · Fase 2</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            Tracker de Videojuegos
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
            La arquitectura de MiCentro ya está preparada para incorporar este
            módulo con su propia tabla en IndexedDB y soporte automático de
            respaldo Smart Merge en el mismo archivo <code className="font-mono">.json</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50 dark:bg-zinc-950/50">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Pendientes y Jugados
            </div>
            <p className="text-zinc-500 mt-1">
              Organiza tu backlog por plataforma, estado y prioridad.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50 dark:bg-zinc-950/50">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100">
              Horas y Notas
            </div>
            <p className="text-zinc-500 mt-1">
              Registra tiempo jugado, puntuación y recuerdos sin internet.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3 bg-zinc-50 dark:bg-zinc-950/50">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-violet-400" />
              Modular
            </div>
            <p className="text-zinc-500 mt-1">
              Solo basta registrar el módulo en <code className="font-mono">modules.ts</code> y <code className="font-mono">db.ts</code>.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <Link
            href="/finanzas"
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium text-sm px-4 py-2.5 hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Finanzas Personales</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
