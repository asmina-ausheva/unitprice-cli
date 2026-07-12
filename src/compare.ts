import type { ParsedSpec } from './parse.ts';

export interface Offer {
  label: string;
  grams: number;
  price: number;
  perKg: number;
}

export type DisplayUnit = 'kg' | '100g';

export const DISPLAY_UNITS: DisplayUnit[] = ['kg', '100g'];

const DISPLAY_GRAMS: Record<DisplayUnit, number> = {
  kg: 1000,
  '100g': 100,
};

export function toOffer(spec: ParsedSpec): Offer {
  return {
    label: spec.label,
    grams: spec.quantity.grams,
    price: spec.price,
    perKg: (spec.price / spec.quantity.grams) * 1000,
  };
}

export function perDisplay(offer: Offer, unit: DisplayUnit): number {
  return (offer.price / offer.grams) * DISPLAY_GRAMS[unit];
}

export function rankOffers(offers: Offer[]): Offer[] {
  return [...offers].sort(
    (a, b) => a.perKg - b.perKg || a.label.localeCompare(b.label),
  );
}

export function cheapest(offers: Offer[]): Offer | undefined {
  return rankOffers(offers)[0];
}

export function deltaPerKg(offer: Offer, baseline: Offer): number {
  return offer.perKg - baseline.perKg;
}

export function formatMoney(value: number, digits = 2): string {
  return value.toFixed(digits);
}

export function formatSize(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} kg`;
  }
  return `${grams.toFixed(0)} g`;
}

export function renderTable(offers: Offer[], unit: DisplayUnit): string {
  const ranked = rankOffers(offers);
  const best = ranked[0];
  const head = ['label', 'size', `per ${unit}`, 'price', 'delta'];

  const rows = ranked.map((offer) => {
    const delta =
      offer === best
        ? 'best'
        : `+${formatMoney(perDisplay(offer, unit) - perDisplay(best, unit))}`;
    return [
      offer.label,
      formatSize(offer.grams),
      formatMoney(perDisplay(offer, unit)),
      formatMoney(offer.price),
      delta,
    ];
  });

  const widths = head.map((title, column) =>
    Math.max(title.length, ...rows.map((row) => row[column].length)),
  );

  const line = (cells: string[]): string =>
    cells
      .map((cell, column) => cell.padEnd(widths[column]))
      .join('  ')
      .trimEnd();

  return [line(head), ...rows.map(line)].join('\n');
}

export function renderJson(offers: Offer[], unit: DisplayUnit): string {
  const ranked = rankOffers(offers);
  const payload = ranked.map((offer) => ({
    label: offer.label,
    grams: Number(offer.grams.toFixed(3)),
    price: offer.price,
    perUnit: Number(perDisplay(offer, unit).toFixed(4)),
    unit,
  }));
  return JSON.stringify(payload, null, 2);
}
