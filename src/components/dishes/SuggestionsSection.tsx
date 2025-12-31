"use client";

import { Box, Typography, LinearProgress, Divider } from "@mui/material";
import { Dish, DishTag, FridgeItem, SuggestedDish } from "@/types";
import DishCard from "./DishCard";

interface SuggestionsSectionProps {
  suggestedDishes: SuggestedDish[];
  fridgeItems: FridgeItem[];
  tags: DishTag[];
  expandedDishes: Set<string>;
  checkedIngredients: Record<string, Set<string>>;
  onToggleDishExpansion: (dishId: string) => void;
  onToggleIngredientCheck: (dishId: string, ingredientName: string) => void;
  onAddToFridge: (name: string, amount: number, unit: string) => void;
  getIngredientColor: (name: string) => string;
}

export default function SuggestionsSection({
  suggestedDishes,
  fridgeItems,
  tags,
  expandedDishes,
  checkedIngredients,
  onToggleDishExpansion,
  onToggleIngredientCheck,
  onAddToFridge,
  getIngredientColor,
}: SuggestionsSectionProps) {
  if (fridgeItems.length === 0 || suggestedDishes.length === 0) {
    return null;
  }

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" color="primary">
        Suggested for You
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Based on {fridgeItems.length} items in your fridge
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
        {suggestedDishes.slice(0, 3).map((dish) => (
          <DishCard
            key={dish.id}
            dish={dish}
            tags={tags}
            fridgeItems={fridgeItems}
            isExpanded={expandedDishes.has(dish.id)}
            checkedIngredients={checkedIngredients}
            onToggleExpand={() => onToggleDishExpansion(dish.id)}
            onToggleIngredientCheck={onToggleIngredientCheck}
            onEdit={() => {}}
            onDelete={() => {}}
            onMarkAsCooked={() => {}}
            onAddToFridge={onAddToFridge}
            getIngredientColor={getIngredientColor}
            showMatchPercentage
            availableIngredientsCount={dish.availableIngredients.length}
          />
        ))}
      </Box>
      <Divider sx={{ my: 3 }} />
    </Box>
  );
}
