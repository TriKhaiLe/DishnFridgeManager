# Fridge & Dish Manager - Features Documentation

## Overview

A Progressive Web App for managing refrigerator items and dishes with smart dish suggestions, ingredient color coding, and mobile-optimized UI.

## Core Features

### 1. Fridge Management

- Add, edit, and delete fridge items
- Track item amounts with custom units (kg, g, pieces, etc.)
- Set expiry dates for each item
- **Color coding**: Assign colors to each ingredient for visual organization
- Color picker with 15 preset colors
- Ingredient names display in their assigned colors throughout the app
- Quick amount adjustment (+/- buttons)
- Status indicators (Fresh, Expiring Soon, Expired)
- Auto-sync: New ingredients from dishes are automatically added to fridge

### 2. Dish Management

- Create and manage dishes with:
  - Name and description
  - Cooking instructions
  - Image upload with preview
  - Multiple tags
  - Ingredient list with amounts and units
  - Last cooked date tracking
  - **Expandable ingredient lists** with checkboxes
  - **Mobile-responsive ingredient input** with collapsible cards

#### Ingredient Features in Dishes

- **Color-coded ingredient names**: Ingredients display in their fridge-assigned colors
- **Checkboxes**: Mark ingredients as prepared/obtained while cooking
- **Expand/Collapse**: Click "Show/Hide Ingredients" to view detailed ingredient list
- **Quick "Add to Fridge"**: Button appears for ingredients not in fridge
- **Status indicators**:
  - ✓ Green: Enough in fridge
  - ⚠ Orange: In fridge but not enough
  - Red: Not in fridge
- **Smooth animations**: Collapsible sections with smooth transitions

### 3. Ingredient Auto-Sync & Color Management

When adding ingredients to dishes:

- **Autocomplete suggestions** show existing fridge items with quantities
- **Color display**: Ingredient names appear in their assigned colors
- **Visual feedback**: Shows whether ingredient is from fridge or will be added
- **Quick add button**: Click to instantly add ingredient to fridge from dropdown
- **Smart sync**: New ingredients automatically added to fridge with:
  - Name: User-entered value
  - Amount: From dish recipe (or default 1 pcs for quick add)
  - Unit: From dish recipe (or default "pcs" for quick add)
  - Expiry date: Tomorrow (default)
  - Color: Random color assignment from preset palette

### 4. Advanced Search & Filter

When adding ingredients to dishes:

- **Autocomplete suggestions** show existing fridge items with quantities
- **Visual feedback**: Shows whether ingredient is from fridge or will be added
- **Smart sync**: New ingredients automatically added to fridge with:
  - Name: User-entered value
  - Amount: From dish recipe
  - Unit: From dish recipe
  - Expiry date: Tomorrow (default)

### 4. Advanced Search & Filter

#### Search

- **By name**: Real-time search across dish names
- Search box with clear button

#### Filter

- **By tags**: Multi-select tag filter
- **By ingredients**: Multi-select ingredient filter
- Filters work together (AND logic)

#### Sort

- **Latest Cooked**: Shows recently cooked dishes first
- **Ingredients Expiring Soon**: Prioritizes dishes with ingredients nearing expiry
- **None**: Original order (creation date)

#### Filter Management

- Active filters display as chips with individual remove buttons
- "Clear All" button to reset all filters at once
- Empty state message when no matches found

### 5. Smart Dish Suggestions

- Automatically suggests dishes based on available fridge items
- Shows match percentage (ingredients available vs. total)
- Visual progress bar for ingredient availability
- Prioritizes dishes with highest match percentage
- Displays top 3 suggestions prominently
- **Expandable ingredient lists**: Same checkbox functionality as "All Dishes" section
- **Color-coded ingredients**: Visual consistency across all views
- **Quick add missing ingredients**: Add button for ingredients not in fridge

### 6. Tag System

- Create custom tags with random colors
- Tag dishes for organization (e.g., "Breakfast", "Vegetarian", "Quick")
- Auto-complete with create option
- Visual tag chips throughout the app

### 7. Cooking Tracker

- **Mark as Cooked** button on each dish card
- Updates last cooked date to current date/time
- Shows last cooked date in dish cards
- Used for "Latest Cooked" sorting

## User Interface

### Mobile Optimization

- **Responsive ingredient input**: On mobile, ingredient fields stack vertically in collapsible cards
- **Touch-friendly**: Larger tap targets and optimized spacing
- **Collapsible ingredient editor**:
  - Collapsed view: Shows ingredient summary (name, amount, unit) with "Click to edit" hint
  - Expanded view: Full editing interface with smooth slide-in animation
  - Rotating expand/collapse icon for visual feedback
- **Card-based layout**: Each ingredient in its own card on mobile for better organization

### Dishes Screen Layout

1. **Header**: Title + Add Dish button
2. **Suggestions Section**:
   - Top 3 suggested dishes (if fridge has items)
   - Expandable ingredient lists with checkboxes
   - Color-coded ingredient names
   - Quick add buttons
3. **Search & Filter Bar**: All search/filter/sort controls
4. **Active Filters**: Visual display of current filters
5. **Dish Grid**: Filtered and sorted dish cards

### Dish Card Components

- Dish image (if uploaded)
- Dish name
- Ingredient count
- Last cooked date (if available)
- Tag chips (color-coded)
- **Show/Hide Ingredients** button with expand icon
- **Expandable ingredient list**:
  - Checkboxes to mark ingredients as prepared
  - Color-coded ingredient names
  - Amount and unit display
  - Fridge status (in stock, amount, expiry date)
  - Quick "Add to Fridge" button for missing ingredients
- Action buttons:
  - **Cook** (restaurant icon): Mark as cooked
  - **Edit** (pencil icon): Edit dish details
  - **Delete** (trash icon): Delete dish

### Add/Edit Dish Dialog

- Dish name input
- Image upload with preview and remove option
- Cooking instructions (multiline textarea)
- Tag selector (autocomplete with create)
- **Collapsible ingredient editor**:
  - **Collapsed state**: Summary display with colored ingredient name
  - **Expanded state**: Full editing interface
  - **Smooth animations**: Slide transitions with rotating expand icon
  - Name autocomplete:
    - Shows existing fridge items with colored names
    - Displays quantity if item exists in fridge
    - Quick "Add to Fridge" button for new ingredients
  - Amount input (numeric)
  - Unit input (text)
  - Delete button (disabled if only one ingredient)
  - Add ingredient button
- Helper text shows if ingredient exists in fridge (green "Will be added to fridge")

## Data Flow

### Adding a Dish

1. User clicks "Add Dish"
2. Fills in dish details
3. Selects/types ingredient names
   - Autocomplete shows existing fridge items
   - Shows quantity if item exists in fridge
4. On save:
   - Dish is created
   - New ingredients auto-added to fridge
   - Dialog closes

### Searching/Filtering

1. User types in search box → Instant filter by name
2. User selects tags → Filter to dishes with ALL selected tags
3. User selects ingredients → Filter to dishes with ALL selected ingredients
4. User selects sort → Reorder results
5. Combined filters work together

### Marking as Cooked

1. User clicks restaurant icon
2. Dish's lastCookedDate updated to now
3. If "Latest Cooked" sort is active, dish moves to top
4. Last cooked date displays on card

## Technical Implementation

### State Management (Zustand)

- **dishStore**: Manages all dishes
- **fridgeStore**: Manages fridge items, includes addOrUpdateItem for sync
- **tagStore**: Manages tags

### Key Components

- **DishesView**: Main dishes screen with search/filter/sort
- **FridgeView**: Fridge items management
- **TagsView**: Tag management
- *color: string // Hex color code for visual identification
  *SuggestionsView\*\*: Smart suggestions algorithm

### Data Models

```typescript
Dish {
  id: string
  name: string
  ingredients: DishIngredient[]
  image?: string
  instructions: string
  tags: string[]
  createdAt: string
  lastCookedDate?: string
}

DishIngredient {
  name: string
  amount: number
  unit: string
}

FridgeItem {
  id: string
  name: string
  amount: number
  unit: string
  expiryDate: string
  createdAt: string
}
```

## Future Enhancements (Potential)

- Shopping list generation from missing ingredients
- Meal planning calendar
- Nutritional information tracking
- Recipe sharing
- Barcode scanning for fridge items
- Multiple fridge support
- Import/export recipes
- Voice input for adding items
- Smart notifications for expiring items

## Recent Updates

### December 2025

- ✅ Added ingredient color coding system
- ✅ Implemented color picker in fridge item management (15 preset colors)
- ✅ Color-coded ingredient names throughout the app
- ✅ Added checkboxes for ingredient tracking in dish views
- ✅ Made ingredient input fields mobile-responsive with collapsible cards
- ✅ Added expandable ingredient lists in "Suggested for You" section
- ✅ Implemented quick "Add to Fridge" buttons in ingredient dropdowns
- ✅ Smooth expand/collapse animations with rotating icons
- ✅ Improved mobile UX with card-based ingredient editor
- ✅ Visual status indicators for ingredient availability
- Portion scaling for recipes
