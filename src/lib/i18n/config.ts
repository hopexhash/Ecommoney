/**
 * Internationalisation scaffolding. English is live; Dutch, German and French
 * are prepared: add a dictionary in ./dictionaries and flip `enabled`.
 * Routing strategy when enabling more locales: prefix paths (/nl, /de, /fr)
 * via a `[locale]` segment and emit hreflang alternates (see lib/seo.ts).
 */
import en from "./dictionaries/en";

export const LOCALES = [
  { code: "en", label: "English", enabled: true },
  { code: "nl", label: "Nederlands", enabled: false },
  { code: "de", label: "Deutsch", enabled: false },
  { code: "fr", label: "Français", enabled: false },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";

export type Dictionary = typeof en;

const dictionaries: Partial<Record<Locale, Dictionary>> = { en };

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? en;
}

/** Tiny interpolation helper: t("Free shipping over {amount}", { amount }) */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
