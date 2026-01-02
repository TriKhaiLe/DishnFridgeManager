# Fridge & Dish Manager PWA - Project Instructions

## Project Overview

A Progressive Web App for managing refrigerator items and dishes with smart dish suggestions, ingredient color coding, and mobile-optimized UI.

## Tech Stack

- Next.js 15.3.8 with App Router
- React 18.3.1
- TypeScript 5
- Material-UI (@mui)
- Zustand for state management
- @ducanh2912/next-pwa for PWA support
- ESLint

## Code Structure & Patterns

### State Management

- **Zustand stores** with persist middleware in `src/store/`
  - `useFridgeStore`: Manages fridge items (name, amount, unit, expiryDate, color)
  - `useDishStore`: Manages dishes (name, description, ingredients, tags, image, lastCooked)
  - `useTagStore`: Manages tags with color assignments
- All stores use localStorage persistence
- Store pattern: `create<StoreInterface>()(persist((set) => ({ ... }), { name: 'store-name' }))`

### Component Organization

- **Feature-based structure** under `src/components/`
  - `fridge/`: Fridge-specific components
  - `dishes/`: Dish management components
  - `tags/`: Tag management components
  - `common/`: Reusable UI components (ColorPicker, DeleteConfirmDialog, StatusChip)
- All component folders have `index.ts` for clean imports
- Use barrel exports: `export { Component } from './Component'`

### Key Features & Patterns

#### Color Coding System

- Ingredients have assigned colors from `constants/colors.ts` (15 preset colors)
- Colors are stored in fridge items and displayed consistently across the app
- Use `ColorPicker` component for color selection
- Ingredient names should display in their assigned colors throughout the UI

#### Ingredient Auto-Sync

- When adding ingredients to dishes, they auto-sync to fridge store
- Use `useIngredientSync` hook for synchronization logic
- New ingredients from dishes automatically appear in fridge

#### Mobile-First Design

- All forms and lists are mobile-responsive
- Use Material-UI breakpoints: `theme.breakpoints.down('sm')`
- Collapsible sections for better mobile UX (ingredient lists, filters)
- Touch-friendly buttons and spacing

### Custom Hooks

- `useClientMount`: Prevents hydration issues with localStorage
- `useDishFilters`: Manages dish filtering logic
- `useIngredientCheck`: Checks ingredient availability in fridge
- `useIngredientSync`: Syncs ingredients between dishes and fridge

### Constants

- `constants/colors.ts`: Predefined color palette for ingredients/tags
- `constants/units.ts`: Available measurement units (kg, g, pieces, etc.)
- Export through `constants/index.ts`

### Utilities

- `utils/date.ts`: Date formatting and expiry status logic
- `utils/suggestions.ts`: Dish suggestion algorithm based on available ingredients

### Types

- Centralized in `src/types/index.ts`
- Main types: `FridgeItem`, `Dish`, `Ingredient`, `Tag`, `Unit`

## Development Guidelines

### Code Quality

- **Always update or create tests** when modifying code (Unit/Component tests)
- Use TypeScript strictly - no `any` types
- Follow ESLint rules
- Use descriptive variable/function names

### File Organization

- Context/summary files in `/docs` folder for fast context loading
- Update `/docs` files when features or structure changes
- Reference most relevant context files to avoid overwhelming context

### Testing

- If tests fail repeatedly, summarize reasons for user review
- Don't proceed with broken tests - pause for guidance

### Decision Points

- **Pause (not stop)** when important decisions are needed
- Provide clear options/suggestions
- Let user choose approach via terminal commands or selections

### PWA Considerations

- Service worker in `public/sw.js`
- Manifest in `public/manifest.json`
- Test offline functionality
- Ensure localStorage works with PWA lifecycle

## Common Workflows

### Adding New Features

1. Update types in `src/types/index.ts` if needed
2. Update relevant Zustand store
3. Create/modify components
4. Add custom hooks if complex logic needed
5. Update documentation in `/docs`
6. Write/update tests

### Working with State

- Import stores: `import { useFridgeStore } from '@/store'`
- Access state: `const items = useFridgeStore((state) => state.items)`
- Call actions: `const addItem = useFridgeStore((state) => state.addItem)`

### Styling

- Use Material-UI's `sx` prop for component styling
- Reference theme: `theme.palette.primary.main`, `theme.spacing(2)`
- Consistent spacing using theme.spacing()
- Mobile breakpoints: `{ xs: 12, sm: 6, md: 4 }` for Grid

## Key Features Summary

1. **Fridge Management**: Add/edit items, track expiry, color coding, status indicators
2. **Dish Management**: Create dishes with ingredients, tags, images, cooking instructions
3. **Smart Suggestions**: Algorithm suggests dishes based on available ingredients
4. **Tag System**: Organize dishes with colored tags
5. **Color Coding**: Visual organization with 15 preset colors for ingredients
6. **Auto-Sync**: Ingredients automatically sync between dishes and fridge
7. **Status Indicators**: Visual feedback (Fresh, Expiring, Expired, Available, etc.)

## Important Notes

- This is a client-side PWA (no backend/API)
- All data persists in localStorage via Zustand persist middleware
- Mobile-first design approach
- Color consistency across all ingredient displays
- Smooth animations for better UX (Material-UI transitions)
