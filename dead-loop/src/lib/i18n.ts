import { en } from "../locales/en";
import { ko } from "../locales/ko";
import type { LanguageCode, LocalizedText, LogValue } from "../types/game";

const resources = {
  ko,
  en,
} as const;

type TranslationTree = {
  [key: string]: string | TranslationTree;
};

export type TranslationKey = string;
export type TranslationParams = Record<string, LogValue>;

function isTranslationTree(value: string | TranslationTree): value is TranslationTree {
  return typeof value === "object";
}

function resolvePath(tree: TranslationTree, key: string): string | null {
  const segments = key.split(".");
  let current: string | TranslationTree = tree;

  for (const segment of segments) {
    if (!isTranslationTree(current) || !(segment in current)) {
      return null;
    }

    current = current[segment];
  }

  return typeof current === "string" ? current : null;
}

export function getLocalizedText(
  language: LanguageCode,
  value: LocalizedText,
): string {
  return value[language] ?? value.ko;
}

function formatParam(language: LanguageCode, value: LogValue): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return getLocalizedText(language, value);
}

export function t(
  language: LanguageCode,
  key: TranslationKey,
  params: TranslationParams = {},
): string {
  const template =
    resolvePath(resources[language], key) ?? resolvePath(resources.ko, key) ?? key;

  return template.replace(/\{\{(\w+)\}\}/g, (_, token: string) => {
    const value = params[token];

    if (value === undefined) {
      return "";
    }

    return formatParam(language, value);
  });
}
