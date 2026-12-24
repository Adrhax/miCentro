"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ThemeMode } from "@/types/core";

interface AppPreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  openSyncModal: () => void;
  isSyncModalOpen: boolean;
  closeSyncModal: () => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null
);

const THEME_STORAGE_KEY = "micentro_theme";
const PRIVACY_STORAGE_KEY = "micentro_privacy_mode";

export function AppPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      } else {
        setTheme("dark");
      }

      const savedPrivacy = localStorage.getItem(PRIVACY_STORAGE_KEY);
      if (savedPrivacy === "true") {
        setPrivacyMode(true);
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignorar
    }
  }, [theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PRIVACY_STORAGE_KEY, String(privacyMode));
    } catch {
      // Ignorar
    }
  }, [privacyMode, hydrated]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const togglePrivacyMode = () => {
    setPrivacyMode((prev) => !prev);
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        privacyMode,
        togglePrivacyMode,
        isSyncModalOpen,
        openSyncModal: () => setIsSyncModalOpen(true),
        closeSyncModal: () => setIsSyncModalOpen(false),
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences(): AppPreferencesContextValue {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useAppPreferences debe usarse dentro de AppPreferencesProvider"
    );
  }
  return ctx;
}
