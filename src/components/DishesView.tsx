"use client";

import { useState, useEffect } from "react";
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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useDishStore } from "@/store/dishStore";
import { useTagStore } from "@/store/tagStore";
import { Dish, DishIngredient } from "@/types";

export default function DishesView() {
  const [isMounted, setIsMounted] = useState(false);
  const { dishes, addDish, updateDish, deleteDish } = useDishStore();
  const tags = useTagStore((state) => state.tags);
  const [open, setOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    instructions: "",
    image: "",
    selectedTags: [] as string[],
    ingredients: [{ name: "", amount: "", unit: "" }],
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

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

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {dishes.map((dish) => (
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
                  {dish.tags.length > 0 && (
                    <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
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
                <Box>
                  <IconButton onClick={() => handleOpen(dish)} size="small">
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => deleteDish(dish.id)}
                    size="small"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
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
            <TextField
              label="Image URL (optional)"
              value={formData.image}
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.value })
              }
              fullWidth
            />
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
            <FormControl fullWidth>
              <InputLabel>Tags</InputLabel>
              <Select
                multiple
                value={formData.selectedTags}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    selectedTags: e.target.value as string[],
                  })
                }
                input={<OutlinedInput label="Tags" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((tagId) => {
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
              >
                {tags.map((tag) => (
                  <MenuItem key={tag.id} value={tag.id}>
                    {tag.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography variant="subtitle1" fontWeight="bold">
              Ingredients
            </Typography>
            {formData.ingredients.map((ingredient, index) => (
              <Box key={index} sx={{ display: "flex", gap: 1 }}>
                <TextField
                  label="Name"
                  value={ingredient.name}
                  onChange={(e) =>
                    updateIngredient(index, "name", e.target.value)
                  }
                  size="small"
                  sx={{ flex: 2 }}
                />
                <TextField
                  label="Amount"
                  type="number"
                  value={ingredient.amount}
                  onChange={(e) =>
                    updateIngredient(index, "amount", e.target.value)
                  }
                  size="small"
                  sx={{ flex: 1 }}
                />
                <TextField
                  label="Unit"
                  value={ingredient.unit}
                  onChange={(e) =>
                    updateIngredient(index, "unit", e.target.value)
                  }
                  size="small"
                  sx={{ flex: 1 }}
                />
                <IconButton
                  onClick={() => removeIngredient(index)}
                  size="small"
                  color="error"
                  disabled={formData.ingredients.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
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
    </Box>
  );
}
