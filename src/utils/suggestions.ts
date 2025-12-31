import { Dish, FridgeItem, SuggestedDish } from '@/types';
import { isExpired, isExpiringSoon } from './date';

/**
 * Calculate suggested dishes based on available fridge items
 * Returns dishes sorted by match percentage (highest first)
 */
export function getSuggestedDishes(
  dishes: Dish[],
  fridgeItems: FridgeItem[]
): SuggestedDish[] {
  const fridgeItemNames = fridgeItems.map((item) => item.name.toLowerCase());

  const suggestions: SuggestedDish[] = dishes.map((dish) => {
    const dishIngredients = dish.ingredients.map((ing) =>
      ing.name.toLowerCase()
    );

    const availableIngredients = dishIngredients.filter((ing) =>
      fridgeItemNames.some((fridgeItem) => fridgeItem.includes(ing) || ing.includes(fridgeItem))
    );

    const missingIngredients = dishIngredients.filter(
      (ing) => !availableIngredients.includes(ing)
    );

    const matchPercentage =
      dishIngredients.length > 0
        ? Math.round((availableIngredients.length / dishIngredients.length) * 100)
        : 0;

    return {
      ...dish,
      matchPercentage,
      availableIngredients,
      missingIngredients,
    };
  });

  return suggestions.sort((a, b) => b.matchPercentage - a.matchPercentage);
}

// Re-export date utilities for backward compatibility
export { isExpired as isItemExpired, isExpiringSoon as isItemExpiringSoon };
