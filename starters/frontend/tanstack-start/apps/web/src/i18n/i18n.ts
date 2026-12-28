import { setupI18n } from "@lingui/core";

import { messages } from "../locales/en/messages.po";
import { DEFAULT_LOCALE, type Locale } from "./locale.ts";

// Why: I18nProvider renders `null` until a locale is active, so English ships bundled and already active; the other locales are fetched on switch.
export const i18n = setupI18n({
  locale: DEFAULT_LOCALE,
  messages: { [DEFAULT_LOCALE]: messages },
});

export async function activateLocale(locale: Locale): Promise<void> {
  if (locale === DEFAULT_LOCALE) {
    i18n.activate(DEFAULT_LOCALE);
    return;
  }

  const catalogue = await import(`../locales/${locale}/messages.po`);
  i18n.loadAndActivate({ locale, messages: catalogue.messages });
}
