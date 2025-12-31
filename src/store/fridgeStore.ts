import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FridgeItem } from '@/types';

interface FridgeStore {
  items: FridgeItem[];
  addItem: (item: Omit<FridgeItem, 'id' | 'createdAt'>) => void;
  updateItem: (id: string, item: Partial<FridgeItem>) => void;
  deleteItem: (id: string) => void;
  getItem: (id: string) => FridgeItem | undefined;
  getItemByName: (name: string) => FridgeItem | undefined;
  addOrUpdateItem: (item: Omit<FridgeItem, 'id' | 'createdAt'>) => void;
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
      getItemByName: (name) => get().items.find((i) => i.name.toLowerCase() === name.toLowerCase()),
      addOrUpdateItem: (item) => {
        const existingItem = get().items.find(
          (i) => i.name.toLowerCase() === item.name.toLowerCase()
        );
        if (existingItem) {
          // Update existing item's amount
          set((state) => ({
            items: state.items.map((i) =>
              i.id === existingItem.id
                ? { ...i, amount: i.amount + item.amount }
                : i
            ),
          }));
        } else {
          // Add new item
          set((state) => ({
            items: [
              ...state.items,
              {
                ...item,
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
              },
            ],
          }));
        }
      },
    }),
    {
      name: 'fridge-storage',
    }
  )
);
