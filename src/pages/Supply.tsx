import { useMemo, useState } from 'react';
import {
  Truck, Package, Factory, Warehouse, Refrigerator, Send, CheckCircle2, ArrowRight, TrendingUp, Clock, AlertTriangle, ChefHat, MapPin, Thermometer, ScanLine, Plus, Minus, Sparkles, FileText, Archive, Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useInventoryStore } from '@/store/inventoryStore';
import { buildPurchaseOrders, STORES } from '@/mock/data';
import { purchaseStatusMap, formatCurrency, formatAgo, formatDateTime } from '@/utils/formatters';
import type { PurchaseOrder, PurchaseStatus } from '@/types';
import { pushToast } from '@/components/Topbar';
import { useTraceStore } from '@/store/traceStore';

const STEPS: { key: PurchaseStatus; label: string; icon: React.ComponentType<any> }[] = [
  { key: 'draft', label: '待审核', icon: FileText },
  { key: 'submitted', label: '已提交', icon: Send },
  { key: 'producing', label: '生产中', icon: Factory },
  { key: 'shipping', label: '冷链运输', icon: Refrigerator },
  { key: 'received', label: '已收货', icon: Warehouse },
];

let batchCounter = 200;
function genBatchNo() {
  batchCounter += 1;
  return `B${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(batchCounter).padStart(4, '0')}`;
}

export default function Supply() {
  const { user } = useAuthStore();
  const storeId = user?.storeId ?? 's01';
  const storeName = user?.storeName ?? STORES[0].name;
  const [activeTab, setActiveTab] = useState<'suggest' | 'orders' | 'kitchen' | 'logistics' | 'inventory'>('suggest');
  const [orders, setOrders] = useState<PurchaseOrder[]>(() => buildPurchaseOrders(storeId, storeName));
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [invKw, setInvKw] = useState('');
  const receiveStock = useInventoryStore(s => s.receiveStock);
  const inventory = useInventoryStore(s => s.getInventory(storeId));
  const addTraceBatch = useTraceStore(s => s.addBatch);

  const draftOrder = orders.find(o => o.status === 'draft');
  const selectedOrder = useMemo(
    () => selectedOrderId ? orders.find(o => o.id === selectedOrderId) ?? null : null,
    [selectedOrderId, orders]
  );

  const kpi = useMemo(() => {
    const nonDraft = orders.filter(o => o.status !== 'draft');
    const items = nonDraft.reduce((s, o) => s + o.items.length, 0);
    const pending = orders.filter(o => ['draft', 'submitted', 'producing', 'shipping'].includes(o.status)).length;
    const cost = orders.reduce((s, o) => s + o.totalCost, 0);
    return { items, pending, accuracy: 94, cost };
  }, [orders]);

  const submitPO = (id: string) => {
    setOrders(list => list.map(o => o.id === id ? { ...o, status: 'submitted', submittedAt: Date.now() } : o));
    pushToast({
      type: 'success',
      title: '📤 采购单已提交',
      desc: '中央厨房已收到要货申请，预计 30 分钟内排产',
    });
  };

  const updateQty = (orderId: string, skuId: string, delta: number) => {
    setOrders(list => list.map(o => {
      if (o.id !== orderId) return o;
      const newItems = o.items.map(it => {
        if (it.skuId !== skuId) return it;
        const base = it.actualQty > 0 ? it.actualQty : it.suggestedQty;
        const newQty = Math.max(0, Math.round((base + delta) * 10) / 10);
        return { ...it, actualQty: newQty };
      });
      const newTotal = newItems.reduce((s, it) => s + (it.actualQty > 0 ? it.actualQty : it.suggestedQty) * it.cost, 0);
      return { ...o, items: newItems, totalCost: Math.round(newTotal) };
    }));
  };

  const confirmReceived = (id: string) => {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    const batchNo = genBatchNo();
    const received = order.items.map(it => ({
      skuId: it.skuId,
      skuName: it.skuName,
      unit: it.unit,
      qty: it.actualQty > 0 ? it.actualQty : it.suggestedQty,
      batchNo,
    }));
    receiveStock(storeId, order.id, received);
    addTraceBatch({
      batchNo,
      skuName: received.map(r => r.skuName).slice(0, 3).join('、') + (received.length > 3 ? `等${received.length}项` : ''),
      skuIds: received.map(r => r.skuId),
      supplier: '中央厨房·锦园食品加工中心',
      productionDate: Date.now() - 3600 * 1000 * 24,
      receivedStores: [storeId, storeName],
      purchaseOrderId: order.id,
      totalQty: received.reduce((s, r) => s + r.qty, 0),
    });
    setOrders(list => list.map(o => o.id === id ? { ...o, status: 'received', receivedAt: Date.now() } : o));
    pushToast({
      type: 'success',
      title: '📦 已确认收货',
      desc: `批次 ${batchNo} · ${received.length}项SKU已入库，溯源链已生成`,
    });
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap gap-2 border-b border-ink-200 dark:border-ink-800">
        {[
          { k: 'suggest', label: '智能要货', icon: Sparkles, badge: draftOrder ? `${draftOrder.items.length}项` : null },
          { k: 'orders', label: '采购单管理', icon: FileText, badge: `${orders.filter(o => o.status !== 'draft').length}单` },
          { k: 'kitchen', label: '中央厨房', icon: Factory },
          { k: 'logistics', label: '冷链调度', icon: Truck },
          { k: 'inventory', label: '门店库存', icon: Archive, badge: `${inventory.filter(i => i.stock <= i.minStock).length}预警` },
        ].map((t, i) => (
          <button
            key={t.k}
            onClick={() => setActiveTab(t.k as any)}
            className={cn(
              'px-5 py-3 -mb-px border-b-2 text-sm font-medium flex items-center gap-2 transition-all',
              activeTab === t.k
                ? 'text-accent-600 border-accent-500'
                : 'text-ink-500 border-transparent hover:text-ink-800 dark:hover:text-white'
            )}
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <t.icon size={15} />
            {t.label}
            {t.badge && <span className="chip-accent !text-[10px]">{t.badge}</span>}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Package, label: 'SKU总数', value: kpi.items, suffix: '项', tone: 'text-brand-600 bg-brand-50', sub: '覆盖全品类食材' },
          { icon: Clock, label: '处理中订单', value: kpi.pending, suffix: '单', tone: 'text-warning-600 bg-warning-50', sub: '其中 1 单即将超时' },
          { icon: TrendingUp, label: '预测准确率', value: kpi.accuracy + '%', suffix: '', tone: 'text-success-600 bg-success-50', sub: '较上周 +3.2%' },
          { icon: FileText, label: '本周采购额', value: formatCurrency(kpi.cost), suffix: '', tone: 'text-accent-600 bg-accent-50', sub: '环比 -4.8%' },
        ].map((it, i) => (
          <div key={i} className="card card-hover p-5 animate-fade-in-up stagger-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-ink-500 uppercase tracking-wider">{it.label}</div>
                <div className="mt-2">
                  <span className="font-display text-3xl font-bold">{it.value}</span>
                  <span className="text-sm text-ink-400 ml-1">{it.suffix}</span>
                </div>
                <div className="mt-2 text-xs text-ink-500">{it.sub}</div>
              </div>
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', it.tone)}>
                <it.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {activeTab === 'suggest' && draftOrder && (
        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-ink-100 dark:border-ink-800 bg-gradient-to-r from-accent-50/80 via-brand-50/40 to-white dark:from-accent-500/10">
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="section-title !text-lg">AI 智能要货建议</h3>
                    <span className="chip-accent flex items-center gap-1"><Sparkles size={11} /> 基于近 30 天销量 + 损耗模型</span>
                  </div>
                  <p className="text-xs text-ink-500 mt-1">
                    单号 {draftOrder.id} · {storeName} · 生成于 {formatAgo(draftOrder.suggestedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-secondary !text-xs !py-2">导出Excel</button>
                  <button onClick={() => submitPO(draftOrder.id)} className="btn-primary !py-2 gap-1.5">
                    <Send size={14} /> 提交至央厨
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[520px]">
              <table className="w-full text-sm">
                <thead className="bg-ink-50/80 sticky top-0 z-10">
                  <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                    <th className="text-left px-5 py-3 font-medium">食材名称</th>
                    <th className="text-center px-5 py-3 font-medium">单位</th>
                    <th className="text-right px-5 py-3 font-medium">7日均量</th>
                    <th className="text-right px-5 py-3 font-medium">建议要货</th>
                    <th className="text-right px-5 py-3 font-medium">实际确认</th>
                    <th className="text-right px-5 py-3 font-medium">单价</th>
                    <th className="text-right px-5 py-3 font-medium">小计</th>
                    <th className="text-center px-5 py-3 font-medium">损耗系数</th>
                  </tr>
                </thead>
                <tbody>
                  {draftOrder.items.map((it, i) => {
                    const displayQty = it.actualQty > 0 ? it.actualQty : it.suggestedQty;
                    const diff = displayQty - it.suggestedQty;
                    const pct = it.suggestedQty > 0 ? (displayQty / it.suggestedQty) : 1;
                    return (
                      <tr key={it.skuId} className="border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-ink-50 flex items-center justify-center text-lg">
                              {['🥩', '🥗', '🌾', '🍋', '🥚', '🧀', '🫐', '🍞'][i % 8]}
                            </div>
                            <div className="font-medium text-ink-800 dark:text-ink-100">{it.skuName}</div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center text-ink-500">{it.unit}</td>
                        <td className="px-5 py-3.5 text-right text-ink-500 font-mono">{it.historyAvgQty}</td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="font-semibold text-brand-600 font-mono">{it.suggestedQty}</div>
                          <div className="text-[10px] text-ink-400 mt-0.5">+{((it.suggestedQty / it.historyAvgQty - 1) * 100).toFixed(0)}% vs 均量</div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2 bg-ink-50 rounded-lg px-2 py-1">
                            <button onClick={() => updateQty(draftOrder.id, it.skuId, -1)} className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-ink-500 hover:bg-ink-100">
                              <Minus size={12} />
                            </button>
                            <span className={cn('font-mono font-bold w-14 text-center', Math.abs(diff) > 0.01 && diff > 0 ? 'text-success-600' : Math.abs(diff) > 0.01 && diff < 0 ? 'text-warning-600' : 'text-ink-800')}>
                              {it.actualQty || it.suggestedQty}
                            </span>
                            <button onClick={() => updateQty(draftOrder.id, it.skuId, 1)} className="w-6 h-6 rounded-md bg-accent-gradient text-white flex items-center justify-center">
                              <Plus size={12} />
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right text-ink-600">¥{it.cost}</td>
                        <td className="px-5 py-3.5 text-right font-semibold">¥{Math.round((it.actualQty || it.suggestedQty) * it.cost)}</td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="relative h-2 w-24 mx-auto rounded-full bg-ink-100 overflow-hidden">
                            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-success-400 to-warning-400"
                              style={{ width: `${Math.min(100, pct * 100)}%` }} />
                          </div>
                          <div className="text-[10px] text-ink-400 mt-1">{(1 + (i % 5) * 0.03).toFixed(2)}x</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="sticky bottom-0 bg-white dark:bg-ink-900 border-t-2 border-brand-200/60">
                  <tr>
                    <td colSpan={4} className="px-5 py-4 text-right font-semibold">合计</td>
                    <td className="px-5 py-4 text-right text-sm text-ink-500">建议值: ¥{Math.round(draftOrder.items.reduce((s, i) => s + i.suggestedQty * i.cost, 0))}</td>
                    <td />
                    <td className="px-5 py-4 text-right">
                      <span className="font-display text-2xl font-bold text-accent-600">¥{draftOrder.totalCost}</span>
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="section-title !text-lg mb-4">采购单状态流转</h3>
            <div className="grid grid-cols-5 gap-2 mb-6">
              {STEPS.map((s, i) => {
                const n = orders.filter(o => purchaseStatusMap[o.status].step >= i && purchaseStatusMap[o.status].step < 5).length;
                return (
                  <div key={s.key} className="flex items-center gap-2">
                    <div className={cn(
                      'flex-1 rounded-xl p-3 border transition-colors',
                      i <= 4 ? 'bg-brand-50 border-brand-100' : 'bg-ink-50 border-ink-100'
                    )}>
                      <div className="flex items-center gap-2 mb-1">
                        <s.icon size={14} className={i <= 4 ? 'text-brand-500' : 'text-ink-400'} />
                        <span className={cn('text-xs font-semibold', i <= 4 ? 'text-brand-700' : 'text-ink-500')}>{s.label}</span>
                      </div>
                      <div className="text-xl font-display font-bold">{n}</div>
                    </div>
                    {i < STEPS.length - 1 && <ArrowRight size={16} className="text-ink-300 shrink-0" />}
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              {orders.filter(o => o.status !== 'draft').map(o => {
                const meta = purchaseStatusMap[o.status];
                return (
                  <div key={o.id} className="rounded-2xl border border-ink-100 dark:border-ink-800 p-5 hover:shadow-card-hover transition-all">
                    <div className="flex flex-wrap gap-4 items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-display text-lg font-bold text-ink-900 dark:text-white">{o.id.toUpperCase()}</h4>
                          <span className={cn(meta.chip)}>{meta.label}</span>
                          {o.status === 'shipping' && <span className="chip-info flex items-center gap-1"><Thermometer size={11} /> -16°C 冷链中</span>}
                        </div>
                        <div className="text-xs text-ink-500 mt-1.5">
                          {o.storeName} · 生成于 {formatAgo(o.suggestedAt)}
                          {o.submittedAt && <> · 提交于 {formatDateTime(o.submittedAt)}</>}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-ink-400">总金额</div>
                        <div className="font-display text-2xl font-bold text-accent-600">{formatCurrency(o.totalCost)}</div>
                      </div>
                    </div>

                    <div className="relative mb-4">
                      <div className="absolute top-4 left-4 right-4 h-1 bg-ink-100 rounded-full" />
                      <div className="relative flex justify-between">
                        {STEPS.map((s, i) => {
                          const done = meta.step >= i;
                          const active = meta.step === i;
                          return (
                            <div key={s.key} className="flex flex-col items-center gap-2 flex-1 relative z-10">
                              <div className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors',
                                done && !active ? 'bg-success-500 border-success-500 text-white' :
                                active ? 'bg-white border-accent-500 text-accent-500 shadow-glow animate-pulse-soft' :
                                'bg-white border-ink-200 text-ink-300'
                              )}>
                                {done && !active ? <CheckCircle2 size={16} /> : <span className="text-xs font-bold">{i + 1}</span>}
                              </div>
                              <span className={cn('text-[11px]', active ? 'text-accent-600 font-semibold' : done ? 'text-success-600' : 'text-ink-400')}>{s.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-ink-100 dark:border-ink-800 flex flex-wrap gap-3 items-center justify-between">
                      <div className="flex gap-4 text-xs text-ink-500 flex-wrap">
                        <span className="flex items-center gap-1"><Package size={12} /> {o.items.length} 项SKU</span>
                        {o.etaAt && <span className="flex items-center gap-1"><Clock size={12} /> 预计 {o.status === 'shipping' ? `${Math.floor((o.etaAt - Date.now()) / 3600000)}小时后` : formatDateTime(o.etaAt)}</span>}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setSelectedOrderId(o.id)} className="btn-secondary !text-xs !py-1.5">查看详情</button>
                        {o.status === 'shipping' && (
                          <button onClick={() => confirmReceived(o.id)} className="btn-primary !text-xs !py-1.5 gap-1">
                            <ScanLine size={12} /> 扫码收货
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'kitchen' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title !text-lg flex items-center gap-2"><Factory size={18} className="text-accent-500" /> 中央厨房 · 今日排产</h3>
              <span className="chip-info">12:30 更新</span>
            </div>
            <div className="space-y-3">
              {[
                { name: '精品红烧肉预制包', store: 9, qty: 864, prog: 68, eta: '14:30' },
                { name: '鲍汁熬制 · 50斤装', store: 7, qty: 280, prog: 92, eta: '12:15' },
                { name: '虾籽面汤料包', store: 12, qty: 2200, prog: 45, eta: '16:00' },
                { name: '广式烧鹅 · 现制', store: 8, qty: 128, prog: 78, eta: '13:45' },
                { name: '榴莲酥起酥半成品', store: 6, qty: 960, prog: 18, eta: '17:20' },
              ].map((t, i) => (
                <div key={i} className="rounded-xl p-4 border border-ink-100 hover:bg-ink-50/60 transition-colors">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-accent-100 to-brand-100 flex items-center justify-center text-xl">🍳</div>
                      <div>
                        <div className="font-semibold text-ink-800">{t.name}</div>
                        <div className="text-[11px] text-ink-500 mt-0.5">配送至 {t.store} 家门店 · {t.qty.toLocaleString()} 份</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-display font-bold text-brand-600">{t.prog}%</div>
                      <div className="text-[11px] text-ink-400 mt-0.5 flex items-center gap-1 justify-end"><Clock size={10} /> 完成 {t.eta}</div>
                    </div>
                  </div>
                  <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent-400 to-brand-400 transition-all"
                      style={{ width: `${t.prog}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="section-title !text-lg mb-3 flex items-center gap-2"><ChefHat size={18} className="text-warning-500" /> BOM配方管理</h3>
              <div className="space-y-2.5 text-sm">
                {[
                  { n: '秘制红烧肉', items: 14, rate: 98.2 },
                  { n: '广式烧鹅', items: 9, rate: 95.6 },
                  { n: '葱烧海参', items: 17, rate: 99.1 },
                  { n: '避风塘料', items: 8, rate: 96.8 },
                ].map((r, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-ink-50/70 hover:bg-ink-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-ink-800 truncate">{r.n}</div>
                      <div className="text-[11px] text-ink-500">{r.items}种原料 · 出品率 {r.rate}%</div>
                    </div>
                    <button className="btn-ghost !text-xs !p-1.5">打开</button>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5 border-l-4 border-l-warning-400">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-warning-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-ink-800">生产预警</div>
                  <p className="text-xs text-ink-500 mt-1">红烧肉预制包所需"李派林喼汁"库存告急（仅余 3 瓶），请及时补充</p>
                  <button className="mt-3 btn-primary !py-1.5 !text-xs">立即采购</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logistics' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card p-5 lg:col-span-2 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title !text-lg flex items-center gap-2"><Truck size={18} className="text-brand-500" /> 冷链物流 · 在途追踪</h3>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse-soft" /> 2 车在途
                <span className="w-2 h-2 rounded-full bg-brand-400 ml-2" /> 3 车待发
              </div>
            </div>
            <div className="space-y-4">
              {[
                { plate: '沪A·D88261', route: '上海总仓 → 华东6店', status: '配送中', temp: -16.8, prog: 65, eta: '14:45', items: 286 },
                { plate: '粤A·N77203', route: '广州分仓 → 华南4店', status: '装车中', temp: null, prog: 22, eta: '13:10 发车', items: 174 },
                { plate: '京A·K33910', route: '济南仓 → 华北5店', status: '签收完成', temp: -17.2, prog: 100, eta: '11:20', items: 212 },
              ].map((r, i) => (
                <div key={i} className="rounded-xl border border-ink-100 p-4">
                  <div className="flex flex-wrap gap-4 items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-400 flex items-center justify-center text-white text-xl shadow-md">
                        🚛
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-ink-800">{r.plate}</div>
                          <span className={cn(
                            r.status === '配送中' ? 'chip-info' : r.status === '装车中' ? 'chip-warning' : 'chip-success'
                          )}>{r.status}</span>
                          {r.temp !== null && <span className="chip-accent flex items-center gap-0.5"><Thermometer size={10} /> {r.temp}°C</span>}
                        </div>
                        <div className="text-xs text-ink-500 mt-0.5 flex items-center gap-1.5">
                          <MapPin size={11} /> {r.route}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-ink-400">预计</div>
                      <div className="font-bold text-ink-800">{r.eta}</div>
                    </div>
                  </div>
                  <div className="h-2 bg-ink-100 rounded-full overflow-hidden mb-2">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 via-accent-400 to-success-400"
                      style={{ width: `${r.prog}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-ink-500">
                    <span>进度 {r.prog}%</span>
                    <span>{r.items} 箱 · 冷藏标准</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="section-title !text-lg mb-4 flex items-center gap-2"><Warehouse size={18} className="text-success-500" /> 智能路线规划</h3>
            <div className="space-y-3 text-sm">
              {[
                { r: '上海线', d: '286km', st: 6, cost: 2480, save: 12.6 },
                { r: '广深线', d: '196km', st: 4, cost: 1980, save: 15.2 },
                { r: '京津线', d: '240km', st: 5, cost: 2240, save: 9.8 },
                { r: '成渝线', d: '360km', st: 3, cost: 2880, save: 11.3 },
              ].map((r, i) => (
                <div key={i} className="rounded-xl p-3 bg-ink-50/70">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="font-semibold text-ink-800 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-brand-500 text-white text-xs flex items-center justify-center">{i + 1}</span>
                      {r.r}
                    </div>
                    <span className="text-xs chip-success">省 {r.save}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] text-ink-500 mt-1.5">
                    <div>里程: <b className="text-ink-700">{r.d}</b></div>
                    <div>门店: <b className="text-ink-700">{r.st}家</b></div>
                    <div>成本: <b className="text-accent-600">¥{r.cost}</b></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 border border-brand-100/80">
              <div className="flex items-start gap-2.5">
                <Sparkles size={16} className="text-accent-500 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-ink-800">本月路线优化</div>
                  <div className="text-xs text-ink-500 mt-0.5">AI共优化 <b className="text-success-600">28</b> 条线路，节省冷链费用 <b className="text-accent-600">¥36,480</b></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="grid grid-cols-5 gap-3">
            <div className="card p-4">
              <div className="text-[11px] text-ink-500 mb-1">SKU 总数</div>
              <div className="font-display text-xl font-bold text-ink-800">{inventory.length}</div>
            </div>
            <div className="card p-4">
              <div className="text-[11px] text-ink-500 mb-1">库存总值</div>
              <div className="font-display text-xl font-bold text-accent-600">
                {formatCurrency(Math.round(inventory.reduce((s, i) => s + i.stock * 12, 0)))}
              </div>
            </div>
            <div className="card p-4">
              <div className="text-[11px] text-ink-500 mb-1">安全库存</div>
              <div className="font-display text-xl font-bold text-success-600">
                {inventory.filter(i => (i.stock - (i.isolatedQty || 0)) > i.minStock).length}
              </div>
            </div>
            <div className="card p-4 border-l-4 border-l-danger-500">
              <div className="text-[11px] text-danger-500 mb-1 flex items-center gap-1">
                <AlertTriangle size={11} /> 库存预警
              </div>
              <div className="font-display text-xl font-bold text-danger-600">
                {inventory.filter(i => (i.stock - (i.isolatedQty || 0)) <= i.minStock).length}
              </div>
            </div>
            <div className="card p-4 border-l-4 border-l-warning-500">
              <div className="text-[11px] text-warning-600 mb-1 flex items-center gap-1">
                <AlertTriangle size={11} /> 召回隔离
              </div>
              <div className="font-display text-xl font-bold text-warning-600">
                {inventory.filter(i => (i.isolatedQty || 0) > 0).length}
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="p-4 flex flex-wrap gap-3 items-center justify-between border-b border-ink-100 dark:border-ink-800">
              <div>
                <h3 className="font-semibold text-ink-800 flex items-center gap-2"><Archive size={16} className="text-brand-500" /> 当前门店库存</h3>
                <p className="text-xs text-ink-400 mt-0.5">收货后自动入库 · 低于安全库存自动触发预警 · 召回隔离量单独标注</p>
              </div>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input value={invKw} onChange={e => setInvKw(e.target.value)} placeholder="搜索食材/SKU" className="input !py-2 !w-56 pl-8 !text-sm" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-ink-50/80 sticky top-0">
                  <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                    <th className="text-left px-4 py-2.5 font-medium">食材</th>
                    <th className="text-left px-3 py-2.5 font-medium">分类</th>
                    <th className="text-right px-3 py-2.5 font-medium">总库存</th>
                    <th className="text-right px-3 py-2.5 font-medium">隔离量</th>
                    <th className="text-right px-3 py-2.5 font-medium">可用量</th>
                    <th className="text-right px-3 py-2.5 font-medium">安全库存</th>
                    <th className="text-right px-3 py-2.5 font-medium">库存水位</th>
                    <th className="text-left px-3 py-2.5 font-medium">状态</th>
                    <th className="text-left px-4 py-2.5 font-medium">最近入库</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory
                    .filter(i => !invKw.trim() || i.skuName.toLowerCase().includes(invKw.trim().toLowerCase()))
                    .sort((a, b) => {
                      if ((a.isolatedQty || 0) > 0 && !(b.isolatedQty || 0)) return -1;
                      if (!(a.isolatedQty || 0) && (b.isolatedQty || 0) > 0) return 1;
                      return (a.stock / a.maxStock) - (b.stock / b.maxStock);
                    })
                    .map((it, i) => {
                      const ratio = Math.min(1, it.stock / Math.max(1, it.maxStock));
                      const available = Math.max(0, Math.round((it.stock - (it.isolatedQty || 0)) * 10) / 10);
                      const warn = available <= it.minStock;
                      const low = !warn && available <= it.minStock * 1.5;
                      const isolated = (it.isolatedQty || 0) > 0;
                      return (
                        <tr key={it.skuId} className={cn(
                          'border-t border-ink-100 dark:border-ink-800 transition-colors',
                          isolated && 'bg-warning-50/30',
                          warn && !isolated && 'bg-danger-50/40',
                        )}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className={cn(
                                'w-8 h-8 rounded-lg flex items-center justify-center text-base',
                                isolated ? 'bg-warning-100' : 'bg-ink-50'
                              )}>
                                {['🥩', '🥗', '🌾', '🍋', '🥚', '🧀', '🫐', '🍞', '🌶️', '🥕', '🧄', '🍄'][i % 12]}
                              </div>
                              <div>
                                <div className="font-semibold text-ink-800 text-sm flex items-center gap-1.5">
                                  {it.skuName}
                                  {isolated && <span className="chip-warning !text-[9px] !py-0">隔离中</span>}
                                </div>
                                <div className="text-[10px] text-ink-400 mt-0.5 font-mono">{it.skuId.toUpperCase()}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="chip-info !text-[10px]">{it.category}</span>
                          </td>
                          <td className="px-3 py-3 text-right font-mono text-sm text-ink-700">
                            {it.stock} {it.unit}
                          </td>
                          <td className="px-3 py-3 text-right">
                            {isolated ? (
                              <span className="font-mono font-bold text-sm text-warning-600">{it.isolatedQty} {it.unit}</span>
                            ) : (
                              <span className="text-ink-300 text-sm">-</span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <span className={cn('font-mono font-bold text-sm', warn ? 'text-danger-600' : low ? 'text-warning-600' : 'text-ink-800')}>
                              {available} {it.unit}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right text-ink-500 font-mono text-sm">{it.minStock} {it.unit}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="w-24 h-2 bg-ink-100 rounded-full overflow-hidden">
                                <div className={cn(
                                  'h-full rounded-full transition-all',
                                  warn ? 'bg-danger-500' : low ? 'bg-warning-500' : 'bg-success-500'
                                )} style={{ width: `${Math.max(5, ratio * 100)}%` }} />
                              </div>
                              <span className="text-[10px] text-ink-500 font-mono w-10 text-right">{Math.round(ratio * 100)}%</span>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            {isolated ? (
                              <span className="chip-warning !text-[10px] inline-flex items-center gap-1">
                                <AlertTriangle size={10} /> 召回隔离
                              </span>
                            ) : warn ? (
                              <span className="chip-danger !text-[10px] inline-flex items-center gap-1">
                                <AlertTriangle size={10} /> 低于安全线
                              </span>
                            ) : low ? (
                              <span className="chip-warning !text-[10px]">即将预警</span>
                            ) : (
                              <span className="chip-success !text-[10px]">正常</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs text-ink-500">
                              {it.recallOrderId ? (
                                <>
                                  <div className="text-[11px] text-warning-600 font-mono flex items-center gap-1">
                                    <AlertTriangle size={10} /> {it.recallOrderId}
                                  </div>
                                  {it.batchNo && <div className="text-[10px] text-brand-500">批次 {it.batchNo}</div>}
                                  <div className="text-[10px] text-ink-400 mt-0.5">{formatAgo(it.lastUpdated)}</div>
                                </>
                              ) : it.purchaseOrderId ? (
                                <>
                                  <div className="text-[11px] text-ink-600 font-mono">{it.purchaseOrderId.toUpperCase()}</div>
                                  {it.batchNo && <div className="text-[10px] text-brand-500">批次 {it.batchNo}</div>}
                                  <div className="text-[10px] text-ink-400 mt-0.5">{formatAgo(it.lastUpdated)}</div>
                                </>
                              ) : (
                                <span className="text-[11px] text-ink-400">{formatAgo(it.lastUpdated)}</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/55 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedOrderId(null)}>
          <div className="w-full max-w-2xl card overflow-hidden animate-fade-in-up max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-ink-100 dark:border-ink-800 flex items-center justify-between bg-gradient-to-r from-brand-50/80 to-accent-50/50">
              <div>
                <h3 className="section-title !text-lg flex items-center gap-2">
                  <FileText size={18} className="text-brand-500" />
                  采购单详情
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">
                  {selectedOrder.id.toUpperCase()} · {selectedOrder.storeName}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={cn(purchaseStatusMap[selectedOrder.status].chip, 'text-sm')}>
                  {purchaseStatusMap[selectedOrder.status].label}
                </span>
                <button onClick={() => setSelectedOrderId(null)} className="w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center text-ink-500 hover:bg-ink-200">
                  ✕
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl p-3 bg-ink-50/80 text-center">
                  <div className="text-[11px] text-ink-500">SKU 数量</div>
                  <div className="font-display text-xl font-bold text-ink-800 mt-1">{selectedOrder.items.length} 项</div>
                </div>
                <div className="rounded-xl p-3 bg-ink-50/80 text-center">
                  <div className="text-[11px] text-ink-500">总金额</div>
                  <div className="font-display text-xl font-bold text-accent-600 mt-1">{formatCurrency(selectedOrder.totalCost)}</div>
                </div>
                <div className="rounded-xl p-3 bg-ink-50/80 text-center">
                  <div className="text-[11px] text-ink-500">生成时间</div>
                  <div className="text-sm font-semibold text-ink-700 mt-1">{formatDateTime(selectedOrder.suggestedAt)}</div>
                </div>
              </div>

              {selectedOrder.submittedAt && (
                <div className="rounded-xl p-3 bg-success-50/60 border border-success-200 text-sm">
                  <div className="flex items-center gap-2 text-success-700 font-medium">
                    <CheckCircle2 size={15} /> 已提交至中央厨房
                  </div>
                  <div className="text-xs text-success-600 mt-0.5">提交时间：{formatDateTime(selectedOrder.submittedAt)}</div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-semibold text-ink-800 mb-2.5 flex items-center gap-2">
                  <Package size={14} className="text-brand-500" />
                  商品明细
                  <span className="text-xs text-ink-400 font-normal ml-auto">共 {selectedOrder.items.reduce((s, i) => s + (i.actualQty > 0 ? i.actualQty : i.suggestedQty), 0).toFixed(1)} {selectedOrder.items[0]?.unit || 'kg'}</span>
                </h4>
                <div className="rounded-xl border border-ink-100 dark:border-ink-800 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-ink-50/80">
                      <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                        <th className="text-left px-4 py-2.5 font-medium">食材</th>
                        <th className="text-center px-3 py-2.5 font-medium">单位</th>
                        <th className="text-right px-3 py-2.5 font-medium">建议量</th>
                        <th className="text-right px-3 py-2.5 font-medium">确认量</th>
                        <th className="text-right px-3 py-2.5 font-medium">单价</th>
                        <th className="text-right px-4 py-2.5 font-medium">小计</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((it, i) => {
                        const qty = it.actualQty > 0 ? it.actualQty : it.suggestedQty;
                        const diff = it.actualQty > 0 ? it.actualQty - it.suggestedQty : 0;
                        return (
                          <tr key={it.skuId} className="border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/40">
                            <td className="px-4 py-2.5">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-ink-50 flex items-center justify-center text-base">
                                  {['🥩', '🥗', '🌾', '🍋', '🥚', '🧀', '🫐', '🍞'][i % 8]}
                                </div>
                                <span className="font-medium text-ink-800 dark:text-ink-100 text-sm">{it.skuName}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 text-center text-ink-500 text-xs">{it.unit}</td>
                            <td className="px-3 py-2.5 text-right text-ink-500 font-mono text-sm">{it.suggestedQty}</td>
                            <td className="px-3 py-2.5 text-right">
                              <span className={cn(
                                'font-mono font-bold text-sm',
                                diff > 0.01 ? 'text-success-600' : diff < -0.01 ? 'text-warning-600' : 'text-ink-800'
                              )}>{qty}</span>
                              {Math.abs(diff) > 0.01 && (
                                <span className={cn('text-[10px] ml-1', diff > 0 ? 'text-success-500' : 'text-warning-500')}>
                                  ({diff > 0 ? '+' : ''}{diff.toFixed(1)})
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right text-ink-600 text-sm">¥{it.cost}</td>
                            <td className="px-4 py-2.5 text-right font-semibold text-ink-800 text-sm">¥{Math.round(qty * it.cost)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-ink-50/60 border-t-2 border-brand-200/50">
                      <tr>
                        <td colSpan={4} className="px-4 py-3 text-right text-sm text-ink-600">合计</td>
                        <td className="px-3 py-3 text-right text-xs text-ink-400">
                          建议 ¥{Math.round(selectedOrder.items.reduce((s, i) => s + i.suggestedQty * i.cost, 0))}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="font-display text-xl font-bold text-accent-600">{formatCurrency(selectedOrder.totalCost)}</span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="relative py-2">
                <div className="absolute top-1/2 left-0 right-0 h-px bg-ink-100" />
                <div className="relative flex justify-between">
                  {STEPS.map((s, i) => {
                    const meta = purchaseStatusMap[selectedOrder.status];
                    const done = meta.step >= i;
                    const active = meta.step === i;
                    return (
                      <div key={s.key} className="flex flex-col items-center gap-1.5 flex-1 relative z-10">
                        <div className={cn(
                          'w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors',
                          done && !active ? 'bg-success-500 border-success-500 text-white' :
                          active ? 'bg-white border-accent-500 text-accent-500 shadow-glow animate-pulse-soft' :
                          'bg-white border-ink-200 text-ink-300'
                        )}>
                          {done && !active ? <CheckCircle2 size={16} /> : <s.icon size={14} />}
                        </div>
                        <span className={cn('text-[10px]', active ? 'text-accent-600 font-semibold' : done ? 'text-success-600' : 'text-ink-400')}>{s.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-ink-100 dark:border-ink-800 bg-ink-50/40 flex gap-2 justify-end">
              <button onClick={() => setSelectedOrderId(null)} className="btn-secondary !text-xs !py-2">关闭</button>
              {selectedOrder.status === 'shipping' && (
                <button onClick={() => { confirmReceived(selectedOrder.id); setSelectedOrderId(null); }} className="btn-primary !text-xs !py-2 gap-1">
                  <ScanLine size={12} /> 确认收货
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
