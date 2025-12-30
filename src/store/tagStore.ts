import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DishTag } from '@/types';

interface TagStore {
  tags: DishTag[];
  addTag: (tag: Omit<DishTag, 'id'>) => string;
  updateTag: (id: string, tag: Partial<DishTag>) => void;
  deleteTag: (id: string) => void;
  getTag: (id: string) => DishTag | undefined;
}

export const useTagStore = create<TagStore>()(
  persist(
    (set, get) => ({
      tags: [
        { id: '1', name: 'Breakfast', color: '#FF6B6B' },
        { id: '2', name: 'Lunch', color: '#4ECDC4' },
        { id: '3', name: 'Dinner', color: '#45B7D1' },
        { id: '4', name: 'Dessert', color: '#FFA07A' },
        { id: '5', name: 'Quick', color: '#98D8C8' },
      ],
      addTag: (tag) => {
        const id = crypto.randomUUID();
        set((state) => ({
          tags: [...state.tags, { ...tag, id }],
        }));
        return id;
      },
      updateTag: (id, tag) =>
        set((state) => ({
          tags: state.tags.map((t) => (t.id === id ? { ...t, ...tag } : t)),
        })),
      deleteTag: (id) =>
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id),
        })),
      getTag: (id) => get().tags.find((t) => t.id === id),
    }),
    {
      name: 'tag-storage',
    }
  )
);
