"use client";

import { useState, useCallback } from "react";

export interface IngredientCheckState {
  expandedDishes: Set<string>;
  checkedIngredients: Record<string, Set<string>>;
}

export interface UseIngredientCheckResult {
  expandedDishes: Set<string>;
  checkedIngredients: Record<string, Set<string>>;
  toggleDishExpansion: (dishId: string) => void;
  toggleIngredientCheck: (dishId: string, ingredientName: string) => void;
  isIngredientChecked: (dishId: string, ingredientName: string) => boolean;
}

export function useIngredientCheck(): UseIngredientCheckResult {
  const [expandedDishes, setExpandedDishes] = useState<Set<string>>(new Set());
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, Set<string>>
  >({});

  const toggleDishExpansion = useCallback((dishId: string) => {
    setExpandedDishes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dishId)) {
        newSet.delete(dishId);
      } else {
        newSet.add(dishId);
      }
      return newSet;
    });
  }, []);

  const toggleIngredientCheck = useCallback(
    (dishId: string, ingredientName: string) => {
      setCheckedIngredients((prev) => {
        const newChecked = { ...prev };
        if (!newChecked[dishId]) {
          newChecked[dishId] = new Set();
        } else {
          newChecked[dishId] = new Set(newChecked[dishId]);
        }

        if (newChecked[dishId].has(ingredientName)) {
          newChecked[dishId].delete(ingredientName);
        } else {
          newChecked[dishId].add(ingredientName);
        }
        return newChecked;
      });
    },
    []
  );

  const isIngredientChecked = useCallback(
    (dishId: string, ingredientName: string) => {
      return checkedIngredients[dishId]?.has(ingredientName) || false;
    },
    [checkedIngredients]
  );

  return {
    expandedDishes,
    checkedIngredients,
    toggleDishExpansion,
    toggleIngredientCheck,
    isIngredientChecked,
  };
}
