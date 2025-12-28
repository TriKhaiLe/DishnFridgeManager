import { Dish, FridgeItem, SuggestedDish } from '@/types';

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

export function isItemExpiringSoon(expiryDate: string, daysThreshold = 3): boolean {
  const expiry = new Date(expiryDate);
  const today = new Date();
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= daysThreshold && diffDays >= 0;
}

export function isItemExpired(expiryDate: string): boolean {
  const expiry = new Date(expiryDate);
  const today = new Date();
  return expiry < today;
}
