# Fridge & Dish Manager PWA - Project Instructions

## Project Overview

A Progressive Web App for managing refrigerator items and dishes with smart dish suggestions.

## Tech Stack

- Next.js 15.3.8 with App Router
- React 18.3.1
- TypeScript 5
- Material-UI (@mui)
- Zustand for state management
- @ducanh2912/next-pwa for PWA support
- ESLint

## Features

1. **Manage fridge items** (amount, expiry date)
2. **Manage dishes** (ingredients, images, cooking instructions, tags, last cooked date)
3. **Manage dish tags**
4. **Suggest dishes** based on available fridge items (default screen)
5. **Ingredient auto-sync**: When adding ingredients to dishes:
   - Choose from existing fridge items (with quantity display)
   - New ingredients are automatically added to fridge with tomorrow's expiry date
6. **Advanced search & filter**:
   - Search dishes by name
   - Filter by tags (multiple selection)
   - Filter by ingredients (multiple selection)
   - Sort by latest cooked date
   - Sort by ingredients expiring soon
   - Clear all filters with one click
7. **Track cooking**: Mark dishes as cooked to update last cooked date

## Project Status

- [x] Create copilot-instructions.md file
- [x] Get project setup information
- [x] Scaffold Next.js project
- [x] Install dependencies (package.json created)
- [x] Configure PWA (next.config.ts with PWA setup)
- [x] Create application structure (all components, stores, and utilities)
- [ ] Install npm packages (run `npm install` to install dependencies)
- [ ] Build and verify project (run `npm run dev` to start development server)

## Next Steps

1. Run `npm install` to install all dependencies
2. Run `npm run dev` to start the development server
3. Open http://localhost:3000 in your browser
