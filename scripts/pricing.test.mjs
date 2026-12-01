import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectPrices } from '../src/lib/pricing.ts';
import { themeBootstrap } from '../src/lib/themeBootstrap.ts';
import { runInNewContext } from 'node:vm';

// Synthetic fixture independent of the owner's private price catalog.
const catalog = {
  publicationStatus: 'PROPOSED_REQUIRES_OWNER_APPROVAL',
  displayDisclaimer: 'Synthetic test catalog',
  sections: [
    {
      id: 'example',
      title: 'Synthetic services',
      path: '/services/heating/',
      items: [
        {
          id: 'example-work',
          title: 'Synthetic work',
          from: 1,
          unit: 'item',
          currency: 'BYN',
          approved: false,
        },
        {
          id: 'gas-wall-boiler',
          title: 'Synthetic restricted work',
          from: 2,
          unit: 'item',
          currency: 'BYN',
          approved: false,
          requiresLegalScopeReview: true,
        },
      ],
    },
  ],
};

test('all proposed prices are unique, valid and excluded from production', () => {
  const items = catalog.sections.flatMap((section) => section.items);
  assert.equal(items.length, 2);
  assert.equal(new Set(items.map((item) => item.id)).size, 2);
  assert.equal(catalog.publicationStatus, 'PROPOSED_REQUIRES_OWNER_APPROVAL');
  for (const section of catalog.sections) {
    assert.equal(selectPrices(catalog, section.path, false), null);
    assert.equal(
      selectPrices(catalog, section.path, true).items.length,
      section.items.length,
    );
    for (const item of section.items) {
      assert.ok(item.from > 0 && Number.isFinite(item.from));
      assert.equal(item.currency, 'BYN');
      assert.equal(item.approved, false);
    }
  }
});

test('publication requires catalog, item and separate gas scope approval', () => {
  const approved = structuredClone(catalog);
  approved.publicationStatus = 'APPROVED_BY_OWNER';
  for (const section of approved.sections)
    for (const item of section.items) item.approved = true;
  const path = '/services/heating/';
  assert.ok(
    !selectPrices(approved, path, false).items.some(
      (item) => item.id === 'gas-wall-boiler',
    ),
  );
  const gas = approved.sections
    .flatMap((section) => section.items)
    .find((item) => item.id === 'gas-wall-boiler');
  gas.legalScopeApproved = true;
  assert.ok(
    selectPrices(approved, path, false).items.some(
      (item) => item.id === gas.id,
    ),
  );
  assert.equal(selectPrices(approved, '/unknown/', true), null);
});

test('theme defaults to persisted dark, preserves saved light and tolerates blocked storage', () => {
  for (const saved of [null, 'invalid', 'dark', 'light']) {
    const values = new Map(saved === null ? [] : [['site-theme', saved]]);
    const document = { documentElement: { dataset: {} } };
    runInNewContext(themeBootstrap, {
      document,
      localStorage: {
        getItem: (key) => values.get(key),
        setItem: (key, value) => values.set(key, value),
      },
    });
    const expected = saved === 'light' ? 'light' : 'dark';
    assert.equal(document.documentElement.dataset.theme, expected);
    assert.equal(values.get('site-theme'), expected);
  }
  const document = { documentElement: { dataset: {} } };
  runInNewContext(themeBootstrap, {
    document,
    localStorage: {
      getItem() {
        throw Error('denied');
      },
    },
  });
  assert.equal(document.documentElement.dataset.theme, 'dark');
});
