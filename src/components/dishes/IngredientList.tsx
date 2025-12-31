"use client";

import { Box, Chip, Typography, Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { DishIngredient, FridgeItem, DishTag } from "@/types";
import { formatDate } from "@/utils/date";
import { IngredientListItem } from "./IngredientListItem";

interface IngredientListProps {
  ingredients: DishIngredient[];
  dishId: string;
  fridgeItems: FridgeItem[];
  checkedIngredients: Record<string, Set<string>>;
  onToggleCheck: (dishId: string, ingredientName: string) => void;
  onAddToFridge: (name: string, amount: number, unit: string) => void;
  getIngredientColor: (name: string) => string;
}

export default function IngredientList({
  ingredients,
  dishId,
  fridgeItems,
  checkedIngredients,
  onToggleCheck,
  onAddToFridge,
  getIngredientColor,
}: IngredientListProps) {
  return (
    <>
      {ingredients.map((ingredient, index) => {
        const isChecked =
          checkedIngredients[dishId]?.has(ingredient.name) || false;
        const fridgeItem = fridgeItems.find(
          (item) => item.name.toLowerCase() === ingredient.name.toLowerCase()
        );
        const hasInFridge = !!fridgeItem;
        const hasEnough = !!(
          fridgeItem && fridgeItem.amount >= ingredient.amount
        );

        return (
          <IngredientListItem
            key={index}
            ingredient={ingredient}
            isChecked={isChecked}
            fridgeItem={fridgeItem}
            hasInFridge={hasInFridge}
            hasEnough={hasEnough}
            onToggleCheck={() => onToggleCheck(dishId, ingredient.name)}
            onAddToFridge={() =>
              onAddToFridge(ingredient.name, ingredient.amount, ingredient.unit)
            }
            getIngredientColor={getIngredientColor}
          />
        );
      })}
    </>
  );
}
