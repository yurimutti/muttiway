import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Locale } from "./locale.ts";

interface LocaleStore {
  // Why: `null` means "System default", which resolveLocale answers from the browser's own languages, so it is not a fourth locale value.
  locale: Locale | null;
  setLocale: (locale: Locale | null) => void;
}

const LOCALE_STORAGE_KEY = "acme.locale";

export const useLocaleStore = create<LocaleStore>()(
  persist(
    (set) => ({
      locale: null,
      setLocale: (locale) => set({ locale }),
    }),
    { name: LOCALE_STORAGE_KEY, version: 1 },
  ),
);
