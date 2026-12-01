import { loadEnv } from 'vite';
import template from '../content/prices.json';
import { selectPrices } from './pricing';
import type { PriceCatalog, PriceItem, PriceSection } from './pricing';

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isItem(value: unknown): value is PriceItem {
  return (
    isObject(value) &&
    ['id', 'title', 'unit', 'currency'].every(
      (key) => typeof value[key] === 'string',
    ) &&
    typeof value.from === 'number' &&
    Number.isFinite(value.from) &&
    value.from > 0 &&
    typeof value.approved === 'boolean' &&
    (value.note === undefined || typeof value.note === 'string') &&
    (value.requiresLegalScopeReview === undefined ||
      typeof value.requiresLegalScopeReview === 'boolean') &&
    (value.legalScopeApproved === undefined ||
      typeof value.legalScopeApproved === 'boolean')
  );
}

function isSection(value: unknown): value is PriceSection {
  return (
    isObject(value) &&
    ['id', 'title', 'path'].every((key) => typeof value[key] === 'string') &&
    Array.isArray(value.items) &&
    value.items.every(isItem)
  );
}

function readCatalog(): PriceCatalog {
  const raw =
    process.env.AQUAPREMA_PRICES_JSON ??
    loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), 'AQUAPREMA_')
      .AQUAPREMA_PRICES_JSON;
  if (!raw?.trim()) return template;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error('AQUAPREMA_PRICES_JSON must contain valid JSON.');
  }
  if (
    !isObject(value) ||
    typeof value.publicationStatus !== 'string' ||
    typeof value.displayDisclaimer !== 'string' ||
    !Array.isArray(value.sections) ||
    !value.sections.every(isSection)
  ) {
    throw new Error(
      'AQUAPREMA_PRICES_JSON must contain a valid price catalog.',
    );
  }
  return {
    publicationStatus: value.publicationStatus,
    displayDisclaimer: value.displayDisclaimer,
    sections: value.sections,
  };
}

export function readServicePrices(path: string) {
  const localPreview =
    process.argv.includes('dev') || process.env.VITE_LOCAL_PROTOTYPE === 'true';
  return selectPrices(readCatalog(), path, localPreview);
}
