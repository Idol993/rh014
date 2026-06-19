import { useMemo, useState } from 'react';
import {
  ShieldCheck, Search, Lock, Unlock, AlertTriangle, Factory, Truck, Store as StoreIcon, Package, FileCheck, Clock, CheckCircle2, AlertCircle, XCircle, MapPin, User, Thermometer, ChevronRight, ScanLine, RefreshCw, FileText, AlertOctagon, RotateCcw, Trash2, ArrowLeftRight, ClipboardCheck, X,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { cn } from '@/lib/utils';
import { useTraceStore } from '@/store/traceStore';
import { useInventoryStore } from '@/store/inventoryStore';
import { STORES } from '@/mock/data';
import { batchStatusMap, traceStageMap, formatDateTime, formatAgo } from '@/utils/formatters';
import type { TraceBatch, TraceStage, DisposalMethod, RecallOrder } from '@/types';
import { pushToast } from '@/components/Topbar';

const PIE_COLORS = ['#10B981', '#EF4444', '#F59E0B', '#6366F1'];

function getBatchName(b: TraceBatch): string {
  return b.skuName || b.ingredientName || '未知食材';
}

function getSupplierName(b: TraceBatch): string {
  return b.supplier || b.supplierName || '未知供应商';
}

function getTimeline(b: TraceBatch) {
  const tl = b.timeline || b.traceChain || [];
  return tl.map(t => ({
    stage: t.stage,
    ts: t.timestamp,
    operator: t.operator,
    location: t.location,
    note: t.note,
    temp: t.temperature,
  }));
}

function getAffectedStoreNames(b: TraceBatch): string[] {
  if (b.receivedStores && b.receivedStores.length > 0) {
    return b.receivedStores.map(([, name]) => name);
  }
  if (b.affectedStores) {
    return b.affectedStores.map(id => STORES.find(s => s.id === id)?.city || id);
  }
  return [];
}

const DISPOSAL_LABELS: Record<DisposalMethod, { label: string; icon: string; color: string }> = {
  scrap: { label: '报废销毁', icon: '🗑️', color: 'text-danger-600' },
  return_kitchen: { label: '退回央厨', icon: '↩️', color: 'text-warning-600' },
  reinspect_pass: { label: '复检放行', icon: '✅', color: 'text-success-600' },
};

export default function Trace() {
  const batches = useTraceStore(s => s.batches);
  const recalls = useTraceStore(s => s.recalls);
  const lockBatch = useTraceStore(s => s.lockBatch);
  const unlockBatch = useTraceStore(s => s.unlockBatch);
  const searchBatches = useTraceStore(s => s.searchBatches);
  const initiateRecall = useTraceStore(s => s.initiateRecall);
  const confirmDisposal = useTraceStore(s => s.confirmDisposal);
  const cancelRecall = useTraceStore(s => s.cancelRecall);
  const isolateStock = useInventoryStore(s => s.isolateStock);
  const restoreIsolatedStock = useInventoryStore(s => s.restoreIsolatedStock);
  const [kw, setKw] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'normal' | 'locked' | 'recalling' | 'recalled'>('all');
  const [selected, setSelected] = useState<TraceBatch | null>(null);
  const [showRecallForm, setShowRecallForm] = useState(false);
  const [recallReason, setRecallReason] = useState('');
  const [recallMethod, setRecallMethod] = useState('全量下架隔离');
  const [recallStoreIds, setRecallStoreIds] = useState<string[]>([]);
  const [showDisposalStoreId, setShowDisposalStoreId] = useState<string | null>(null);

  const data = useMemo(() => {
    let list = kw.trim() ? searchBatches(kw) : batches;
    if (statusFilter !== 'all') list = list.filter(b => b.status === statusFilter);
    return [...list].sort((a, b) => {
      const at = typeof a.productionDate === 'number' ? a.productionDate : 0;
      const bt = typeof b.productionDate === 'number' ? b.productionDate : 0;
      return bt - at;
    });
  }, [batches, kw, statusFilter, searchBatches]);

  const kpi = useMemo(() => {
    const total = batches.length;
    const locked = batches.filter(b => b.status === 'locked').length;
    const recalling = batches.filter(b => b.status === 'recalling').length;
    const recalled = batches.filter(b => b.status === 'recalled').length;
    const normal = total - locked - recalling - recalled;
    const affected = new Set(
      batches.filter(b => b.status === 'locked' || b.status === 'recalling').flatMap(b => getAffectedStoreNames(b))
    ).size;
    return { total, locked, normal, affected, recalling, recalled };
  }, [batches]);

  const currentRecall = useMemo(() => {
    if (!selected?.recallOrderId) return null;
    return recalls.find(r => r.id === selected.recallOrderId) ?? null;
  }, [selected, recalls]);

  const refreshSelected = () => {
    if (!selected) return;
    const fresh = batches.find(b => b.id === selected.id);
    if (fresh) setSelected(fresh);
  };

  const toggleLock = (id: string) => {
    const batch = batches.find(b => b.id === id);
    if (!batch) return;
    if (batch.status === 'locked') {
      unlockBatch(id);
      pushToast({ type: 'success', title: '🔓 已解除锁定', desc: `${getBatchName(batch)} - 库存已恢复正常` });
    } else {
      lockBatch(id, '食品安全紧急处置');
      pushToast({ type: 'warn', title: '🔒 已一键锁定批次', desc: `${getBatchName(batch)} - ${getAffectedStoreNames(batch).length}家门店库存已冻结` });
    }
    setTimeout(refreshSelected, 50);
  };

  const handleInitiateRecall = () => {
    if (!selected || !recallReason.trim()) return;
    const storeIds = recallStoreIds.length > 0 ? recallStoreIds : STORES.slice(0, 5).map(s => s.id);
    try {
      const recall = initiateRecall(selected.id, recallReason, recallMethod, storeIds);
      const skuIds = selected.skuIds || [];
      for (const sid of storeIds) {
        isolateStock(sid, skuIds, recall.id);
      }
      pushToast({ type: 'warn', title: '🚨 已发起批次召回', desc: `${getBatchName(selected)} · 涉及${storeIds.length}家门店 · 库存已隔离` });
      setShowRecallForm(false);
      setRecallReason('');
      setRecallStoreIds([]);
      setTimeout(refreshSelected, 50);
    } catch (e) {
      pushToast({ type: 'warn', title: '操作失败', desc: String(e) });
    }
  };

  const handleConfirmDisposal = (recallId: string, storeId: string, method: DisposalMethod) => {
    confirmDisposal(recallId, storeId, method, '门店经理');
    pushToast({ type: 'success', title: '✅ 处置已确认', desc: `${DISPOSAL_LABELS[method].label}` });
    setShowDisposalStoreId(null);
    setTimeout(refreshSelected, 50);
  };

  const handleCancelRecall = (recallId: string) => {
    const recall = recalls.find(r => r.id === recallId);
    if (!recall) return;
    cancelRecall(recallId);
    const skuIds = selected?.skuIds || [];
    for (const st of recall.stores) {
      restoreIsolatedStock(st.storeId, skuIds, recallId);
    }
    pushToast({ type: 'success', title: '✅ 召回已解除', desc: '库存已恢复可用' });
    setTimeout(refreshSelected, 50);
  };

  const pieData = [
    { name: '正常批次', value: kpi.normal },
    { name: '锁定批次', value: kpi.locked },
    { name: '召回中', value: kpi.recalling },
    { name: '已召回', value: kpi.recalled },
  ];

  const inspectionChart = [
    { name: '蔬菜', q: 186, pass: 184 },
    { name: '肉类', q: 148, pass: 146 },
    { name: '水产', q: 96, pass: 94 },
    { name: '干货', q: 122, pass: 122 },
    { name: '冻品', q: 158, pass: 155 },
    { name: '调料', q: 88, pass: 88 },
  ];

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Package, label: '在检批次', value: kpi.total, suffix: '批', tone: 'bg-brand-50 text-brand-600', sub: '覆盖139种食材' },
          { icon: CheckCircle2, label: '状态正常', value: kpi.normal, suffix: '批', tone: 'bg-success-50 text-success-600', sub: `合格率 ${((kpi.normal / kpi.total) * 100).toFixed(1)}%` },
          { icon: AlertOctagon, label: '召回中', value: kpi.recalling, suffix: '批', tone: 'bg-warning-50 text-warning-600', sub: `影响 ${kpi.affected} 家门店` },
          { icon: FileCheck, label: '近30天检测', value: 798, suffix: '次', tone: 'bg-accent-50 text-accent-600', sub: '第三方机构 3 家' },
        ].map((it, i) => (
          <div key={i} className="card card-hover p-5 animate-fade-in-up stagger-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-ink-500 uppercase tracking-wider">{it.label}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold">{it.value}</span>
                  <span className="text-sm text-ink-400">{it.suffix}</span>
                </div>
                <div className="text-xs text-ink-500 mt-2">{it.sub}</div>
              </div>
              <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', it.tone)}>
                <it.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title !text-lg">批次状态分布</h3>
            <span className="text-[11px] text-ink-400">实时</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="#fff" strokeWidth={3}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-1">
            {pieData.map((p, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: PIE_COLORS[i] }} />
                <span className="text-ink-600">{p.name}</span>
                <span className="ml-auto font-semibold text-ink-800">{p.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title !text-lg flex items-center gap-2"><FileCheck size={16} className="text-success-500" /> 食材类别质检统计</h3>
            <span className="text-xs text-ink-400">近 30 天</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={inspectionChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} axisLine={false} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #E2E8F0' }} />
              <Bar dataKey="q" name="送检数" fill="#CBD5E1" radius={[5, 5, 0, 0]} />
              <Bar dataKey="pass" name="合格数" fill="#10B981" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-5 flex flex-wrap gap-3 items-center justify-between border-b border-ink-100 dark:border-ink-800">
          <div>
            <h3 className="section-title !text-lg flex items-center gap-2"><ShieldCheck size={18} className="text-brand-500" /> 批次溯源档案</h3>
            <p className="text-xs text-ink-500 mt-0.5">共 {data.length} 个追溯批次 · 每批次覆盖全链路节点</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={kw} onChange={e => setKw(e.target.value)} placeholder="采购单号 / 食材名 / 批次号 / 供应商" className="input !py-2 !w-72 pl-8" />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="input !py-2 !w-36">
              <option value="all">全部状态</option>
              <option value="normal">正常</option>
              <option value="locked">已锁定</option>
              <option value="recalling">召回中</option>
              <option value="recalled">已召回</option>
            </select>
            <button className="btn-secondary !py-2 gap-1 !text-xs"><ScanLine size={13} /> 扫码溯源</button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[560px]">
          <table className="w-full text-sm">
            <thead className="bg-ink-50/80 sticky top-0 z-10">
              <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                <th className="text-left px-5 py-3 font-medium">批次信息</th>
                <th className="text-left px-5 py-3 font-medium">供应商</th>
                <th className="text-left px-5 py-3 font-medium">生产/到期</th>
                <th className="text-left px-5 py-3 font-medium">质检报告</th>
                <th className="text-center px-5 py-3 font-medium">影响门店</th>
                <th className="text-center px-5 py-3 font-medium">状态</th>
                <th className="text-right px-5 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {data.map((b, i) => {
                const meta = batchStatusMap[b.status];
                const affected = getAffectedStoreNames(b);
                const prodDateStr = typeof b.productionDate === 'number'
                  ? formatDateTime(b.productionDate).split(' ')[0]
                  : b.productionDate || '-';
                const expireStr = b.expireDate || (typeof b.productionDate === 'number'
                  ? formatDateTime(b.productionDate + 9 * 86400 * 1000).split(' ')[0]
                  : '-');
                const qaPass = typeof b.qaReport === 'string'
                  ? !b.qaReport.includes('⚠️')
                  : (b.qaReport?.status === 'pass');
                return (
                  <tr
                    key={b.id}
                    className={cn(
                      'border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/50 transition-colors cursor-pointer',
                      b.status === 'locked' && 'bg-danger-50/40',
                      b.status === 'recalling' && 'bg-warning-50/30',
                      b.status === 'recalled' && 'bg-accent-50/20',
                    )}
                    onClick={() => { setSelected(b); setShowRecallForm(false); setShowDisposalStoreId(null); }}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0',
                          b.status === 'locked' ? 'bg-danger-100' : b.status === 'recalling' ? 'bg-warning-100' : 'bg-brand-50'
                        )}>
                          {['🥩', '🌾', '🐟', '🥭', '🍋', '🍵'][i % 6]}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-ink-800 dark:text-ink-100 flex items-center gap-2">
                            {getBatchName(b)}
                            {b.purchaseOrderId && (
                              <span className="chip-info !text-[10px] !py-0 inline-flex items-center gap-1">
                                <FileText size={9} /> {b.purchaseOrderId.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-ink-400 mt-0.5">{b.batchNo}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-ink-700 dark:text-ink-200">{getSupplierName(b)}</div>
                      {b.supplierId && <div className="text-[11px] text-ink-400 mt-0.5">供应商编号: {b.supplierId.toUpperCase()}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-600 dark:text-ink-300">
                      <div>生产 <b>{prodDateStr}</b></div>
                      <div className="mt-0.5">到期 <b className={Date.now() > new Date(String(expireStr)).getTime() ? 'text-danger-600' : ''}>{expireStr}</b></div>
                    </td>
                    <td className="px-5 py-3.5">
                      {typeof b.qaReport === 'string' ? (
                        b.qaReport.includes('⚠️') ? (
                          <span className="chip-danger flex items-center gap-1 w-fit"><AlertCircle size={11} /> 检测异常</span>
                        ) : (
                          <span className="chip-success flex items-center gap-1 w-fit"><FileCheck size={11} /> 合格</span>
                        )
                      ) : (
                        qaPass ? (
                          <span className="chip-success flex items-center gap-1 w-fit"><FileCheck size={11} /> {b.qaReport?.score}分</span>
                        ) : (
                          <span className="chip-danger flex items-center gap-1 w-fit"><AlertCircle size={11} /> 异常</span>
                        )
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="inline-flex flex-wrap gap-1 justify-center max-w-[200px]">
                        {affected.slice(0, 5).map(city => (
                          <span key={city} className="chip-gray !py-0 !px-1.5 text-[10px]">{city}</span>
                        ))}
                        {affected.length > 5 && <span className="chip-info !py-0 !px-1.5 text-[10px]">+{affected.length - 5}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={cn(meta.chip, 'inline-flex items-center gap-1')}>
                        {b.status === 'locked' ? <Lock size={11} /> : b.status === 'recalling' ? <AlertOctagon size={11} /> : <CheckCircle2 size={11} />}
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5" onClick={e => e.stopPropagation()}>
                        {b.status === 'locked' && (
                          <button onClick={() => toggleLock(b.id)} className="btn-secondary !py-1 !text-xs gap-1 text-success-600">
                            <Unlock size={12} /> 解除
                          </button>
                        )}
                        {b.status === 'normal' && (
                          <button onClick={() => toggleLock(b.id)} className="btn-danger !py-1 !text-xs gap-1">
                            <Lock size={12} /> 锁定
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-ink-50 mx-auto flex items-center justify-center mb-3">
                      <Search size={22} className="text-ink-300" />
                    </div>
                    <div className="font-semibold text-ink-700">未找到匹配的批次</div>
                    <div className="text-xs text-ink-400 mt-1">尝试更换关键词，可按采购单号、食材名、批次号、供应商搜索</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/55 backdrop-blur-sm p-4 animate-fade-in" onClick={() => { setSelected(null); setShowRecallForm(false); }}>
          <div className="w-full max-w-3xl card overflow-hidden animate-fade-in-up max-h-[88vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className={cn(
              'relative p-5 border-b border-ink-100 dark:border-ink-800 overflow-hidden',
              selected.status === 'locked' ? 'bg-gradient-to-r from-danger-50 via-white to-white' :
              selected.status === 'recalling' ? 'bg-gradient-to-r from-warning-50 via-white to-white' :
              selected.status === 'recalled' ? 'bg-gradient-to-r from-accent-50 via-white to-white' :
              'bg-gradient-to-r from-brand-50 via-white to-white'
            )}>
              {selected.status === 'locked' && <div className="absolute top-3 right-3 chip-danger flex items-center gap-1"><Lock size={11} /> 已锁定</div>}
              {selected.status === 'recalling' && <div className="absolute top-3 right-3 chip-warning flex items-center gap-1"><AlertOctagon size={11} /> 召回中</div>}
              {selected.status === 'recalled' && <div className="absolute top-3 right-3 chip-accent flex items-center gap-1"><CheckCircle2 size={11} /> 已召回</div>}
              <div className="flex items-start gap-4">
                <div className={cn(
                  'w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shrink-0 border-2',
                  selected.status === 'locked' ? 'bg-danger-50 border-danger-200' :
                  selected.status === 'recalling' ? 'bg-warning-50 border-warning-200' :
                  'bg-white border-brand-200 shadow-sm'
                )}>🥩</div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-white flex items-center gap-2">
                    {getBatchName(selected)}
                    {selected.purchaseOrderId && (
                      <span className="chip-info !text-[11px] inline-flex items-center gap-1"><FileText size={11} /> 采购单 {selected.purchaseOrderId.toUpperCase()}</span>
                    )}
                    {selected.recallOrderId && (
                      <span className="chip-warning !text-[11px] inline-flex items-center gap-1"><AlertOctagon size={11} /> {selected.recallOrderId}</span>
                    )}
                  </h2>
                  <div className="text-xs text-ink-500 mt-0.5 font-mono">批次号: {selected.batchNo}</div>
                  <div className="flex flex-wrap gap-3 mt-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-ink-500"><Factory size={12} /> {getSupplierName(selected)}</span>
                    <span className="inline-flex items-center gap-1 text-ink-500"><Clock size={12} /> 生产: {
                      typeof selected.productionDate === 'number' ? formatDateTime(selected.productionDate).split(' ')[0] : selected.productionDate
                    }</span>
                    {selected.totalQty !== undefined && (
                      <span className="inline-flex items-center gap-1 text-brand-600"><Package size={12} /> 入库: <b>{selected.totalQty.toFixed(1)}kg</b></span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {/* 召回发起表单 */}
              {showRecallForm && (selected.status === 'normal' || selected.status === 'locked') && (
                <div className="mb-5 rounded-xl border-2 border-danger-200 bg-danger-50/40 p-4 space-y-3 animate-fade-in-up">
                  <h4 className="font-semibold text-danger-700 flex items-center gap-2"><AlertOctagon size={16} /> 发起批次召回</h4>
                  <div>
                    <label className="text-xs font-medium text-ink-600 mb-1 block">召回原因</label>
                    <input value={recallReason} onChange={e => setRecallReason(e.target.value)} placeholder="例: 抽检发现农残超标" className="input !text-sm w-full" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-ink-600 mb-1 block">处置方式</label>
                    <select value={recallMethod} onChange={e => setRecallMethod(e.target.value)} className="input !text-sm w-full">
                      <option>全量下架隔离</option>
                      <option>部分下架待检</option>
                      <option>紧急销毁</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-ink-600 mb-1 block">影响门店（不选则默认前5家）</label>
                    <div className="flex flex-wrap gap-2">
                      {STORES.map(s => (
                        <label key={s.id} className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors',
                          recallStoreIds.includes(s.id) ? 'bg-danger-100 border-danger-300 text-danger-700' : 'bg-white border-ink-200 text-ink-600 hover:border-ink-300'
                        )}>
                          <input type="checkbox" className="hidden" checked={recallStoreIds.includes(s.id)} onChange={() => {
                            setRecallStoreIds(prev => prev.includes(s.id) ? prev.filter(x => x !== s.id) : [...prev, s.id]);
                          }} />
                          {s.city}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => setShowRecallForm(false)} className="btn-secondary !py-2 !text-xs">取消</button>
                    <button onClick={handleInitiateRecall} disabled={!recallReason.trim()} className="btn-danger !py-2 !text-xs gap-1 disabled:opacity-40">
                      <AlertOctagon size={13} /> 确认发起召回
                    </button>
                  </div>
                </div>
              )}

              {/* 门店确认进度 */}
              {currentRecall && (
                <div className="mb-5 rounded-xl border border-warning-200 bg-warning-50/30 p-4 space-y-3 animate-fade-in-up">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-ink-800 flex items-center gap-2"><ClipboardCheck size={16} className="text-warning-500" /> 门店处置进度</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-500">
                        {currentRecall.stores.filter(s => s.status === 'confirmed').length}/{currentRecall.stores.length} 已确认
                      </span>
                      {(selected.status === 'recalling' || selected.status === 'recalled') && (
                        <button onClick={() => handleCancelRecall(currentRecall.id)} className="btn-secondary !py-1 !text-xs gap-1 text-success-600">
                          <RotateCcw size={11} /> 解除召回
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-ink-500 mb-2">
                    召回原因: <b className="text-ink-700">{currentRecall.reason}</b> · 方式: <b className="text-ink-700">{currentRecall.method}</b> · 发起于 {formatAgo(currentRecall.createdAt)}
                  </div>
                  <div className="space-y-2">
                    {currentRecall.stores.map(st => (
                      <div key={st.storeId} className={cn(
                        'rounded-lg p-3 border flex items-center justify-between gap-3 transition-colors',
                        st.status === 'confirmed' ? 'bg-success-50/40 border-success-200' : 'bg-white border-ink-200'
                      )}>
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center text-sm',
                            st.status === 'confirmed' ? 'bg-success-100 text-success-600' : 'bg-warning-100 text-warning-600'
                          )}>
                            <StoreIcon size={14} />
                          </div>
                          <div>
                            <div className="font-semibold text-ink-800 text-sm">{st.storeName}</div>
                            {st.status === 'confirmed' ? (
                              <div className="text-[10px] text-success-600 mt-0.5">
                                {st.disposalMethod && DISPOSAL_LABELS[st.disposalMethod].icon} {st.disposalMethod && DISPOSAL_LABELS[st.disposalMethod].label}
                                {st.confirmedAt && ` · ${formatAgo(st.confirmedAt)}`}
                              </div>
                            ) : (
                              <div className="text-[10px] text-ink-400 mt-0.5">待确认处置</div>
                            )}
                          </div>
                        </div>
                        {st.status === 'pending' && (
                          <div className="relative">
                            {showDisposalStoreId === st.storeId ? (
                              <div className="absolute right-0 top-0 z-10 bg-white rounded-xl shadow-xl border border-ink-200 p-3 w-52 animate-fade-in-up">
                                <div className="text-xs font-semibold text-ink-700 mb-2">选择处置方式</div>
                                <div className="space-y-1.5">
                                  {(['scrap', 'return_kitchen', 'reinspect_pass'] as DisposalMethod[]).map(m => (
                                    <button key={m} onClick={() => handleConfirmDisposal(currentRecall.id, st.storeId, m)}
                                      className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-ink-50 flex items-center gap-2 transition-colors">
                                      <span>{DISPOSAL_LABELS[m].icon}</span>
                                      <span className={DISPOSAL_LABELS[m].color}>{DISPOSAL_LABELS[m].label}</span>
                                    </button>
                                  ))}
                                </div>
                                <button onClick={() => setShowDisposalStoreId(null)} className="mt-2 text-[10px] text-ink-400 hover:text-ink-600 w-full text-center">取消</button>
                              </div>
                            ) : (
                              <button onClick={() => setShowDisposalStoreId(st.storeId)} className="btn-primary !py-1.5 !px-3 !text-xs gap-1">
                                <ClipboardCheck size={11} /> 确认处置
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 全链路溯源 */}
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-ink-800 dark:text-ink-100 flex items-center gap-2"><ShieldCheck size={16} className="text-brand-500" /> 全链路溯源</h3>
                <span className="text-xs text-ink-400 flex items-center gap-1"><RefreshCw size={11} /> 节点数 {getTimeline(selected).length}</span>
              </div>
              <div className="relative pl-2">
                <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-brand-200 via-accent-200 to-success-200 rounded-full" />
                <div className="space-y-5">
                  {getTimeline(selected).map((n, i) => {
                    const stage = traceStageMap[n.stage as TraceStage];
                    const isLast = i === getTimeline(selected).length - 1;
                    return (
                      <div key={i} className="relative flex gap-4">
                        <div className={cn(
                          'relative z-10 w-9 h-9 rounded-full shrink-0 flex items-center justify-center border-2 border-white shadow-md text-base',
                          n.stage === 'supplier' && 'bg-brand-500 text-white',
                          n.stage === 'kitchen' && 'bg-accent-500 text-white',
                          n.stage === 'logistics' && 'bg-warning-500 text-white',
                          n.stage === 'store' && (selected.status === 'locked' ? 'bg-danger-500 text-white animate-breath' : 'bg-success-500 text-white'),
                          n.stage === 'recall' && 'bg-danger-500 text-white animate-breath',
                          n.stage === 'disposal' && 'bg-accent-500 text-white',
                        )}>
                          {stage?.icon || '📍'}
                        </div>
                        <div className="flex-1 pb-1">
                          <div className={cn(
                            'rounded-xl p-4 border transition-colors',
                            n.stage === 'recall' ? 'bg-danger-50/60 border-danger-200' :
                            n.stage === 'disposal' ? 'bg-accent-50/40 border-accent-200' :
                            selected.status === 'locked' && isLast ? 'bg-danger-50/60 border-danger-200' :
                            'bg-ink-50/60 border-ink-100 hover:border-ink-200'
                          )}>
                            <div className="flex flex-wrap gap-3 items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className={cn('text-sm font-bold', stage?.color || 'text-ink-600')}>{stage?.label || n.stage}</span>
                                <span className="text-[11px] text-ink-400">#节点{i + 1}</span>
                              </div>
                              <span className="text-[11px] text-ink-500">{formatDateTime(n.ts)}</span>
                            </div>
                            <div className="space-y-1.5 text-xs">
                              <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                                <MapPin size={12} className="text-ink-400 shrink-0" />
                                <span>{n.location}</span>
                              </div>
                              <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                                <User size={12} className="text-ink-400 shrink-0" />
                                <span>操作员：{n.operator}</span>
                              </div>
                              {n.temp !== undefined && (
                                <div className="flex items-center gap-2 text-ink-600 dark:text-ink-300">
                                  <Thermometer size={12} className={n.temp > 0 ? 'text-warning-500' : 'text-brand-500'} />
                                  <span>温控：<b>{n.temp}°C</b></span>
                                </div>
                              )}
                              {n.note && (
                                <div className={cn(
                                  'flex items-start gap-2 text-ink-600 dark:text-ink-300 mt-2 rounded-lg p-2 border',
                                  n.stage === 'recall' ? 'bg-danger-50 border-danger-200' :
                                  n.stage === 'disposal' ? 'bg-accent-50 border-accent-100' :
                                  'bg-white/70 dark:bg-ink-900/70 border-ink-100 dark:border-ink-700'
                                )}>
                                  <AlertCircle size={12} className={n.stage === 'recall' ? 'text-danger-500 mt-0.5 shrink-0' : 'text-brand-400 mt-0.5 shrink-0'} />
                                  <span className={n.stage === 'recall' ? 'text-danger-700 font-medium' : ''}>{n.note}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl p-3 bg-brand-50/60 border border-brand-100">
                  <div className="text-ink-500">质检报告</div>
                  <div className="mt-1 font-semibold text-success-600">
                    {typeof selected.qaReport === 'string' ? selected.qaReport : `合格 · ${(selected.qaReport as any)?.score}分`}
                  </div>
                </div>
                <div className="rounded-xl p-3 bg-ink-50 border border-ink-100">
                  <div className="text-ink-500">涉及门店</div>
                  <div className="mt-1 font-semibold text-ink-800">{getAffectedStoreNames(selected).length} 家</div>
                </div>
                <div className="rounded-xl p-3 bg-accent-50/60 border border-accent-100">
                  <div className="text-ink-500">预计影响库存</div>
                  <div className="mt-1 font-semibold text-accent-700">
                    ¥{(selected.totalQty ? Math.round(selected.totalQty * 2800) : 8600 + selected.batchNo.charCodeAt(10) * 37).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-ink-100 dark:border-ink-800 flex flex-wrap gap-3 items-center justify-between bg-ink-50/40">
              <div className="text-xs text-ink-500">
                <StoreIcon size={12} className="inline mr-1" />
                涉及门店：{getAffectedStoreNames(selected).join('、')}
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setSelected(null); setShowRecallForm(false); }} className="btn-secondary !py-2 !text-xs">关闭</button>
                {(selected.status === 'normal' || selected.status === 'locked') && !showRecallForm && (
                  <button onClick={() => setShowRecallForm(true)} className="btn-danger !py-2 !text-xs gap-1">
                    <AlertOctagon size={13} /> 发起召回
                  </button>
                )}
                {selected.status === 'locked' && (
                  <button onClick={() => toggleLock(selected.id)} className="btn-secondary !py-2 !text-xs gap-1 text-success-600">
                    <Unlock size={13} /> 解除锁定
                  </button>
                )}
                {selected.status === 'normal' && (
                  <button onClick={() => toggleLock(selected.id)} className="btn-danger !py-2 !text-xs gap-1">
                    <Lock size={13} /> 一键锁定
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
