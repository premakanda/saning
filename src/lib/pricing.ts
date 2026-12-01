export type PriceItem = {
  id: string;
  title: string;
  from: number;
  unit: string;
  currency: string;
  approved: boolean;
  note?: string;
  requiresLegalScopeReview?: boolean;
  legalScopeApproved?: boolean;
};
export type PriceSection = {
  id: string;
  title: string;
  path: string;
  items: PriceItem[];
};
export type PriceCatalog = {
  publicationStatus: string;
  displayDisclaimer: string;
  sections: PriceSection[];
};

export function selectPrices(
  catalog: PriceCatalog,
  path: string,
  localPreview: boolean,
) {
  const section = catalog.sections.find((item) => item.path === path);
  if (!section) return null;
  const approved = catalog.publicationStatus === 'APPROVED_BY_OWNER';
  const items = section.items.filter(
    (item) =>
      localPreview ||
      (approved &&
        item.approved &&
        (!item.requiresLegalScopeReview || item.legalScopeApproved === true)),
  );
  if (items.length === 0) return null;
  return {
    items,
    disclaimer: catalog.displayDisclaimer,
    proposed: !approved || items.some((item) => !item.approved),
  };
}
