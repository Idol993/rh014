import { create } from 'zustand';
import type { Order, OrderStatus } from '@/types';
import { buildOrders } from '@/mock/data';

interface OrderState {
  ordersMap: Record<string, Order[]>;
  alertIds: string[];
  lastServed: { orderNo: string; tableNo: string; items: string[] } | null;
  getOrders: (storeId: string) => Order[];
  updateStatus: (storeId: string, orderId: string, status: OrderStatus) => void;
  serve: (storeId: string, orderId: string) => { ok: boolean; order?: Order };
  dismissAlert: (id: string) => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  ordersMap: {},
  alertIds: [],
  lastServed: null,

  getOrders: (storeId) => {
    const map = get().ordersMap;
    if (!map[storeId]) {
      const orders = buildOrders(storeId);
      set({ ordersMap: { ...map, [storeId]: orders } });
      return orders;
    }
    return map[storeId];
  },

  updateStatus: (storeId, orderId, status) => {
    const { ordersMap } = get();
    const orders = (ordersMap[storeId] || []).map(o =>
      o.id === orderId ? { ...o, status } : o
    );
    set({ ordersMap: { ...ordersMap, [storeId]: orders } });
  },

  serve: (storeId, orderId) => {
    const { ordersMap } = get();
    const orders = ordersMap[storeId] || [];
    const order = orders.find(o => o.id === orderId);
    if (!order) return { ok: false };
    const next = orders.map(o => (o.id === orderId ? { ...o, status: 'served' as OrderStatus } : o));
    set({
      ordersMap: { ...ordersMap, [storeId]: next },
      lastServed: {
        orderNo: order.orderNo,
        tableNo: order.tableNo,
        items: order.items.map(it => it.dishName),
      },
    });
    return { ok: true, order };
  },

  dismissAlert: (id) => set(s => ({ alertIds: s.alertIds.filter(x => x !== id) })),
}));
