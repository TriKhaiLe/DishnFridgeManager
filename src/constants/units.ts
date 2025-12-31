/**
 * Common units used for measuring ingredients and fridge items
 */
export const COMMON_UNITS = [
  'pcs',
  'kg',
  'g',
  'L',
  'ml',
  'cups',
  'tbsp',
  'tsp',
  'oz',
  'lb',
] as const;

/**
 * Default unit for new items
 */
export const DEFAULT_UNIT = 'pcs';

export type UnitType = (typeof COMMON_UNITS)[number];
