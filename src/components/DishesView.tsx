"use client";

import { useState, useMemo } from "react";
import { Box, Typography, Button, Alert } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useDishStore } from "@/store/dishStore";
import { useFridgeStore } from "@/store/fridgeStore";
import { useTagStore } from "@/store/tagStore";
import { Dish, DishIngredient } from "@/types";
import { getSuggestedDishes } from "@/utils/suggestions";
import { getRandomColor } from "@/constants";
import { getTomorrowDate } from "@/utils/date";
import { DeleteConfirmDialog } from "@/components/common";
import {
  DishCard,
  DishFilters,
  DishForm,
  SuggestionsSection,
} from "@/components/dishes";
import {
  useClientMount,
  useDishFilters,
  useIngredientCheck,
} from "@/hooks";

export default function DishesView() {
  const isMounted = useClientMount();
  const { dishes, addDish, updateDish, deleteDish } = useDishStore();
  const { items: fridgeItems, addOrUpdateItem } = useFridgeStore();
  const { tags, addTag } = useTagStore();

  // Form states
  const [formOpen, setFormOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  // Delete confirmation
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [dishToDelete, setDishToDelete] = useState<string | null>(null);

  // Custom hooks
  const {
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
  } = useDishFilters(dishes, fridgeItems);

  const {
    expandedDishes,
    checkedIngredients,
    toggleDishExpansion,
    toggleIngredientCheck,
  } = useIngredientCheck();

  // Computed values
  const suggestedDishes = useMemo(
    () => getSuggestedDishes(dishes, fridgeItems),
    [dishes, fridgeItems]
  );

  const getIngredientColor = (ingredientName: string) => {
    const fridgeItem = fridgeItems.find(
      (item) => item.name.toLowerCase() === ingredientName.toLowerCase()
    );
    return fridgeItem?.color || "inherit";
  };

  const getAllIngredientNames = () => {
    const names = new Set<string>();
    fridgeItems.forEach((item) => names.add(item.name));
    dishes.forEach((dish) => {
      dish.ingredients.forEach((ing) => {
        if (ing.name) names.add(ing.name);
      });
    });
    return Array.from(names).sort();
  };

  // Handlers
  const handleDeleteClick = (dishId: string) => {
    setDishToDelete(dishId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (dishToDelete) {
      deleteDish(dishToDelete);
      setDishToDelete(null);
    }
    setDeleteConfirmOpen(false);
  };

  const handleMarkAsCooked = (dishId: string) => {
    updateDish(dishId, {
      lastCookedDate: new Date().toISOString(),
    });
  };

  const handleOpenForm = (dish?: Dish) => {
    setEditingDish(dish || null);
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setEditingDish(null);
  };

  const handleFormSubmit = (data: {
    name: string;
    instructions: string;
    image?: string;
    tags: string[];
    ingredients: DishIngredient[];
  }) => {
    if (editingDish) {
      updateDish(editingDish.id, data);
    } else {
      addDish(data);
    }
    handleCloseForm();
  };

  const handleAddToFridge = (name: string, amount: number, unit: string) => {
    addOrUpdateItem({
      name,
      amount,
      unit,
      expiryDate: getTomorrowDate(),
      color: getRandomColor(),
    });
  };

  if (!isMounted) {
    return null;
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          My Dishes
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenForm()}
        >
          Add Dish
        </Button>
      </Box>

      {/* Suggestions Section */}
      <SuggestionsSection
        suggestedDishes={suggestedDishes}
        fridgeItems={fridgeItems}
        tags={tags}
        expandedDishes={expandedDishes}
        checkedIngredients={checkedIngredients}
        onToggleDishExpansion={toggleDishExpansion}
        onToggleIngredientCheck={toggleIngredientCheck}
        onAddToFridge={handleAddToFridge}
        getIngredientColor={getIngredientColor}
      />

      {/* All Dishes Section */}
      <Typography variant="h5" gutterBottom fontWeight="bold">
        All Dishes
      </Typography>

      {/* Filters */}
      <DishFilters
        searchQuery={searchQuery}
        selectedTagFilters={selectedTagFilters}
        selectedIngredientFilters={selectedIngredientFilters}
        sortBy={sortBy}
        tags={tags}
        ingredientNames={getAllIngredientNames()}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearchQuery}
        onTagFiltersChange={setSelectedTagFilters}
        onIngredientFiltersChange={setSelectedIngredientFilters}
        onSortChange={setSortBy}
        onClearAll={clearAllFilters}
      />

      {/* Dish List */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {filteredAndSortedDishes.length === 0 ? (
          <Alert severity="info">
            {dishes.length === 0
              ? "No dishes yet. Click 'Add Dish' to create your first dish!"
              : "No dishes match your search criteria. Try adjusting your filters."}
          </Alert>
        ) : (
          filteredAndSortedDishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              tags={tags}
              fridgeItems={fridgeItems}
              isExpanded={expandedDishes.has(dish.id)}
              checkedIngredients={checkedIngredients}
              onToggleExpand={() => toggleDishExpansion(dish.id)}
              onToggleIngredientCheck={toggleIngredientCheck}
              onEdit={() => handleOpenForm(dish)}
              onDelete={() => handleDeleteClick(dish.id)}
              onMarkAsCooked={() => handleMarkAsCooked(dish.id)}
              onAddToFridge={handleAddToFridge}
              getIngredientColor={getIngredientColor}
            />
          ))
        )}
      </Box>

      {/* Form Dialog */}
      <DishForm
        open={formOpen}
        editingDish={editingDish}
        tags={tags}
        fridgeItems={fridgeItems}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        onAddTag={addTag}
        onAddToFridge={handleAddToFridge}
        getIngredientColor={getIngredientColor}
        getAllIngredientNames={getAllIngredientNames}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this dish?"
      />
    </Box>
  );
}
