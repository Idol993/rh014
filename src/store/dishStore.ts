import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Dish } from '@/types';
import { DISHES } from '@/mock/data';

interface DishState {
  dishes: Dish[];
  getDish: (id: string) => Dish | undefined;
  decrementStock: (dishId: string, qty: number) => boolean;
  incrementStock: (dishId: string, qty: number) => void;
  canAddToCart: (dishId: string, qty: number, currentInCart: number) => { ok: boolean; available: number };
  resetStock: () => void;
}

export const useDishStore = create<DishState>()(
  persist(
    (set, get) => ({
      dishes: [...DISHES],

      getDish: (id) => get().dishes.find(d => d.id === id),

      decrementStock: (dishId, qty) => {
        const dish = get().dishes.find(d => d.id === dishId);
        if (!dish || dish.stock < qty) return false;
        set(s => ({
          dishes: s.dishes.map(d => d.id === dishId ? { ...d, stock: Math.max(0, d.stock - qty) } : d),
        }));
        return true;
      },

      incrementStock: (dishId, qty) => {
        set(s => ({
          dishes: s.dishes.map(d => d.id === dishId ? { ...d, stock: d.stock + qty } : d),
        }));
      },

      canAddToCart: (dishId, qty, currentInCart) => {
        const dish = get().dishes.find(d => d.id === dishId);
        if (!dish) return { ok: false, available: 0 };
        const available = Math.max(0, dish.stock - currentInCart);
        return { ok: qty <= available, available };
      },

      resetStock: () => set({ dishes: [...DISHES] }),
    }),
    { name: 'rh-dish-store' }
  )
);
