import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Dish } from '@/types';

interface DishStore {
  dishes: Dish[];
  addDish: (dish: Omit<Dish, 'id' | 'createdAt'>) => void;
  updateDish: (id: string, dish: Partial<Dish>) => void;
  deleteDish: (id: string) => void;
  getDish: (id: string) => Dish | undefined;
}

export const useDishStore = create<DishStore>()(
  persist(
    (set, get) => ({
      dishes: [],
      addDish: (dish) =>
        set((state) => ({
          dishes: [
            ...state.dishes,
            {
              ...dish,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      updateDish: (id, dish) =>
        set((state) => ({
          dishes: state.dishes.map((d) => (d.id === id ? { ...d, ...dish } : d)),
        })),
      deleteDish: (id) =>
        set((state) => ({
          dishes: state.dishes.filter((d) => d.id !== id),
        })),
      getDish: (id) => get().dishes.find((d) => d.id === id),
    }),
    {
      name: 'dish-storage',
    }
  )
);
