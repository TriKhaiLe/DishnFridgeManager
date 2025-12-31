"use client";

import { useCallback } from "react";
import { useFridgeStore } from "@/store/fridgeStore";
import { FridgeItem } from "@/types";
import { getRandomColor } from "@/constants";
import { getTomorrowDate } from "@/utils/date";

export interface UseIngredientSyncResult {
  fridgeItems: FridgeItem[];
  getIngredientColor: (ingredientName: string) => string;
  addIngredientToFridge: (
    name: string,
    amount: number,
    unit: string
  ) => void;
  isIngredientInFridge: (ingredientName: string) => boolean;
  getFridgeItem: (ingredientName: string) => FridgeItem | undefined;
  hasEnoughIngredient: (ingredientName: string, requiredAmount: number) => boolean;
}

export function useIngredientSync(): UseIngredientSyncResult {
  const { items: fridgeItems, addOrUpdateItem } = useFridgeStore();

  const getIngredientColor = useCallback(
    (ingredientName: string) => {
      const fridgeItem = fridgeItems.find(
        (item) => item.name.toLowerCase() === ingredientName.toLowerCase()
      );
      return fridgeItem?.color || "inherit";
    },
    [fridgeItems]
  );

  const addIngredientToFridge = useCallback(
    (name: string, amount: number, unit: string) => {
      addOrUpdateItem({
        name,
        amount,
        unit,
        expiryDate: getTomorrowDate(),
        color: getRandomColor(),
      });
    },
    [addOrUpdateItem]
  );

  const isIngredientInFridge = useCallback(
    (ingredientName: string) => {
      return fridgeItems.some(
        (item) => item.name.toLowerCase() === ingredientName.toLowerCase()
      );
    },
    [fridgeItems]
  );

  const getFridgeItem = useCallback(
    (ingredientName: string) => {
      return fridgeItems.find(
        (item) => item.name.toLowerCase() === ingredientName.toLowerCase()
      );
    },
    [fridgeItems]
  );

  const hasEnoughIngredient = useCallback(
    (ingredientName: string, requiredAmount: number) => {
      const fridgeItem = getFridgeItem(ingredientName);
      return fridgeItem ? fridgeItem.amount >= requiredAmount : false;
    },
    [getFridgeItem]
  );

  return {
    fridgeItems,
    getIngredientColor,
    addIngredientToFridge,
    isIngredientInFridge,
    getFridgeItem,
    hasEnoughIngredient,
  };
}
