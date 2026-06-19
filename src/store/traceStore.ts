import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TraceBatch, BatchStatus, TraceStage, RecallOrder, DisposalMethod, RecallStoreProgress } from '@/types';
import { TRACE_BATCHES, STORES } from '@/mock/data';

export interface NewBatchInput {
  batchNo: string;
  skuName: string;
  skuIds: string[];
  supplier: string;
  productionDate: number;
  receivedStores: [string, string];
  purchaseOrderId: string;
  totalQty: number;
}

interface TraceState {
  batches: TraceBatch[];
  recalls: RecallOrder[];
  addBatch: (input: NewBatchInput) => TraceBatch;
  lockBatch: (batchId: string, reason?: string) => void;
  unlockBatch: (batchId: string) => void;
  searchBatches: (kw: string) => TraceBatch[];
  initiateRecall: (batchId: string, reason: string, method: string, storeIds: string[]) => RecallOrder;
  confirmDisposal: (recallId: string, storeId: string, disposalMethod: DisposalMethod, operator: string) => void;
  cancelRecall: (recallId: string) => void;
}

let recallCounter = 0;

export const useTraceStore = create<TraceState>()(
  persist(
    (set, get) => ({
      batches: [...TRACE_BATCHES],
      recalls: [],

      addBatch: (input) => {
        const now = Date.now();
        const timeline = [
          { stage: 'supplier' as TraceStage, timestamp: input.productionDate - 3600 * 1000 * 6, operator: '锦园央厨质检-王工', location: input.supplier, note: '原材料质检合格' },
          { stage: 'kitchen' as TraceStage, timestamp: input.productionDate, operator: '生产组长-李师傅', location: '锦园中央厨房·3号生产线', note: `生产批次 ${input.batchNo}，BOM投料确认`, temperature: 4.2 },
          { stage: 'logistics' as TraceStage, timestamp: input.productionDate + 3600 * 1000 * 8, operator: '冷链司机-张师傅', location: '冷链车·沪A88F22', temperature: 2.8, note: '全程温控，状态正常' },
          { stage: 'store' as TraceStage, timestamp: now, operator: '门店收货', location: input.receivedStores[1], temperature: 3.6, note: `采购单 ${input.purchaseOrderId.toUpperCase()} · 入库 ${input.totalQty.toFixed(1)}kg` },
        ];
        const batch: TraceBatch = {
          id: `tb_${Date.now()}`,
          batchNo: input.batchNo,
          skuName: input.skuName,
          skuIds: input.skuIds,
          supplier: input.supplier,
          productionDate: input.productionDate,
          status: 'normal' as BatchStatus,
          receivedStores: [input.receivedStores],
          timeline,
          totalQty: input.totalQty,
          purchaseOrderId: input.purchaseOrderId,
          qaReport: { status: 'pass', score: 95, items: [{ name: '农残检测', pass: true }, { name: '菌落总数', pass: true }, { name: '包装完好', pass: true }] },
        };
        set(s => ({ batches: [batch, ...s.batches] }));
        return batch;
      },

      lockBatch: (batchId, reason) => {
        set(s => ({
          batches: s.batches.map(b => b.id === batchId ? { ...b, status: 'locked' as BatchStatus, lockReason: reason } : b),
        }));
      },

      unlockBatch: (batchId) => {
        set(s => ({
          batches: s.batches.map(b => b.id === batchId ? { ...b, status: 'normal' as BatchStatus, lockReason: undefined } : b),
        }));
      },

      searchBatches: (kw) => {
        if (!kw.trim()) return get().batches;
        const k = kw.trim().toLowerCase();
        return get().batches.filter(b => {
          const hay = [
            b.batchNo,
            b.skuName,
            b.ingredientName,
            b.supplier,
            b.supplierName,
            b.purchaseOrderId,
            ...(b.skuIds || []),
            ...(b.affectedStores || []),
          ].filter(Boolean).map(s => String(s).toLowerCase());
          return hay.some(h => h.includes(k));
        });
      },

      initiateRecall: (batchId, reason, method, storeIds) => {
        const batch = get().batches.find(b => b.id === batchId);
        if (!batch) throw new Error('Batch not found');
        recallCounter += 1;
        const recallId = `RC${Date.now().toString(36).toUpperCase()}`;
        const stores: RecallStoreProgress[] = storeIds.map(sid => {
          const s = STORES.find(x => x.id === sid);
          return {
            storeId: sid,
            storeName: s ? `${s.city}${s.name}` : sid,
            status: 'pending' as RecallStoreProgress['status'],
          };
        });
        const recall: RecallOrder = {
          id: recallId,
          batchId,
          batchNo: batch.batchNo,
          skuName: batch.skuName || batch.ingredientName || '未知食材',
          reason,
          method,
          stores,
          createdAt: Date.now(),
        };
        const recallNode = {
          stage: 'recall' as TraceStage,
          timestamp: Date.now(),
          operator: '食品安全部',
          location: '总部·食品安全指挥中心',
          note: `发起召回 · 原因: ${reason} · 处置方式: ${method} · 涉及${stores.length}家门店`,
        };
        set(s => ({
          recalls: [recall, ...s.recalls],
          batches: s.batches.map(b => b.id === batchId ? {
            ...b,
            status: 'recalling' as BatchStatus,
            recallOrderId: recallId,
            timeline: [...(b.timeline || b.traceChain || []), recallNode],
          } : b),
        }));
        return recall;
      },

      confirmDisposal: (recallId, storeId, disposalMethod, operator) => {
        const methodLabel: Record<DisposalMethod, string> = {
          scrap: '报废销毁',
          return_kitchen: '退回央厨',
          reinspect_pass: '复检放行',
        };
        set(s => {
          const updatedRecalls = s.recalls.map(r => {
            if (r.id !== recallId) return r;
            const newStores = r.stores.map(st => {
              if (st.storeId !== storeId) return st;
              return { ...st, status: 'confirmed' as RecallStoreProgress['status'], disposalMethod, confirmedAt: Date.now(), confirmedBy: operator };
            });
            return { ...r, stores: newStores };
          });
          const recall = updatedRecalls.find(r => r.id === recallId);
          const allConfirmed = recall && recall.stores.every(st => st.status === 'confirmed');
          const batchId = recall?.batchId;
          const disposalNode = {
            stage: 'disposal' as TraceStage,
            timestamp: Date.now(),
            operator,
            location: recall?.stores.find(st => st.storeId === storeId)?.storeName || storeId,
            note: `门店处置确认: ${methodLabel[disposalMethod]}`,
          };
          const updatedBatches = s.batches.map(b => {
            if (b.id !== batchId) return b;
            return {
              ...b,
              status: allConfirmed ? 'recalled' as BatchStatus : b.status,
              timeline: [...(b.timeline || b.traceChain || []), disposalNode],
            };
          });
          return { recalls: updatedRecalls, batches: updatedBatches };
        });
      },

      cancelRecall: (recallId) => {
        const recall = get().recalls.find(r => r.id === recallId);
        if (!recall) return;
        set(s => ({
          recalls: s.recalls.map(r => r.id === recallId ? { ...r, stores: r.stores.map(st => ({ ...st, status: 'confirmed' as RecallStoreProgress['status'], disposalMethod: 'reinspect_pass' as DisposalMethod, confirmedAt: Date.now(), confirmedBy: '系统自动' })) } : r),
          batches: s.batches.map(b => b.id === recall.batchId ? { ...b, status: 'normal' as BatchStatus, recallOrderId: undefined, lockReason: undefined } : b),
        }));
      },
    }),
    { name: 'rh-trace-store' }
  )
);
