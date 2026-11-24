import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { translations, type Language, type TranslationKey } from "./i18n";
import type { VerifiedPatient } from "./patient-types";

export type TextSize = "normal" | "large" | "xlarge";

type Preferences = {
  language: Language;
  textSize: TextSize;
  highContrast: boolean;
  readAloud: boolean;
};

const DEFAULT_PREFS: Preferences = {
  language: "en",
  textSize: "normal",
  highContrast: false,
  readAloud: false,
};

const STORAGE_KEY = "umhlobo-preferences";
const FONT_SCALE: Record<TextSize, string> = { normal: "100%", large: "115%", xlarge: "130%" };

type AppState = Preferences & {
  setPreference: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  t: (key: TranslationKey) => string;
  // Verified patient lives in memory only, so it disappears when the app is closed.
  patient: VerifiedPatient | null;
  setPatient: (patient: VerifiedPatient | null) => void;
};

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [patient, setPatient] = useState<VerifiedPatient | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs({ ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Preferences>) });
    } catch {
      // Ignore unreadable saved preferences.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--app-font-scale", FONT_SCALE[prefs.textSize]);
    root.classList.toggle("contrast", prefs.highContrast);
    root.lang = prefs.language === "xh" ? "xh" : "en";
  }, [prefs]);

  const setPreference = useCallback(
    <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
      setPrefs((prev) => {
        const next = { ...prev, [key]: value };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Storage may be unavailable (private mode); keep the in-memory value.
        }
        return next;
      });
    },
    [],
  );

  const value = useMemo<AppState>(
    () => ({
      ...prefs,
      setPreference,
      t: (key) => translations[prefs.language][key],
      patient,
      setPatient,
    }),
    [prefs, setPreference, patient],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used inside AppStateProvider");
  return ctx;
}
