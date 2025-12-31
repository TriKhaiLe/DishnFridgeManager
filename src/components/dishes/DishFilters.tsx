"use client";

import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Autocomplete,
  Chip,
  Button,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { DishTag } from "@/types";
import { SortOption } from "@/hooks";

interface DishFiltersProps {
  searchQuery: string;
  selectedTagFilters: string[];
  selectedIngredientFilters: string[];
  sortBy: SortOption;
  tags: DishTag[];
  ingredientNames: string[];
  hasActiveFilters: boolean;
  onSearchChange: (query: string) => void;
  onTagFiltersChange: (tags: string[]) => void;
  onIngredientFiltersChange: (ingredients: string[]) => void;
  onSortChange: (sort: SortOption) => void;
  onClearAll: () => void;
}

export default function DishFilters({
  searchQuery,
  selectedTagFilters,
  selectedIngredientFilters,
  sortBy,
  tags,
  ingredientNames,
  hasActiveFilters,
  onSearchChange,
  onTagFiltersChange,
  onIngredientFiltersChange,
  onSortChange,
  onClearAll,
}: DishFiltersProps) {
  return (
    <Box sx={{ mb: 3 }}>
      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Search dishes by name..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: searchQuery && (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => onSearchChange("")}>
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

      {/* Filter and Sort Controls */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
        {/* Tag Filter */}
        <FormControl sx={{ flex: 1, minWidth: 200 }}>
          <InputLabel>Filter by Tags</InputLabel>
          <Select
            multiple
            value={selectedTagFilters}
            onChange={(e) => onTagFiltersChange(e.target.value as string[])}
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
            options={ingredientNames}
            value={selectedIngredientFilters}
            onChange={(_, newValue) => onIngredientFiltersChange(newValue)}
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
            onChange={(e) => onSortChange(e.target.value as SortOption)}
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
              onDelete={() => onSearchChange("")}
            />
          )}
          {selectedTagFilters.length > 0 && (
            <Chip
              label={`${selectedTagFilters.length} tag${
                selectedTagFilters.length > 1 ? "s" : ""
              }`}
              size="small"
              onDelete={() => onTagFiltersChange([])}
            />
          )}
          {selectedIngredientFilters.length > 0 && (
            <Chip
              label={`${selectedIngredientFilters.length} ingredient${
                selectedIngredientFilters.length > 1 ? "s" : ""
              }`}
              size="small"
              onDelete={() => onIngredientFiltersChange([])}
            />
          )}
          {sortBy !== "none" && (
            <Chip
              label={`Sort: ${
                sortBy === "recent" ? "Latest Cooked" : "Expiring Soon"
              }`}
              size="small"
              onDelete={() => onSortChange("none")}
            />
          )}
          <Button size="small" onClick={onClearAll} startIcon={<ClearIcon />}>
            Clear All
          </Button>
        </Box>
      )}
    </Box>
  );
}
