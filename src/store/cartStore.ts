import { create } from 'zustand';
import type { Dish, OrderItem } from '@/types';

interface CartItem extends OrderItem {
  image: string;
  category: string;
}

interface CartState {
  items: CartItem[];
  tableNo: string;
  addDish: (dish: Dish, qty?: number) => void;
  removeDish: (dishId: string) => void;
  updateQty: (dishId: string, qty: number) => void;
  setTable: (no: string) => void;
  clear: () => void;
  totalQty: () => number;
  totalAmount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  tableNo: 'A03',

  addDish: (dish, qty = 1) => {
    const { items } = get();
    const idx = items.findIndex(i => i.dishId === dish.id);
    if (idx >= 0) {
      const next = [...items];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
      set({ items: next });
    } else {
      set({
        items: [
          ...items,
          {
            dishId: dish.id,
            dishName: dish.name,
            quantity: qty,
            price: dish.price,
            cookTime: dish.cookTime,
            image: dish.image,
            category: dish.category,
          },
        ],
      });
    }
  },

  removeDish: (dishId) => set(s => ({ items: s.items.filter(i => i.dishId !== dishId) })),

  updateQty: (dishId, qty) => {
    if (qty <= 0) {
      set(s => ({ items: s.items.filter(i => i.dishId !== dishId) }));
      return;
    }
    set(s => ({
      items: s.items.map(i => (i.dishId === dishId ? { ...i, quantity: qty } : i)),
    }));
  },

  setTable: (no) => set({ tableNo: no }),
  clear: () => set({ items: [] }),

  totalQty: () => get().items.reduce((s, i) => s + i.quantity, 0),
  totalAmount: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
}));
