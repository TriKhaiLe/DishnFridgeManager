# Fridge & Dish Manager PWA

A Progressive Web App for managing refrigerator items and getting smart dish suggestions based on available ingredients.

## Features

- 📦 **Fridge Management**: Track items with amounts and expiry dates
- 🍳 **Dish Library**: Store recipes with ingredients, images, and cooking instructions
- 🏷️ **Tag System**: Organize dishes with customizable tags
- 💡 **Smart Suggestions**: Get dish recommendations based on available fridge items
- � **Advanced Search & Filter**: Search by name, filter by tags/ingredients, sort by cook date or expiring ingredients
- 🔄 **Auto-Sync Ingredients**: New dish ingredients automatically added to fridge with expiry dates
- 📅 **Cooking Tracker**: Mark dishes as cooked to track last cooked date
- 📱 **PWA Support**: Install and use offline as a mobile app

For detailed features documentation, see [docs/features.md](docs/features.md).

## Tech Stack

- **Next.js 15.3.8** - React framework with App Router
- **React 18.3.1** - UI library
- **TypeScript 5** - Type safety
- **Material-UI** - Component library
- **Zustand** - State management with persistence
- **@ducanh2912/next-pwa** - Progressive Web App support

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun package manager

### Installation

1. Install dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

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

## Usage

### Managing Fridge Items

1. Navigate to the "Fridge" tab
2. Click "Add Item" to add new items
3. Enter item name, amount, unit, and expiry date
4. Items are color-coded: Fresh (green), Expiring Soon (yellow), Expired (red)

### Creating Dishes

1. Go to the "Dishes" tab
2. Click "Add Dish" to create a new recipe
3. Add dish name, ingredients, cooking instructions, and tags
4. Optionally add an image URL

### Using Dish Tags

1. Visit the "Tags" tab
2. Create custom tags with colors to categorize dishes
3. Use tags when creating or editing dishes

### Getting Suggestions

1. The "Suggestions" tab shows all dishes ranked by ingredient availability
2. Dishes with higher match percentages use more of your available ingredients
3. See which ingredients you have and which are missing

## PWA Installation

On mobile devices or desktop browsers:

1. Visit the app in your browser
2. Look for the "Install" or "Add to Home Screen" prompt
3. Follow the installation steps
4. Access the app from your home screen or app drawer

## Data Persistence

All data is stored locally in your browser using Zustand's persist middleware. Your fridge items, dishes, and tags will be saved automatically and persist across sessions.

## License

MIT
