"use client";

import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Chip,
  Button,
  Collapse,
  List,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { Dish, DishTag, FridgeItem } from "@/types";
import { formatDate } from "@/utils/date";
import IngredientList from "./IngredientList";

interface DishCardProps {
  dish: Dish;
  tags: DishTag[];
  fridgeItems: FridgeItem[];
  isExpanded: boolean;
  checkedIngredients: Record<string, Set<string>>;
  onToggleExpand: () => void;
  onToggleIngredientCheck: (dishId: string, ingredientName: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  onMarkAsCooked: () => void;
  onAddToFridge: (name: string, amount: number, unit: string) => void;
  getIngredientColor: (name: string) => string;
  showMatchPercentage?: boolean;
  availableIngredientsCount?: number;
}

export default function DishCard({
  dish,
  tags,
  fridgeItems,
  isExpanded,
  checkedIngredients,
  onToggleExpand,
  onToggleIngredientCheck,
  onEdit,
  onDelete,
  onMarkAsCooked,
  onAddToFridge,
  getIngredientColor,
  showMatchPercentage = false,
  availableIngredientsCount,
}: DishCardProps) {
  const matchPercentage =
    showMatchPercentage && availableIngredientsCount !== undefined
      ? Math.round((availableIngredientsCount / dish.ingredients.length) * 100)
      : undefined;

  return (
    <Card
      sx={
        showMatchPercentage
          ? { border: 2, borderColor: "primary.main" }
          : undefined
      }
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
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box sx={{ flex: 1 }}>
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
              {matchPercentage !== undefined && (
                <Chip
                  label={`${matchPercentage}% Match`}
                  color={matchPercentage === 100 ? "success" : "primary"}
                  size="small"
                />
              )}
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {dish.ingredients.length} ingredients
            </Typography>

            {dish.lastCookedDate && (
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ mb: 1 }}
              >
                Last cooked: {formatDate(dish.lastCookedDate)}
              </Typography>
            )}

            {dish.tags.length > 0 && (
              <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 1 }}>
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
              onClick={onToggleExpand}
              endIcon={isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              sx={{
                justifyContent: "flex-start",
                textTransform: "none",
                mt: showMatchPercentage ? 1 : 0,
              }}
            >
              {isExpanded ? "Hide" : "Show"} Ingredients
            </Button>

            {/* Ingredient List with Checkboxes */}
            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
              <List dense sx={{ mt: 1 }}>
                <IngredientList
                  ingredients={dish.ingredients}
                  dishId={dish.id}
                  fridgeItems={fridgeItems}
                  checkedIngredients={checkedIngredients}
                  onToggleCheck={onToggleIngredientCheck}
                  onAddToFridge={onAddToFridge}
                  getIngredientColor={getIngredientColor}
                />
              </List>
            </Collapse>
          </Box>

          {!showMatchPercentage && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <IconButton
                onClick={onMarkAsCooked}
                size="small"
                color="primary"
                title="Mark as cooked"
              >
                <RestaurantIcon />
              </IconButton>
              <IconButton onClick={onEdit} size="small" title="Edit">
                <EditIcon />
              </IconButton>
              <IconButton
                onClick={onDelete}
                size="small"
                color="error"
                title="Delete"
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
