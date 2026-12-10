/** Generic field rules: zero predefined rows and zero dependency on a backend. */
export type DynamicRow = {
  id: string;
  _createdAt?: number;
  [key: string]: string | number | undefined;
};

type FieldBase = {
  key: string;
  header: string;
  /** Supports dependency fields without displaying extra columns. */
  hidden?: boolean;
  format?: 'date';
};

export type DynamicField =
  | (FieldBase & { kind: 'reference'; prefix: string; digits?: number })
  | (FieldBase & { kind: 'choice'; choices: readonly string[] })
  | (FieldBase & { kind: 'number'; min: number; max: number })
  | (FieldBase & { kind: 'date'; daysBack?: number; daysAhead?: number })
  | (FieldBase & {
      kind: 'computed';
      /** Computed fields run in the order listed, after generated base fields. */
      compute: (row: DynamicRow) => string | number;
    })
  | (FieldBase & {
      /** Kept for compatibility with older consumers; prefer reference for readable IDs. */
      kind: 'code';
      length?: number;
    });
