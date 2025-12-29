"use client";

import { useMemo, useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Chip,
  LinearProgress,
  Alert,
} from "@mui/material";
import { useDishStore } from "@/store/dishStore";
import { useFridgeStore } from "@/store/fridgeStore";
import { useTagStore } from "@/store/tagStore";
import { getSuggestedDishes } from "@/utils/suggestions";

export default function SuggestionsView() {
  const [isMounted, setIsMounted] = useState(false);
  const dishes = useDishStore((state) => state.dishes);
  const fridgeItems = useFridgeStore((state) => state.items);
  const tags = useTagStore((state) => state.tags);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const suggestedDishes = useMemo(
    () => getSuggestedDishes(dishes, fridgeItems),
    [dishes, fridgeItems]
  );

  const getTagColor = (tagId: string) => {
    const tag = tags.find((t) => t.id === tagId);
    return tag?.color || "#cccccc";
  };

  if (!isMounted) {
    return null;
  }

  if (dishes.length === 0) {
    return (
      <Alert severity="info">
        No dishes available. Add some dishes to get suggestions!
      </Alert>
    );
  }

  if (fridgeItems.length === 0) {
    return (
      <Alert severity="warning">
        Your fridge is empty! Add items to get dish suggestions.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Suggested Dishes
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Based on {fridgeItems.length} items in your fridge
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {suggestedDishes.map((dish) => (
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
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography variant="h6" fontWeight="bold">
                  {dish.name}
                </Typography>
                <Chip
                  label={`${dish.matchPercentage}%`}
                  color={
                    dish.matchPercentage >= 70
                      ? "success"
                      : dish.matchPercentage >= 40
                      ? "warning"
                      : "default"
                  }
                  size="small"
                />
              </Box>

              <LinearProgress
                variant="determinate"
                value={dish.matchPercentage}
                sx={{ mb: 2, height: 8, borderRadius: 1 }}
                color={
                  dish.matchPercentage >= 70
                    ? "success"
                    : dish.matchPercentage >= 40
                    ? "warning"
                    : "inherit"
                }
              />

              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Available: {dish.availableIngredients.length} | Missing:{" "}
                  {dish.missingIngredients.length}
                </Typography>
              </Box>

              {dish.tags.length > 0 && (
                <Box
                  sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mb: 1 }}
                >
                  {dish.tags.map((tagId) => {
                    const tag = tags.find((t) => t.id === tagId);
                    return tag ? (
                      <Chip
                        key={tagId}
                        label={tag.name}
                        size="small"
                        sx={{
                          backgroundColor: getTagColor(tagId),
                          color: "white",
                        }}
                      />
                    ) : null;
                  })}
                </Box>
              )}

              {dish.missingIngredients.length > 0 && (
                <Typography variant="caption" color="error">
                  Missing: {dish.missingIngredients.join(", ")}
                </Typography>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}
