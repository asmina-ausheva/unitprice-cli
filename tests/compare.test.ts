import test from 'node:test';
import assert from 'node:assert/strict';

import { parseSpec, toGrams, SpecError } from '../src/parse.ts';
import { toOffer, rankOffers, perDisplay, renderJson } from '../src/compare.ts';

test('parses grams and price', () => {
  const spec = parseSpec('500g:2.49');
  assert.equal(spec.price, 2.49);
  assert.equal(spec.quantity.grams, 500);
  assert.equal(spec.quantity.unit, 'g');
});

test('normalizes kilograms and ounces', () => {
  assert.equal(toGrams(1, 'kg'), 1000);
  assert.ok(Math.abs(toGrams(12, 'oz') - 340.1942775) < 1e-6);
  assert.ok(Math.abs(toGrams(1, 'lb') - 453.59237) < 1e-9);
});

test('rejects malformed specs', () => {
  for (const raw of ['500:2.49', '500g', 'abc:1', '500g:2.49:1']) {
    assert.throws(() => parseSpec(raw), SpecError);
  }
});

test('rejects non-positive numbers', () => {
  assert.throws(() => parseSpec('0g:2.49'), SpecError);
  assert.throws(() => parseSpec('500g:0'), SpecError);
});

test('ranks offers by price per kilogram', () => {
  const offers = [parseSpec('500g:2.49'), parseSpec('1kg:4.20')].map(toOffer);
  const ranked = rankOffers(offers);
  assert.equal(ranked[0].label, '1kg:4.20');
  assert.ok(ranked[0].perKg < ranked[1].perKg);
});

test('perDisplay rescales to 100g and kg', () => {
  const offer = toOffer(parseSpec('500g:2.49'));
  assert.equal(Number(perDisplay(offer, '100g').toFixed(3)), 0.498);
  assert.equal(Number(perDisplay(offer, 'kg').toFixed(3)), 4.98);
});

test('renderJson keeps ranking order', () => {
  const offers = [parseSpec('500g:2.49'), parseSpec('1kg:4.20')].map(toOffer);
  const rows = JSON.parse(renderJson(offers, 'kg')) as Array<{ label: string }>;
  assert.equal(rows.length, 2);
  assert.equal(rows[0].label, '1kg:4.20');
});
