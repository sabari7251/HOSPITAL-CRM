import type { DynamicField, DynamicRow } from '../DynamicTable.types';

let referenceCounter = Math.floor(Math.random() * 500000);
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomInt(min: number, max: number): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
    throw new Error(`Invalid random-number range: ${min}–${max}`);
  }
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** e.g. MED-2026-082431, not a meaningless string of random letters. */
function formattedReference(prefix: string, digits = 6): string {
  const normalized = prefix.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!normalized) throw new Error('Reference fields require a prefix.');
  if (!Number.isInteger(digits) || digits < 4 || digits > 10) {
    throw new Error('Reference digits must be between 4 and 10.');
  }
  referenceCounter += 1;
  return `${normalized}-${new Date().getFullYear()}-${String(referenceCounter % (10 ** digits)).padStart(digits, '0')}`;
}

function oldStyleCode(length: number): string {
  return Array.from({ length }, () => alphabet[randomInt(0, alphabet.length - 1)]).join('');
}

function randomDate(daysBack = 30, daysAhead = 0): string {
  const offset = randomInt(-daysBack, daysAhead);
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function generateRow(fields: readonly DynamicField[]): DynamicRow {
  // Internal ID is not displayed; user-facing reference columns use kind='reference'.
  const row: DynamicRow = {
    id: `${Date.now()}-${oldStyleCode(8)}`,
    _createdAt: Date.now(),
  };

  const keys = new Set<string>();
  for (const field of fields) {
    if (!field.key || field.key === 'id' || field.key === '_createdAt' || keys.has(field.key)) {
      throw new Error(`Invalid or duplicate generated column key: ${field.key}`);
    }
    keys.add(field.key);
    switch (field.kind) {
      case 'reference':
        row[field.key] = formattedReference(field.prefix, field.digits);
        break;
      case 'choice':
        if (!field.choices.length) throw new Error(`No choices configured for ${field.key}`);
        row[field.key] = field.choices[randomInt(0, field.choices.length - 1)];
        break;
      case 'number':
        row[field.key] = randomInt(field.min, field.max);
        break;
      case 'date':
        row[field.key] = randomDate(field.daysBack, field.daysAhead);
        break;
      case 'code':
        row[field.key] = oldStyleCode(field.length ?? 8);
        break;
      case 'computed':
        break;
    }
  }
  for (const field of fields) {
    if (field.kind === 'computed') {
      row[field.key] = field.compute(row);
    }
  }
  return row;
}

export function generateRows(fields: readonly DynamicField[], count: number): DynamicRow[] {
  if (!Number.isInteger(count) || count < 0 || count > 1000) {
    throw new Error('Initial generation count must be from 0 to 1000.');
  }
  return Array.from({ length: count }, () => generateRow(fields));
}
