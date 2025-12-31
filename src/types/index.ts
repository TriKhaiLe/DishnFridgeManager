export interface FridgeItem {
  id: string;
  name: string;
  amount: number;
  unit: string;
  expiryDate: string;
  color: string;
  createdAt: string;
}

export interface DishTag {
  id: string;
  name: string;
  color: string;
}

export interface DishIngredient {
  name: string;
  amount: number;
  unit: string;
}

export interface Dish {
  id: string;
  name: string;
  ingredients: DishIngredient[];
  image?: string;
  instructions: string;
  tags: string[];
  createdAt: string;
  lastCookedDate?: string;
}

export interface SuggestedDish extends Dish {
  matchPercentage: number;
  availableIngredients: string[];
  missingIngredients: string[];
}
