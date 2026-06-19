import { create } from 'zustand';
import type { Order, OrderStatus, OrderItem } from '@/types';
import { buildOrders } from '@/mock/data';

interface OrderState {
  ordersMap: Record<string, Order[]>;
  alertIds: string[];
  lastServed: { orderNo: string; tableNo: string; items: string[] } | null;
  newOrderFlash: string | null;
  getOrders: (storeId: string) => Order[];
  updateStatus: (storeId: string, orderId: string, status: OrderStatus) => void;
  serve: (storeId: string, orderId: string) => { ok: boolean; order?: Order };
  dismissAlert: (id: string) => void;
  addOrder: (storeId: string, data: { tableNo: string; items: OrderItem[]; totalAmount: number }) => Order;
  clearNewOrderFlash: () => void;
}

let orderCounter = 1000;

export const useOrderStore = create<OrderState>((set, get) => ({
  ordersMap: {},
  alertIds: [],
  lastServed: null,
  newOrderFlash: null,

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
    const now = Date.now();
    const orders = (ordersMap[storeId] || []).map(o =>
      o.id === orderId
        ? { ...o, status, statusTimeline: { ...(o.statusTimeline || { [o.status]: o.createdAt }), [status]: now } }
        : o
    );
    set({ ordersMap: { ...ordersMap, [storeId]: orders } });
  },

  serve: (storeId, orderId) => {
    const { ordersMap } = get();
    const orders = ordersMap[storeId] || [];
    const order = orders.find(o => o.id === orderId);
    if (!order) return { ok: false };
    const now = Date.now();
    const next = orders.map(o => (o.id === orderId ? {
      ...o,
      status: 'served' as OrderStatus,
      servedAt: now,
      statusTimeline: { ...(o.statusTimeline || { [o.status]: o.createdAt }), served: now },
    } : o));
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

  addOrder: (storeId, data) => {
    const { ordersMap } = get();
    const existing = ordersMap[storeId] || [];
    const maxCook = Math.max(...data.items.map(i => i.cookTime), 10);
    orderCounter += 1;
    const now = Date.now();
    const newOrder: Order = {
      id: `o_${orderCounter}`,
      orderNo: `D${String(orderCounter).slice(-4)}`,
      storeId,
      tableNo: data.tableNo,
      items: data.items,
      status: 'pending',
      totalAmount: data.totalAmount,
      createdAt: now,
      shouldServeAt: now + maxCook * 60 * 1000,
      priority: 99,
      statusTimeline: { pending: now },
      finalAmount: data.totalAmount,
    };
    set({
      ordersMap: { ...ordersMap, [storeId]: [newOrder, ...existing] },
      newOrderFlash: newOrder.id,
    });
    setTimeout(() => {
      if (get().newOrderFlash === newOrder.id) {
        set({ newOrderFlash: null });
      }
    }, 3000);
    return newOrder;
  },

  clearNewOrderFlash: () => set({ newOrderFlash: null }),
}));
