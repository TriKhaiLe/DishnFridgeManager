"use client";

import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Autocomplete,
  Card,
  CardContent,
  Collapse,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadIcon from "@mui/icons-material/Upload";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Dish, DishTag, DishIngredient, FridgeItem } from "@/types";
import { getRandomColor } from "@/constants";
import { getTomorrowDate } from "@/utils/date";

interface IngredientFormData {
  name: string;
  amount: string;
  unit: string;
}

interface FormData {
  name: string;
  instructions: string;
  image: string;
  selectedTags: string[];
  ingredients: IngredientFormData[];
}

interface DishFormProps {
  open: boolean;
  editingDish: Dish | null;
  tags: DishTag[];
  fridgeItems: FridgeItem[];
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    instructions: string;
    image?: string;
    tags: string[];
    ingredients: DishIngredient[];
  }) => void;
  onAddTag: (tag: { name: string; color: string }) => string;
  onAddToFridge: (name: string, amount: number, unit: string) => void;
  getIngredientColor: (name: string) => string;
  getAllIngredientNames: () => string[];
}

export default function DishForm({
  open,
  editingDish,
  tags,
  fridgeItems,
  onClose,
  onSubmit,
  onAddTag,
  onAddToFridge,
  getIngredientColor,
  getAllIngredientNames,
}: DishFormProps) {
  const [formData, setFormData] = useState<FormData>(() => {
    if (editingDish) {
      return {
        name: editingDish.name,
        instructions: editingDish.instructions,
        image: editingDish.image || "",
        selectedTags: editingDish.tags,
        ingredients: editingDish.ingredients.map((ing) => ({
          name: ing.name,
          amount: ing.amount.toString(),
          unit: ing.unit,
        })),
      };
    }
    return {
      name: "",
      instructions: "",
      image: "",
      selectedTags: [],
      ingredients: [{ name: "", amount: "", unit: "" }],
    };
  });

  const [expandedFormIngredients, setExpandedFormIngredients] = useState<
    Set<number>
  >(new Set());

  // Reset form when editingDish changes
  useState(() => {
    if (open) {
      if (editingDish) {
        setFormData({
          name: editingDish.name,
          instructions: editingDish.instructions,
          image: editingDish.image || "",
          selectedTags: editingDish.tags,
          ingredients: editingDish.ingredients.map((ing) => ({
            name: ing.name,
            amount: ing.amount.toString(),
            unit: ing.unit,
          })),
        });
      } else {
        setFormData({
          name: "",
          instructions: "",
          image: "",
          selectedTags: [],
          ingredients: [{ name: "", amount: "", unit: "" }],
        });
      }
      setExpandedFormIngredients(new Set());
    }
  });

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
        onAddToFridge(ingredient.name, ingredient.amount, ingredient.unit);
      }
    });

    onSubmit({
      name: formData.name,
      instructions: formData.instructions,
      image: formData.image || undefined,
      tags: formData.selectedTags,
      ingredients,
    });
  };

  const ingredientNames = getAllIngredientNames();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editingDish ? "Edit Dish" : "Add New Dish"}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Dish Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                } as DishTag);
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <AddIcon fontSize="small" />
                      <Typography>
                        Create &ldquo;{option.name}&rdquo;
                      </Typography>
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
                    const newTag = {
                      name: item,
                      color: getRandomColor(),
                    };
                    const newTagId = onAddTag(newTag);
                    tagIds.push(newTagId);
                  }
                } else if (item.id?.startsWith("create-")) {
                  // Create new tag from the "Create" option
                  const newTag = {
                    name: item.name,
                    color: getRandomColor(),
                  };
                  const newTagId = onAddTag(newTag);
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
                          options={ingredientNames}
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
                                      ({fridgeItem.amount} {fridgeItem.unit} in
                                      fridge)
                                    </Typography>
                                  ) : (
                                    <Button
                                      size="small"
                                      variant="text"
                                      startIcon={<AddIcon />}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onAddToFridge(option, 1, "pcs");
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
        <Button onClick={onClose}>Cancel</Button>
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
  );
}
