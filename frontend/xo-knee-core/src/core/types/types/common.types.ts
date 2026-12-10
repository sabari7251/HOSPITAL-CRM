/**
 * Common type definitions
 */

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export interface Entity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Status = 'active' | 'inactive' | 'pending' | 'archived';
