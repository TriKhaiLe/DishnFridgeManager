# Codebase Refactoring Strategy

## Refactoring Complete ✅

All 5 phases have been successfully completed. The codebase is now modular, scalable, and well-organized.

---

## Summary of Changes

### Phase 1: Extract Constants & Shared Utilities ✅

- Created `src/constants/colors.ts` - Color palettes (PRESET_COLORS, DEFAULT_COLOR, getRandomColor)
- Created `src/constants/units.ts` - Common units
- Created `src/constants/index.ts` - Barrel export
- Created `src/utils/date.ts` - Date helpers (isExpired, isExpiringSoon, getTomorrowDate, formatDate)
- Updated all components to use centralized constants

### Phase 2: Extract Reusable UI Components ✅

- Created `src/components/common/ColorPicker.tsx` - Reusable color picker
- Created `src/components/common/DeleteConfirmDialog.tsx` - Confirmation dialog
- Created `src/components/common/StatusChip.tsx` - Expiry status indicator
- Created `src/components/common/index.ts` - Barrel export
- Updated FridgeView and TagsView to use common components

### Phase 3: Extract Custom Hooks ✅

- Created `src/hooks/useClientMount.ts` - SSR hydration fix
- Created `src/hooks/useDishFilters.ts` - Filter/sort logic for dishes
- Created `src/hooks/useIngredientCheck.ts` - Ingredient expansion & checkbox state
- Created `src/hooks/useIngredientSync.ts` - Fridge synchronization logic
- Created `src/hooks/index.ts` - Barrel export
- Updated all view components to use hooks

### Phase 4: Decompose DishesView ✅

- **Reduced from 1562 lines to ~240 lines** (85% reduction!)
- Created `src/components/dishes/DishCard.tsx` - Individual dish display
- Created `src/components/dishes/DishFilters.tsx` - Search, filter, sort controls
- Created `src/components/dishes/DishForm.tsx` - Add/edit dish dialog
- Created `src/components/dishes/SuggestionsSection.tsx` - Suggested dishes
- Created `src/components/dishes/IngredientList.tsx` - Ingredient list container
- Created `src/components/dishes/IngredientListItem.tsx` - Individual ingredient item
- Created `src/components/dishes/index.ts` - Barrel export

### Phase 5: Reorganize Folder Structure ✅

```
src/
├── app/                    # Next.js app router
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── common/             # Shared UI components
│   │   ├── ColorPicker.tsx
│   │   ├── DeleteConfirmDialog.tsx
│   │   ├── StatusChip.tsx
│   │   └── index.ts
│   ├── dishes/             # Dish-related components
│   │   ├── DishCard.tsx
│   │   ├── DishFilters.tsx
│   │   ├── DishForm.tsx
│   │   ├── IngredientList.tsx
│   │   ├── IngredientListItem.tsx
│   │   ├── SuggestionsSection.tsx
│   │   └── index.ts
│   ├── fridge/             # Fridge-related components
│   │   ├── FridgeView.tsx
│   │   └── index.ts
│   ├── tags/               # Tag-related components
│   │   ├── TagsView.tsx
│   │   └── index.ts
│   ├── DishesView.tsx      # Main dishes orchestrator
│   └── index.ts            # Main barrel export
├── constants/              # App constants
│   ├── colors.ts
│   ├── index.ts
│   └── units.ts
├── hooks/                  # Custom React hooks
│   ├── index.ts
│   ├── useClientMount.ts
│   ├── useDishFilters.ts
│   ├── useIngredientCheck.ts
│   └── useIngredientSync.ts
├── store/                  # Zustand stores
│   ├── dishStore.ts
│   ├── fridgeStore.ts
│   └── tagStore.ts
├── theme/                  # MUI theme
│   └── theme.ts
├── types/                  # TypeScript types
│   └── index.ts
└── utils/                  # Utility functions
    ├── date.ts
    └── suggestions.ts
```

---

## Testing Checklist

After the refactoring, verify these features work:

### Fridge Tab

- [ ] Add new fridge item with all fields
- [ ] Edit existing fridge item
- [ ] Delete fridge item (with confirmation)
- [ ] Color picker works
- [ ] Expiry status chips display correctly
- [ ] Quick amount adjust (+/-) buttons work

### Tags Tab

- [ ] Add new tag with name and color
- [ ] Edit existing tag
- [ ] Delete tag (with confirmation)
- [ ] Color picker works

### Dishes Tab

- [ ] Add new dish with all fields
- [ ] Edit existing dish
- [ ] Delete dish (with confirmation)
- [ ] Search dishes by name
- [ ] Filter by tags
- [ ] Filter by ingredients
- [ ] Sort by recent/expiring
- [ ] Clear all filters
- [ ] Suggested dishes section shows based on fridge items
- [ ] Expand/collapse ingredients list
- [ ] Ingredient checkboxes work
- [ ] "Add to Fridge" button for missing ingredients
- [ ] Mark as cooked button updates date
- [ ] Image upload works
- [ ] Tags autocomplete with create new

---

## Architecture Benefits

1. **Modular**: Each file has a single responsibility
2. **Scalable**: Easy to add new features in appropriate folders
3. **Readable**: AI agents can quickly understand and extend
4. **Testable**: Logic in hooks is separated from UI
5. **Maintainable**: Changes are isolated to specific components
6. **Type-safe**: Full TypeScript coverage with proper interfaces

- [ ] Phase 2: Extract Reusable UI Components
- [ ] Phase 3: Extract Custom Hooks
- [ ] Phase 4: Decompose DishesView
- [ ] Phase 5: Reorganize Folder Structure

---

## Best Practices Established

### File Naming

- Components: PascalCase (e.g., `DishCard.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useClientMount.ts`)
- Utils/Constants: camelCase (e.g., `colors.ts`, `date.ts`)

### Component Guidelines

- Max ~200 lines per component
- One component per file
- Co-locate related components in feature folders
- Extract repeated JSX into separate components

### State Management

- Zustand stores for global state
- Local useState for UI-only state
- Custom hooks for complex state logic

### Imports

- Use absolute imports with `@/` alias
- Group imports: React → External → Internal → Types
