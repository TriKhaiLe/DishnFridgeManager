"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Autocomplete,
  LinearProgress,
  Alert,
  Divider,
  InputAdornment,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  ListItemIcon,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import UploadIcon from "@mui/icons-material/Upload";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import ClearIcon from "@mui/icons-material/Clear";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useDishStore } from "@/store/dishStore";
import { useFridgeStore } from "@/store/fridgeStore";
import { useTagStore } from "@/store/tagStore";
import { Dish, DishIngredient } from "@/types";
import { getSuggestedDishes } from "@/utils/suggestions";

// Helper function to generate a random color for ingredients
const getRandomIngredientColor = () => {
  const colors = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#FFA07A",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E2",
    "#F8B739",
    "#52B788",
    "#E63946",
    "#F4A261",
    "#2A9D8F",
    "#E76F51",
    "#264653",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export default function DishesView() {
  const [isMounted, setIsMounted] = useState(false);
  const { dishes, addDish, updateDish, deleteDish } = useDishStore();
  const { items: fridgeItems, addOrUpdateItem } = useFridgeStore();
  const { tags, addTag } = useTagStore();
  const [open, setOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [dishToDelete, setDishToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    instructions: "",
    image: "",
    selectedTags: [] as string[],
    ingredients: [{ name: "", amount: "", unit: "" }],
  });

  // Search, filter, and sort states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagFilters, setSelectedTagFilters] = useState<string[]>([]);
  const [selectedIngredientFilters, setSelectedIngredientFilters] = useState<
    string[]
  >([]);
  const [sortBy, setSortBy] = useState<"none" | "recent" | "expiring">("none");

  // Ingredient expansion and checkbox states
  const [expandedDishes, setExpandedDishes] = useState<Set<string>>(new Set());
  const [checkedIngredients, setCheckedIngredients] = useState<
    Record<string, Set<string>>
  >({}); // dishId -> Set of ingredient names
  const [expandedFormIngredients, setExpandedFormIngredients] = useState<
    Set<number>
  >(new Set());

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getIngredientColor = (ingredientName: string) => {
    const fridgeItem = fridgeItems.find(
      (item) => item.name.toLowerCase() === ingredientName.toLowerCase()
    );
    return fridgeItem?.color || "inherit";
  };

  const toggleFormIngredientExpansion = (index: number) => {
    setExpandedFormIngredients((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const toggleDishExpansion = (dishId: string) => {
    setExpandedDishes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dishId)) {
        newSet.delete(dishId);
      } else {
        newSet.add(dishId);
      }
      return newSet;
    });
  };

  const toggleIngredientCheck = (dishId: string, ingredientName: string) => {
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
  };

  const suggestedDishes = useMemo(
    () => getSuggestedDishes(dishes, fridgeItems),
    [dishes, fridgeItems]
  );

  // Filtered and sorted dishes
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
  }, [
    dishes,
    searchQuery,
    selectedTagFilters,
    selectedIngredientFilters,
    sortBy,
    fridgeItems,
  ]);

  const hasActiveFilters =
    searchQuery ||
    selectedTagFilters.length > 0 ||
    selectedIngredientFilters.length > 0 ||
    sortBy !== "none";

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedTagFilters([]);
    setSelectedIngredientFilters([]);
    setSortBy("none");
  };

  const getAllIngredientNames = () => {
    const names = new Set<string>();
    // Add fridge items first
    fridgeItems.forEach((item) => {
      names.add(item.name);
    });
    // Add dish ingredients
    dishes.forEach((dish) => {
      dish.ingredients.forEach((ing) => {
        if (ing.name) names.add(ing.name);
      });
    });
    return Array.from(names).sort();
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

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

  const handleOpen = (dish?: Dish) => {
    if (dish) {
      setEditingDish(dish);
      setFormData({
        name: dish.name,
        instructions: dish.instructions,
        image: dish.image || "",
        selectedTags: dish.tags,
        ingredients: dish.ingredients.map((ing) => ({
          name: ing.name,
          amount: ing.amount.toString(),
          unit: ing.unit,
        })),
      });
    } else {
      setEditingDish(null);
      setFormData({
        name: "",
        instructions: "",
        image: "",
        selectedTags: [],
        ingredients: [{ name: "", amount: "", unit: "" }],
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingDish(null);
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      ingredients: [
        ...formData.ingredients,
        { name: "", amount: "", unit: "" },
      ],
    });
  };

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index),
    });
  };

  const updateIngredient = (index: number, field: string, value: string) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index] = { ...newIngredients[index], [field]: value };
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleSubmit = () => {
    const ingredients: DishIngredient[] = formData.ingredients
      .filter((ing) => ing.name && ing.amount)
      .map((ing) => ({
        name: ing.name,
        amount: parseFloat(ing.amount),
        unit: ing.unit,
      }));

    // Sync new ingredients to fridge
    ingredients.forEach((ingredient) => {
      const existsInFridge = fridgeItems.some(
        (item) => item.name.toLowerCase() === ingredient.name.toLowerCase()
      );
      if (!existsInFridge) {
        // Calculate tomorrow's date
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        addOrUpdateItem({
          name: ingredient.name,
          amount: ingredient.amount,
          unit: ingredient.unit,
          expiryDate: tomorrow.toISOString().split("T")[0], // Format: YYYY-MM-DD
          color: getRandomIngredientColor(),
        });
      }
    });

    const dishData = {
      name: formData.name,
      instructions: formData.instructions,
      image: formData.image || undefined,
      tags: formData.selectedTags,
      ingredients,
    };

    if (editingDish) {
      updateDish(editingDish.id, dishData);
    } else {
      addDish(dishData);
    }
    handleClose();
  };

  if (!isMounted) {
    return null;
  }

  return (
    <Box>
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
          onClick={() => handleOpen()}
        >
          Add Dish
        </Button>
      </Box>

      {/* Suggestions Section */}
      {fridgeItems.length > 0 && suggestedDishes.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h5"
            gutterBottom
            fontWeight="bold"
            color="primary"
          >
            Suggested for You
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Based on {fridgeItems.length} items in your fridge
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
            {suggestedDishes.slice(0, 3).map((dish) => {
              const matchPercentage = Math.round(
                (dish.availableIngredients.length / dish.ingredients.length) *
                  100
              );
              return (
                <Card
                  key={dish.id}
                  sx={{ border: 2, borderColor: "primary.main" }}
                >
                  {dish.image && (
                    <CardMedia
                      component="img"
                      height="200"
                      image={dish.image}
                      alt={dish.name}
                    />
                  )}
                  <CardContent>
                    <Box sx={{ mb: 2 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography variant="h6" fontWeight="bold">
                          {dish.name}
                        </Typography>
                        <Chip
                          label={`${matchPercentage}% Match`}
                          color={
                            matchPercentage === 100 ? "success" : "primary"
                          }
                          size="small"
                        />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={matchPercentage}
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {dish.availableIngredients.length} of{" "}
                        {dish.ingredients.length} ingredients available
                      </Typography>
                      {dish.tags.length > 0 && (
                        <Box
                          sx={{
                            display: "flex",
                            gap: 0.5,
                            flexWrap: "wrap",
                            mt: 1,
                          }}
                        >
                          {dish.tags.map((tagId) => {
                            const tag = tags.find((t) => t.id === tagId);
                            return tag ? (
                              <Chip
                                key={tagId}
                                label={tag.name}
                                size="small"
                                sx={{
                                  backgroundColor: tag.color,
                                  color: "white",
                                }}
                              />
                            ) : null;
                          })}
                        </Box>
                      )}
                    </Box>

                    {/* Ingredients Toggle Button */}
                    <Button
                      size="small"
                      onClick={() => toggleDishExpansion(dish.id)}
                      endIcon={
                        expandedDishes.has(dish.id) ? (
                          <ExpandLessIcon />
                        ) : (
                          <ExpandMoreIcon />
                        )
                      }
                      sx={{
                        justifyContent: "flex-start",
                        textTransform: "none",
                        mt: 1,
                      }}
                    >
                      {expandedDishes.has(dish.id) ? "Hide" : "Show"}{" "}
                      Ingredients
                    </Button>

                    {/* Ingredient List with Checkboxes */}
                    <Collapse
                      in={expandedDishes.has(dish.id)}
                      timeout="auto"
                      unmountOnExit
                    >
                      <List dense sx={{ mt: 1 }}>
                        {dish.ingredients.map((ingredient, index) => {
                          const isChecked =
                            checkedIngredients[dish.id]?.has(ingredient.name) ||
                            false;
                          const fridgeItem = fridgeItems.find(
                            (item) =>
                              item.name.toLowerCase() ===
                              ingredient.name.toLowerCase()
                          );
                          const hasInFridge = !!fridgeItem;
                          const hasEnough =
                            fridgeItem &&
                            fridgeItem.amount >= ingredient.amount;

                          return (
                            <ListItem
                              key={index}
                              dense
                              sx={{
                                pl: 0,
                                backgroundColor: isChecked
                                  ? "action.hover"
                                  : "transparent",
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                <Checkbox
                                  edge="start"
                                  checked={isChecked}
                                  onChange={() =>
                                    toggleIngredientCheck(
                                      dish.id,
                                      ingredient.name
                                    )
                                  }
                                  size="small"
                                />
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      textDecoration: isChecked
                                        ? "line-through"
                                        : "none",
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: getIngredientColor(
                                          ingredient.name
                                        ),
                                        fontWeight: "bold",
                                      }}
                                    >
                                      {ingredient.name}
                                    </span>
                                    <span
                                      style={{
                                        color: isChecked ? "#999" : "#000",
                                      }}
                                    >
                                      {" "}
                                      - {ingredient.amount} {ingredient.unit}
                                    </span>
                                  </Typography>
                                }
                                secondary={
                                  hasInFridge ? (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: hasEnough
                                          ? "success.main"
                                          : "warning.main",
                                      }}
                                    >
                                      {hasEnough ? "✓" : "⚠"}{" "}
                                      {fridgeItem.amount} {fridgeItem.unit} in
                                      fridge
                                      {fridgeItem.expiryDate &&
                                        ` • Expires ${new Date(
                                          fridgeItem.expiryDate
                                        ).toLocaleDateString()}`}
                                    </Typography>
                                  ) : (
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                      }}
                                    >
                                      <Typography
                                        variant="caption"
                                        color="error"
                                      >
                                        Not in fridge
                                      </Typography>
                                      <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        onClick={() => {
                                          const tomorrow = new Date();
                                          tomorrow.setDate(
                                            tomorrow.getDate() + 1
                                          );
                                          addOrUpdateItem({
                                            name: ingredient.name,
                                            amount: ingredient.amount,
                                            unit: ingredient.unit,
                                            expiryDate: tomorrow
                                              .toISOString()
                                              .split("T")[0],
                                            color: getRandomIngredientColor(),
                                          });
                                        }}
                                        sx={{
                                          textTransform: "none",
                                          py: 0,
                                          px: 1,
                                        }}
                                      >
                                        Add to Fridge
                                      </Button>
                                    </Box>
                                  )
                                }
                              />
                            </ListItem>
                          );
                        })}
                      </List>
                    </Collapse>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
          <Divider sx={{ my: 3 }} />
        </Box>
      )}

      {/* All Dishes Section */}
      <Typography variant="h5" gutterBottom fontWeight="bold">
        All Dishes
      </Typography>

      {/* Search, Filter, and Sort Section */}
      <Box sx={{ mb: 3 }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search dishes by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery("")}>
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        {/* Filter and Sort Controls */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          {/* Tag Filter */}
          <FormControl sx={{ flex: 1, minWidth: 200 }}>
            <InputLabel>Filter by Tags</InputLabel>
            <Select
              multiple
              value={selectedTagFilters}
              onChange={(e) =>
                setSelectedTagFilters(e.target.value as string[])
              }
              input={<OutlinedInput label="Filter by Tags" />}
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((tagId) => {
                    const tag = tags.find((t) => t.id === tagId);
                    return tag ? (
                      <Chip
                        key={tagId}
                        label={tag.name}
                        size="small"
                        sx={{ backgroundColor: tag.color, color: "white" }}
                      />
                    ) : null;
                  })}
                </Box>
              )}
            >
              {tags.map((tag) => (
                <MenuItem key={tag.id} value={tag.id}>
                  <Chip
                    label={tag.name}
                    size="small"
                    sx={{ backgroundColor: tag.color, color: "white" }}
                  />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Ingredient Filter */}
          <FormControl sx={{ flex: 1, minWidth: 200 }}>
            <Autocomplete
              multiple
              options={getAllIngredientNames()}
              value={selectedIngredientFilters}
              onChange={(_, newValue) => setSelectedIngredientFilters(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filter by Ingredients" />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
            />
          </FormControl>

          {/* Sort Options */}
          <FormControl sx={{ flex: 1, minWidth: 200 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              label="Sort By"
            >
              <MenuItem value="none">
                <em>None</em>
              </MenuItem>
              <MenuItem value="recent">Latest Cooked</MenuItem>
              <MenuItem value="expiring">Ingredients Expiring Soon</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Active filters:
            </Typography>
            {searchQuery && (
              <Chip
                label={`Search: "${searchQuery}"`}
                size="small"
                onDelete={() => setSearchQuery("")}
              />
            )}
            {selectedTagFilters.length > 0 && (
              <Chip
                label={`${selectedTagFilters.length} tag${
                  selectedTagFilters.length > 1 ? "s" : ""
                }`}
                size="small"
                onDelete={() => setSelectedTagFilters([])}
              />
            )}
            {selectedIngredientFilters.length > 0 && (
              <Chip
                label={`${selectedIngredientFilters.length} ingredient${
                  selectedIngredientFilters.length > 1 ? "s" : ""
                }`}
                size="small"
                onDelete={() => setSelectedIngredientFilters([])}
              />
            )}
            {sortBy !== "none" && (
              <Chip
                label={`Sort: ${
                  sortBy === "recent" ? "Latest Cooked" : "Expiring Soon"
                }`}
                size="small"
                onDelete={() => setSortBy("none")}
              />
            )}
            <Button
              size="small"
              onClick={clearAllFilters}
              startIcon={<ClearIcon />}
            >
              Clear All
            </Button>
          </Box>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {filteredAndSortedDishes.length === 0 ? (
          <Alert severity="info">
            {dishes.length === 0
              ? "No dishes yet. Click 'Add Dish' to create your first dish!"
              : "No dishes match your search criteria. Try adjusting your filters."}
          </Alert>
        ) : (
          filteredAndSortedDishes.map((dish) => (
            <Card key={dish.id}>
              {dish.image && (
                <CardMedia
                  component="img"
                  height="200"
                  image={dish.image}
                  alt={dish.name}
                />
              )}
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                      {dish.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      {dish.ingredients.length} ingredients
                    </Typography>
                    {dish.lastCookedDate && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        sx={{ mb: 1 }}
                      >
                        Last cooked:{" "}
                        {new Date(dish.lastCookedDate).toLocaleDateString()}
                      </Typography>
                    )}
                    {dish.tags.length > 0 && (
                      <Box
                        sx={{
                          display: "flex",
                          gap: 0.5,
                          flexWrap: "wrap",
                          mb: 1,
                        }}
                      >
                        {dish.tags.map((tagId) => {
                          const tag = tags.find((t) => t.id === tagId);
                          return tag ? (
                            <Chip
                              key={tagId}
                              label={tag.name}
                              size="small"
                              sx={{
                                backgroundColor: tag.color,
                                color: "white",
                              }}
                            />
                          ) : null;
                        })}
                      </Box>
                    )}

                    {/* Ingredients Toggle Button */}
                    <Button
                      size="small"
                      onClick={() => toggleDishExpansion(dish.id)}
                      endIcon={
                        expandedDishes.has(dish.id) ? (
                          <ExpandLessIcon />
                        ) : (
                          <ExpandMoreIcon />
                        )
                      }
                      sx={{
                        justifyContent: "flex-start",
                        textTransform: "none",
                      }}
                    >
                      {expandedDishes.has(dish.id) ? "Hide" : "Show"}{" "}
                      Ingredients
                    </Button>

                    {/* Ingredient List with Checkboxes */}
                    <Collapse
                      in={expandedDishes.has(dish.id)}
                      timeout="auto"
                      unmountOnExit
                    >
                      <List dense sx={{ mt: 1 }}>
                        {dish.ingredients.map((ingredient, index) => {
                          const isChecked =
                            checkedIngredients[dish.id]?.has(ingredient.name) ||
                            false;
                          const fridgeItem = fridgeItems.find(
                            (item) =>
                              item.name.toLowerCase() ===
                              ingredient.name.toLowerCase()
                          );
                          const hasInFridge = !!fridgeItem;
                          const hasEnough =
                            fridgeItem &&
                            fridgeItem.amount >= ingredient.amount;

                          return (
                            <ListItem
                              key={index}
                              dense
                              sx={{
                                pl: 0,
                                backgroundColor: isChecked
                                  ? "action.hover"
                                  : "transparent",
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                <Checkbox
                                  edge="start"
                                  checked={isChecked}
                                  onChange={() =>
                                    toggleIngredientCheck(
                                      dish.id,
                                      ingredient.name
                                    )
                                  }
                                  size="small"
                                />
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      textDecoration: isChecked
                                        ? "line-through"
                                        : "none",
                                    }}
                                  >
                                    <span
                                      style={{
                                        color: getIngredientColor(
                                          ingredient.name
                                        ),
                                        fontWeight: "bold",
                                      }}
                                    >
                                      {ingredient.name}
                                    </span>
                                    <span
                                      style={{
                                        color: isChecked ? "#999" : "#000",
                                      }}
                                    >
                                      {" "}
                                      - {ingredient.amount} {ingredient.unit}
                                    </span>
                                  </Typography>
                                }
                                secondary={
                                  hasInFridge ? (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: hasEnough
                                          ? "success.main"
                                          : "warning.main",
                                      }}
                                    >
                                      {hasEnough ? "✓" : "⚠"}{" "}
                                      {fridgeItem.amount} {fridgeItem.unit} in
                                      fridge
                                      {fridgeItem.expiryDate &&
                                        ` • Expires ${new Date(
                                          fridgeItem.expiryDate
                                        ).toLocaleDateString()}`}
                                    </Typography>
                                  ) : (
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                      }}
                                    >
                                      <Typography
                                        variant="caption"
                                        color="error"
                                      >
                                        Not in fridge
                                      </Typography>
                                      <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        onClick={() => {
                                          const tomorrow = new Date();
                                          tomorrow.setDate(
                                            tomorrow.getDate() + 1
                                          );
                                          addOrUpdateItem({
                                            name: ingredient.name,
                                            amount: ingredient.amount,
                                            unit: ingredient.unit,
                                            expiryDate: tomorrow
                                              .toISOString()
                                              .split("T")[0],
                                            color: getRandomIngredientColor(),
                                          });
                                        }}
                                        sx={{
                                          textTransform: "none",
                                          py: 0,
                                          px: 1,
                                        }}
                                      >
                                        Add to Fridge
                                      </Button>
                                    </Box>
                                  )
                                }
                              />
                            </ListItem>
                          );
                        })}
                      </List>
                    </Collapse>
                  </Box>
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                  >
                    <IconButton
                      onClick={() => handleMarkAsCooked(dish.id)}
                      size="small"
                      color="primary"
                      title="Mark as cooked"
                    >
                      <RestaurantIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleOpen(dish)}
                      size="small"
                      title="Edit"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteClick(dish.id)}
                      size="small"
                      color="error"
                      title="Delete"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))
        )}
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editingDish ? "Edit Dish" : "Add New Dish"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Dish Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              fullWidth
            />
            <Box>
              <Button
                variant="outlined"
                component="label"
                startIcon={<UploadIcon />}
                fullWidth
              >
                Upload Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </Button>
              {formData.image && (
                <Box sx={{ mt: 2, position: "relative" }}>
                  <img
                    src={formData.image}
                    alt="Preview"
                    style={{
                      width: "100%",
                      maxHeight: 200,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => setFormData({ ...formData, image: "" })}
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      bgcolor: "background.paper",
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              )}
            </Box>
            <TextField
              label="Cooking Instructions"
              value={formData.instructions}
              onChange={(e) =>
                setFormData({ ...formData, instructions: e.target.value })
              }
              multiline
              rows={3}
              fullWidth
            />
            <Autocomplete
              multiple
              freeSolo
              options={tags}
              filterOptions={(options, params) => {
                const filtered = options.filter((option) =>
                  option.name
                    .toLowerCase()
                    .includes(params.inputValue.toLowerCase())
                );
                const { inputValue } = params;
                const isExisting = options.some(
                  (option) =>
                    inputValue.toLowerCase() === option.name.toLowerCase()
                );
                if (inputValue !== "" && !isExisting) {
                  filtered.push({
                    id: `create-${inputValue}`,
                    name: inputValue,
                    color: "#999999",
                  } as any);
                }
                return filtered;
              }}
              getOptionLabel={(option) =>
                typeof option === "string" ? option : option.name
              }
              renderOption={(props, option) => {
                if (option.id?.startsWith("create-")) {
                  return (
                    <li {...props} key={option.id}>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <AddIcon fontSize="small" />
                        <Typography>Create "{option.name}"</Typography>
                      </Box>
                    </li>
                  );
                }
                return (
                  <li {...props} key={option.id}>
                    <Chip
                      label={option.name}
                      size="small"
                      sx={{ backgroundColor: option.color, color: "white" }}
                    />
                  </li>
                );
              }}
              value={tags.filter((t) => formData.selectedTags.includes(t.id))}
              onChange={(_, newValue) => {
                const tagIds: string[] = [];
                newValue.forEach((item) => {
                  if (typeof item === "string") {
                    // Check if tag with this name already exists
                    const existingTag = tags.find(
                      (t) => t.name.toLowerCase() === item.toLowerCase()
                    );
                    if (existingTag) {
                      tagIds.push(existingTag.id);
                    } else {
                      // Create new tag with random color
                      const colors = [
                        "#FF6B6B",
                        "#4ECDC4",
                        "#45B7D1",
                        "#FFA07A",
                        "#98D8C8",
                        "#F7DC6F",
                        "#BB8FCE",
                        "#85C1E2",
                        "#F8B739",
                        "#52B788",
                      ];
                      const newTag = {
                        name: item,
                        color:
                          colors[Math.floor(Math.random() * colors.length)],
                      };
                      const newTagId = addTag(newTag);
                      tagIds.push(newTagId);
                    }
                  } else if (item.id?.startsWith("create-")) {
                    // Create new tag from the "Create" option
                    const colors = [
                      "#FF6B6B",
                      "#4ECDC4",
                      "#45B7D1",
                      "#FFA07A",
                      "#98D8C8",
                      "#F7DC6F",
                      "#BB8FCE",
                      "#85C1E2",
                      "#F8B739",
                      "#52B788",
                    ];
                    const newTag = {
                      name: item.name,
                      color: colors[Math.floor(Math.random() * colors.length)],
                    };
                    const newTagId = addTag(newTag);
                    tagIds.push(newTagId);
                  } else {
                    tagIds.push(item.id);
                  }
                });
                setFormData({ ...formData, selectedTags: tagIds });
              }}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => {
                  const tag =
                    typeof option === "string"
                      ? tags.find((t) => t.name === option)
                      : option;
                  return tag ? (
                    <Chip
                      label={tag.name}
                      size="small"
                      sx={{ backgroundColor: tag.color, color: "white" }}
                      {...getTagProps({ index })}
                      key={tag.id}
                    />
                  ) : null;
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tags (type to create new)"
                  placeholder="Type and press Enter"
                />
              )}
            />

            <Typography variant="subtitle1" fontWeight="bold">
              Ingredients
            </Typography>
            {formData.ingredients.map((ingredient, index) => {
              const isExpanded = expandedFormIngredients.has(index);
              return (
                <Card
                  key={index}
                  variant="outlined"
                  sx={{
                    mb: 1,
                    border: "1px solid #e0e0e0",
                    transition: "all 0.3s ease",
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    {/* Summary Header - Always Visible */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                      }}
                      onClick={() => toggleFormIngredientExpansion(index)}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body1">
                          <span
                            style={{
                              color: getIngredientColor(ingredient.name),
                              fontWeight: "bold",
                            }}
                          >
                            {ingredient.name || "(empty)"}
                          </span>
                          {ingredient.amount && ingredient.unit && (
                            <span style={{ color: "#666", marginLeft: 8 }}>
                              - {ingredient.amount} {ingredient.unit}
                            </span>
                          )}
                        </Typography>
                        {!isExpanded && (
                          <Typography variant="caption" color="text.secondary">
                            Click to edit
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeIngredient(index);
                          }}
                          color="error"
                          disabled={formData.ingredients.length === 1}
                        >
                          <DeleteIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          sx={{
                            transform: isExpanded
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                            transition: "transform 0.3s ease",
                          }}
                        >
                          <ExpandMoreIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    {/* Expanded View - Editable */}
                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          variant="body2"
                          color="primary"
                          fontWeight="bold"
                          sx={{ mb: 2 }}
                        >
                          Edit Ingredient
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            gap: 1,
                          }}
                        >
                          <Autocomplete
                            freeSolo
                            options={getAllIngredientNames()}
                            value={ingredient.name}
                            onChange={(_, newValue) =>
                              updateIngredient(index, "name", newValue || "")
                            }
                            onInputChange={(_, newValue) =>
                              updateIngredient(index, "name", newValue)
                            }
                            renderOption={(props, option) => {
                              const fridgeItem = fridgeItems.find(
                                (item) => item.name === option
                              );
                              return (
                                <li {...props}>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      width: "100%",
                                      gap: 1,
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        color: getIngredientColor(option),
                                        fontWeight: "bold",
                                      }}
                                    >
                                      {option}
                                    </Typography>
                                    {fridgeItem ? (
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        ({fridgeItem.amount} {fridgeItem.unit}{" "}
                                        in fridge)
                                      </Typography>
                                    ) : (
                                      <Button
                                        size="small"
                                        variant="text"
                                        startIcon={<AddIcon />}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const tomorrow = new Date();
                                          tomorrow.setDate(
                                            tomorrow.getDate() + 1
                                          );
                                          addOrUpdateItem({
                                            name: option,
                                            amount: 1,
                                            unit: "pcs",
                                            expiryDate: tomorrow
                                              .toISOString()
                                              .split("T")[0],
                                            color: getRandomIngredientColor(),
                                          });
                                        }}
                                        sx={{
                                          textTransform: "none",
                                          py: 0,
                                          px: 1,
                                          minWidth: "auto",
                                          fontSize: "0.75rem",
                                        }}
                                      >
                                        Add to Fridge
                                      </Button>
                                    )}
                                  </Box>
                                </li>
                              );
                            }}
                            renderInput={(params) => {
                              return (
                                <TextField
                                  {...params}
                                  label="Name"
                                  size="small"
                                  helperText={
                                    fridgeItems.find(
                                      (item) =>
                                        item.name.toLowerCase() ===
                                        ingredient.name.toLowerCase()
                                    )
                                      ? "From fridge"
                                      : ingredient.name
                                      ? "Will be added to fridge"
                                      : ""
                                  }
                                  FormHelperTextProps={{
                                    sx: {
                                      color:
                                        !fridgeItems.find(
                                          (item) =>
                                            item.name.toLowerCase() ===
                                            ingredient.name.toLowerCase()
                                        ) && ingredient.name
                                          ? "success.main"
                                          : undefined,
                                    },
                                  }}
                                  InputProps={{
                                    ...params.InputProps,
                                    sx: ingredient.name
                                      ? {
                                          color: getIngredientColor(
                                            ingredient.name
                                          ),
                                          fontWeight: "bold",
                                        }
                                      : undefined,
                                  }}
                                />
                              );
                            }}
                            sx={{
                              flex: { xs: 1, sm: 2 },
                              width: { xs: "100%", sm: "auto" },
                            }}
                          />
                          <TextField
                            label="Amount"
                            type="number"
                            value={ingredient.amount}
                            onChange={(e) =>
                              updateIngredient(index, "amount", e.target.value)
                            }
                            size="small"
                            sx={{
                              flex: { xs: 1, sm: 1 },
                              width: { xs: "100%", sm: "auto" },
                            }}
                          />
                          <TextField
                            label="Unit"
                            value={ingredient.unit}
                            onChange={(e) =>
                              updateIngredient(index, "unit", e.target.value)
                            }
                            size="small"
                            sx={{
                              flex: { xs: 1, sm: 1 },
                              width: { xs: "100%", sm: "auto" },
                            }}
                          />
                          <IconButton
                            onClick={() => removeIngredient(index)}
                            size="small"
                            color="error"
                            disabled={formData.ingredients.length === 1}
                            sx={{ alignSelf: { xs: "flex-end", sm: "center" } }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </Collapse>
                  </CardContent>
                </Card>
              );
            })}
            <Button onClick={addIngredient} startIcon={<AddIcon />}>
              Add Ingredient
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={
              !formData.name ||
              !formData.instructions ||
              formData.ingredients.filter((ing) => ing.name && ing.amount)
                .length === 0
            }
          >
            {editingDish ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this dish?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
