import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FridgeItem } from '@/types';

interface FridgeStore {
  items: FridgeItem[];
  addItem: (item: Omit<FridgeItem, 'id' | 'createdAt'>) => void;
  updateItem: (id: string, item: Partial<FridgeItem>) => void;
  deleteItem: (id: string) => void;
  getItem: (id: string) => FridgeItem | undefined;
}

export const useFridgeStore = create<FridgeStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => ({
          items: [
            ...state.items,
            {
              ...item,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
          ],
        })),
      updateItem: (id, item) =>
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, ...item } : i)),
        })),
      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),
      getItem: (id) => get().items.find((i) => i.id === id),
    }),
    {
      name: 'fridge-storage',
    }
  )
);
