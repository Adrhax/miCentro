"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gamepad2,
  Home,
  RefreshCw,
  Sparkles,
  Wallet,
} from "lucide-react";
import { HUB_MODULES } from "@/config/modules";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { TopBar } from "./TopBar";
import { SyncModal } from "@/components/sync/SyncModal";

function ModuleIcon({
  icon,
  className,
}: {
  icon: "wallet" | "gamepad" | "home";
  className?: string;
}) {
  switch (icon) {
    case "wallet":
      return <Wallet className={className} />;
    case "gamepad":
      return <Gamepad2 className={className} />;
    default:
      return <Home className={className} />;
  }
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const rawPathname = usePathname();
  const pathname =
    rawPathname && rawPathname.length > 1
      ? rawPathname.replace(/\/+$/, "")
      : rawPathname || "/";
  const { isSyncModalOpen, closeSyncModal, openSyncModal } =
    useAppPreferences();

  const currentTitle =
    pathname === "/finanzas"
      ? "Finanzas Personales"
      : pathname === "/videojuegos"
      ? "Videojuegos"
      : "MiCentro";

  const currentSubtitle =
    pathname === "/finanzas"
      ? "Beca mensual, ingresos variables y gastos por prioridad"
      : pathname === "/videojuegos"
      ? "Módulo futuro del hub personal"
      : "Hub personal modular 100% local";

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* Sidebar de escritorio */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 z-40">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center text-white font-bold text-base shadow-sm shadow-emerald-500/20">
            M
          </div>
          <div>
            <div className="font-bold text-base tracking-tight leading-none">
              MiCentro
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
              Hub Personal Offline
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Navegación
          </div>
          <Link
            href="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Inicio (Hub)</span>
          </Link>

          <div className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Módulos
          </div>
          {HUB_MODULES.map((mod) => {
            const isActive = pathname === mod.href;
            return (
              <Link
                key={mod.id}
                href={mod.href}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <span className="flex items-center gap-3">
                  <ModuleIcon icon={mod.icon} className="w-4 h-4" />
                  <span>{mod.name}</span>
                </span>
                {mod.status === "proximamente" && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-zinc-200/80 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                    Pronto
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2">
          <button
            type="button"
            onClick={openSyncModal}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-emerald-500" />
            <span>Respaldo / Smart Merge</span>
          </button>
          <div className="px-3 py-1.5 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-500">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Fase 1 · IndexedDB local</span>
          </div>
        </div>
      </aside>

      {/* Área principal */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
        <TopBar title={currentTitle} subtitle={currentSubtitle} />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      {/* Navegación inferior en móvil */}
      <nav
        aria-label="Navegación principal móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md"
      >
        <div className="grid grid-cols-4 h-16 px-2">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              pathname === "/"
                ? "text-emerald-500"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Hub</span>
          </Link>

          <Link
            href="/finanzas"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              pathname === "/finanzas"
                ? "text-emerald-500"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>Finanzas</span>
          </Link>

          <Link
            href="/videojuegos"
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              pathname === "/videojuegos"
                ? "text-violet-400"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span>Juegos</span>
          </Link>

          <button
            type="button"
            onClick={openSyncModal}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 active:text-emerald-500 cursor-pointer"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Sync</span>
          </button>
        </div>
      </nav>

      <SyncModal isOpen={isSyncModalOpen} onClose={closeSyncModal} />
    </div>
  );
}
