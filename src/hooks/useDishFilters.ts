"use client";

import { useState, useMemo } from "react";
import { Dish, FridgeItem } from "@/types";

export type SortOption = "none" | "recent" | "expiring";

export interface DishFiltersState {
  searchQuery: string;
  selectedTagFilters: string[];
  selectedIngredientFilters: string[];
  sortBy: SortOption;
}

export interface DishFiltersActions {
  setSearchQuery: (query: string) => void;
  setSelectedTagFilters: (tags: string[]) => void;
  setSelectedIngredientFilters: (ingredients: string[]) => void;
  setSortBy: (sort: SortOption) => void;
  clearAllFilters: () => void;
}

export interface UseDishFiltersResult extends DishFiltersState, DishFiltersActions {
  filteredAndSortedDishes: Dish[];
  hasActiveFilters: boolean;
}

export function useDishFilters(
  dishes: Dish[],
  fridgeItems: FridgeItem[]
): UseDishFiltersResult {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagFilters, setSelectedTagFilters] = useState<string[]>([]);
  const [selectedIngredientFilters, setSelectedIngredientFilters] = useState<
    string[]
  >([]);
  const [sortBy, setSortBy] = useState<SortOption>("none");

  const filteredAndSortedDishes = useMemo(() => {
    let result = [...dishes];

    // Search by name
    if (searchQuery) {
      result = result.filter((dish) =>
        dish.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by tags
    if (selectedTagFilters.length > 0) {
      result = result.filter((dish) =>
        selectedTagFilters.every((tagId) => dish.tags.includes(tagId))
      );
    }

    // Filter by ingredients
    if (selectedIngredientFilters.length > 0) {
      result = result.filter((dish) =>
        selectedIngredientFilters.every((ingredientName) =>
          dish.ingredients.some(
            (ing) => ing.name.toLowerCase() === ingredientName.toLowerCase()
          )
        )
      );
    }

    // Sort
    if (sortBy === "recent") {
      result.sort((a, b) => {
        const dateA = a.lastCookedDate || a.createdAt;
        const dateB = b.lastCookedDate || b.createdAt;
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      });
    } else if (sortBy === "expiring") {
      result.sort((a, b) => {
        // Calculate earliest expiry date for each dish's ingredients
        const getEarliestExpiry = (dish: Dish) => {
          const expiryDates = dish.ingredients
            .map((ing) => {
              const fridgeItem = fridgeItems.find(
                (item) => item.name.toLowerCase() === ing.name.toLowerCase()
              );
              return fridgeItem
                ? new Date(fridgeItem.expiryDate).getTime()
                : Infinity;
            })
            .filter((date) => date !== Infinity);
          return expiryDates.length > 0 ? Math.min(...expiryDates) : Infinity;
        };
        return getEarliestExpiry(a) - getEarliestExpiry(b);
      });
    }

    return result;
  }, [dishes, searchQuery, selectedTagFilters, selectedIngredientFilters, sortBy, fridgeItems]);

  const hasActiveFilters =
    !!searchQuery ||
    selectedTagFilters.length > 0 ||
    selectedIngredientFilters.length > 0 ||
    sortBy !== "none";

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedTagFilters([]);
    setSelectedIngredientFilters([]);
    setSortBy("none");
  };

  return {
    searchQuery,
    selectedTagFilters,
    selectedIngredientFilters,
    sortBy,
    setSearchQuery,
    setSelectedTagFilters,
    setSelectedIngredientFilters,
    setSortBy,
    clearAllFilters,
    filteredAndSortedDishes,
    hasActiveFilters,
  };
}
