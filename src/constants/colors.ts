/**
 * Preset color palette used throughout the app
 * for ingredients, tags, and visual organization
 */
export const PRESET_COLORS: string[] = [
  '#FF6B6B', // Coral Red
  '#4ECDC4', // Teal
  '#45B7D1', // Sky Blue
  '#FFA07A', // Light Salmon
  '#98D8C8', // Mint Green
  '#F7DC6F', // Soft Yellow
  '#BB8FCE', // Light Purple
  '#85C1E2', // Light Blue
  '#F8B739', // Orange Yellow
  '#52B788', // Green
  '#E63946', // Red
  '#F4A261', // Sandy Brown
  '#2A9D8F', // Dark Cyan
  '#E76F51', // Burnt Sienna
  '#264653', // Dark Slate
];

/**
 * Default color for new items when no color is specified
 */
export const DEFAULT_COLOR = '#4ECDC4';

/**
 * Get a random color from the preset palette
 */
export function getRandomColor(): string {
  return PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)];
}
