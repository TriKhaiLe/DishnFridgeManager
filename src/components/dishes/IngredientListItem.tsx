"use client";

import {
  Box,
  Typography,
  Button,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { DishIngredient, FridgeItem } from "@/types";
import { formatDate } from "@/utils/date";

interface IngredientListItemProps {
  ingredient: DishIngredient;
  isChecked: boolean;
  fridgeItem?: FridgeItem;
  hasInFridge: boolean;
  hasEnough: boolean;
  onToggleCheck: () => void;
  onAddToFridge: () => void;
  getIngredientColor: (name: string) => string;
}

export function IngredientListItem({
  ingredient,
  isChecked,
  fridgeItem,
  hasInFridge,
  hasEnough,
  onToggleCheck,
  onAddToFridge,
  getIngredientColor,
}: IngredientListItemProps) {
  return (
    <ListItem
      dense
      sx={{
        pl: 0,
        backgroundColor: isChecked ? "action.hover" : "transparent",
      }}
    >
      <ListItemIcon sx={{ minWidth: 36 }}>
        <Checkbox
          edge="start"
          checked={isChecked}
          onChange={onToggleCheck}
          size="small"
        />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography
            variant="body2"
            sx={{
              textDecoration: isChecked ? "line-through" : "none",
            }}
          >
            <span
              style={{
                color: getIngredientColor(ingredient.name),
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
          hasInFridge && fridgeItem ? (
            <Typography
              variant="caption"
              sx={{
                color: hasEnough ? "success.main" : "warning.main",
              }}
            >
              {hasEnough ? "✓" : "⚠"} {fridgeItem.amount} {fridgeItem.unit} in
              fridge
              {fridgeItem.expiryDate &&
                ` • Expires ${formatDate(fridgeItem.expiryDate)}`}
            </Typography>
          ) : (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Typography variant="caption" color="error">
                Not in fridge
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={onAddToFridge}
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
}
