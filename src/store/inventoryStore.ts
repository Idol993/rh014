import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SKUS } from '@/mock/data';

export interface InventoryItem {
  skuId: string;
  skuName: string;
  unit: string;
  category: string;
  stock: number;
  minStock: number;
  maxStock: number;
  lastUpdated: number;
  source?: string;
  purchaseOrderId?: string;
  batchNo?: string;
  isolatedQty?: number;
  recallOrderId?: string;
}

interface InventoryState {
  items: Record<string, InventoryItem[]>;
  getInventory: (storeId: string) => InventoryItem[];
  receiveStock: (storeId: string, poId: string, items: { skuId: string; skuName: string; unit: string; qty: number; batchNo?: string }[]) => void;
  deductStock: (storeId: string, skuId: string, qty: number) => boolean;
  isolateStock: (storeId: string, skuIds: string[], recallOrderId: string, qty?: number) => void;
  restoreIsolatedStock: (storeId: string, skuIds: string[], recallOrderId: string) => void;
}

function buildInitialInventory(storeId: string): InventoryItem[] {
  const seed = storeId.charCodeAt(1) * 13;
  const cats = ['肉类', '海鲜', '蔬菜', '主食', '调味品', '豆制品', '奶制品', '菌菇', '粮油'];
  return SKUS.map((s, i) => {
    const base = 20 + ((seed + i * 5) % 80);
    return {
      skuId: s.id,
      skuName: s.name,
      unit: s.unit,
      category: cats[i % cats.length],
      stock: Math.round(base * (0.7 + ((seed + i) % 50) / 100) * 10) / 10,
      minStock: Math.round(base * 0.3 * 10) / 10,
      maxStock: Math.round(base * 2 * 10) / 10,
      lastUpdated: Date.now() - (seed + i * 3600) * 1000,
    };
  });
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      items: {},

      getInventory: (storeId) => {
        const all = get().items;
        if (!all[storeId]) {
          const init = buildInitialInventory(storeId);
          set({ items: { ...all, [storeId]: init } });
          return init;
        }
        return all[storeId];
      },

      receiveStock: (storeId, poId, receivedItems) => {
        const all = { ...get().items };
        const inv = [...(all[storeId] || buildInitialInventory(storeId))];
        const now = Date.now();
        for (const it of receivedItems) {
          const idx = inv.findIndex(x => x.skuId === it.skuId);
          if (idx >= 0) {
            inv[idx] = {
              ...inv[idx],
              stock: Math.round((inv[idx].stock + it.qty) * 10) / 10,
              lastUpdated: now,
              source: poId,
              purchaseOrderId: poId,
              batchNo: it.batchNo,
            };
          } else {
            inv.push({
              skuId: it.skuId,
              skuName: it.skuName,
              unit: it.unit,
              category: '其他',
              stock: it.qty,
              minStock: 10,
              maxStock: 200,
              lastUpdated: now,
              source: poId,
              purchaseOrderId: poId,
              batchNo: it.batchNo,
            });
          }
        }
        all[storeId] = inv;
        set({ items: all });
      },

      deductStock: (storeId, skuId, qty) => {
        const all = get().items;
        const inv = all[storeId];
        if (!inv) return false;
        const idx = inv.findIndex(x => x.skuId === skuId);
        if (idx < 0 || inv[idx].stock < qty) return false;
        inv[idx] = { ...inv[idx], stock: Math.round((inv[idx].stock - qty) * 10) / 10, lastUpdated: Date.now() };
        set({ items: { ...all, [storeId]: [...inv] } });
        return true;
      },

      isolateStock: (storeId, skuIds, recallOrderId, qty) => {
        const all = { ...get().items };
        const inv = [...(all[storeId] || buildInitialInventory(storeId))];
        const now = Date.now();
        for (const skuId of skuIds) {
          const idx = inv.findIndex(x => x.skuId === skuId);
          if (idx >= 0) {
            const isolateQty = qty ?? Math.round(inv[idx].stock * 0.5 * 10) / 10;
            inv[idx] = {
              ...inv[idx],
              isolatedQty: Math.round(((inv[idx].isolatedQty || 0) + isolateQty) * 10) / 10,
              recallOrderId,
              lastUpdated: now,
            };
          }
        }
        all[storeId] = inv;
        set({ items: all });
      },

      restoreIsolatedStock: (storeId, skuIds, recallOrderId) => {
        const all = { ...get().items };
        const inv = [...(all[storeId] || [])];
        const now = Date.now();
        for (const skuId of skuIds) {
          const idx = inv.findIndex(x => x.skuId === skuId && x.recallOrderId === recallOrderId);
          if (idx >= 0 && inv[idx].isolatedQty) {
            inv[idx] = {
              ...inv[idx],
              isolatedQty: 0,
              recallOrderId: undefined,
              lastUpdated: now,
            };
          }
        }
        all[storeId] = inv;
        set({ items: all });
      },
    }),
    { name: 'rh-inventory-store' }
  )
);
