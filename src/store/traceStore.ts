import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TraceBatch, BatchStatus, TraceStage } from '@/types';
import { TRACE_BATCHES } from '@/mock/data';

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
  addBatch: (input: NewBatchInput) => TraceBatch;
  lockBatch: (batchId: string, reason?: string) => void;
  unlockBatch: (batchId: string) => void;
  searchBatches: (kw: string) => TraceBatch[];
}

export const useTraceStore = create<TraceState>()(
  persist(
    (set, get) => ({
      batches: [...TRACE_BATCHES],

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
    }),
    { name: 'rh-trace-store' }
  )
);
