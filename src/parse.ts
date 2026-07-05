export type MassUnit = 'mg' | 'g' | 'kg' | 'oz' | 'lb';

export interface Quantity {
  amount: number;
  unit: MassUnit;
  grams: number;
}

export interface ParsedSpec {
  label: string;
  quantity: Quantity;
  price: number;
}

const GRAMS_PER_UNIT: Record<MassUnit, number> = {
  mg: 0.001,
  g: 1,
  kg: 1000,
  oz: 28.349523125,
  lb: 453.59237,
};

export const MASS_UNITS: MassUnit[] = ['mg', 'g', 'kg', 'oz', 'lb'];

const SPEC_RE = /^\s*([0-9]+(?:\.[0-9]+)?)\s*([a-z]+)\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*$/;

export class SpecError extends Error {
  readonly input: string;

  constructor(input: string, reason: string) {
    super(`${reason}: ${JSON.stringify(input)}`);
    this.name = 'SpecError';
    this.input = input;
  }
}

export function isMassUnit(value: string): value is MassUnit {
  return (MASS_UNITS as string[]).includes(value);
}

export function toGrams(amount: number, unit: MassUnit): number {
  return amount * GRAMS_PER_UNIT[unit];
}

export function parseSpec(raw: string): ParsedSpec {
  const match = SPEC_RE.exec(raw);
  if (match === null) {
    throw new SpecError(raw, 'expected <size><unit>:<price>');
  }

  const amount = Number(match[1]);
  const unit = match[2];
  const price = Number(match[3]);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new SpecError(raw, 'size must be a positive number');
  }
  if (!isMassUnit(unit)) {
    throw new SpecError(raw, `unknown unit ${JSON.stringify(unit)}`);
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new SpecError(raw, 'price must be a positive number');
  }

  return {
    label: raw.trim(),
    quantity: { amount, unit, grams: toGrams(amount, unit) },
    price,
  };
}

export function parseAll(raw: string[]): ParsedSpec[] {
  return raw.map((item) => parseSpec(item));
}
