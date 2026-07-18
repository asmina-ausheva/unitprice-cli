import { pathToFileURL } from 'node:url';

import { parseAll, SpecError } from './parse.ts';
import { DISPLAY_UNITS, renderJson, renderTable, toOffer } from './compare.ts';
import type { DisplayUnit } from './compare.ts';

export interface CliOptions {
  specs: string[];
  unit: DisplayUnit;
  json: boolean;
  help: boolean;
}

export const USAGE = [
  'unitprice - compare unit prices across package sizes',
  '',
  'usage: unitprice [--json] [--unit kg|100g] <size><unit>:<price> ...',
  '',
  'examples:',
  '  unitprice 500g:2.49 1kg:4.20',
  '  unitprice --json --unit 100g 12oz:3.15 1lb:3.99',
].join('\n');

function isDisplayUnit(value: string): value is DisplayUnit {
  return (DISPLAY_UNITS as string[]).includes(value);
}

export function parseArgs(argv: string[]): CliOptions {
  const specs: string[] = [];
  let unit: DisplayUnit = 'kg';
  let json = false;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg === '--unit') {
      const next = argv[index + 1];
      if (next === undefined) {
        throw new SpecError('--unit', 'missing value');
      }
      if (!isDisplayUnit(next)) {
        throw new SpecError(next, 'unit must be kg or 100g');
      }
      unit = next;
      index += 1;
      continue;
    }
    if (arg.startsWith('--unit=')) {
      const value = arg.slice('--unit='.length);
      if (!isDisplayUnit(value)) {
        throw new SpecError(value, 'unit must be kg or 100g');
      }
      unit = value;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new SpecError(arg, 'unknown flag');
    }
    specs.push(arg);
  }

  return { specs, unit, json, help };
}

export function main(argv: string[]): number {
  let options: CliOptions;

  try {
    options = parseArgs(argv);
  } catch (error) {
    if (error instanceof SpecError) {
      console.error(error.message);
      return 2;
    }
    throw error;
  }

  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  if (options.specs.length === 0) {
    console.error(USAGE);
    return 1;
  }

  try {
    const offers = parseAll(options.specs).map(toOffer);
    const output = options.json
      ? renderJson(offers, options.unit)
      : renderTable(offers, options.unit);
    console.log(output);
    return 0;
  } catch (error) {
    if (error instanceof SpecError) {
      console.error(error.message);
      return 2;
    }
    throw error;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = main(process.argv.slice(2));
}
