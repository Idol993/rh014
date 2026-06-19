import { useMemo, useState } from 'react';
import {
  Search, Clock, ChefHat, Play, CheckCircle2, Filter, FileText, AlertTriangle, Clock3, Utensils, Receipt, Tag, ChevronDown, ChevronUp, ShoppingBag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOrderStore } from '@/store/orderStore';
import { useAuthStore } from '@/store/authStore';
import type { Order, OrderStatus } from '@/types';
import { orderStatusMap, formatDateTime, formatCurrency, formatAgo } from '@/utils/formatters';

const STATUS_STEPS: { key: OrderStatus; icon: typeof Clock; label: string }[] = [
  { key: 'pending', icon: Clock3, label: '下单' },
  { key: 'cooking', icon: ChefHat, label: '制作' },
  { key: 'ready', icon: Play, label: '待出餐' },
  { key: 'served', icon: CheckCircle2, label: '已出餐' },
];

export default function Orders() {
  const { user } = useAuthStore();
  const storeId = user?.storeId ?? 's01';
  const orders = useOrderStore(s => s.getOrders(storeId));
  const [kw, setKw] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...orders].sort((a, b) => b.createdAt - a.createdAt);
    if (statusFilter !== 'all') list = list.filter(o => o.status === statusFilter);
    if (kw.trim()) {
      const k = kw.trim().toLowerCase();
      list = list.filter(o =>
        o.orderNo.toLowerCase().includes(k) ||
        o.tableNo.toLowerCase().includes(k) ||
        o.items.some(it => it.dishName.toLowerCase().includes(k))
      );
    }
    return list;
  }, [orders, kw, statusFilter]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'pending').length;
    const cooking = orders.filter(o => o.status === 'cooking').length;
    const served = orders.filter(o => o.status === 'served' || o.status === 'completed').length;
    const revenue = orders.filter(o => o.status === 'served' || o.status === 'completed')
      .reduce((s, o) => s + (o.finalAmount ?? o.totalAmount), 0);
    return { total, pending, cooking, served, revenue };
  }, [orders]);

  const StatusStep = ({ order }: { order: Order }) => {
    const currentIdx = STATUS_STEPS.findIndex(s => s.key === order.status);
    return (
      <div className="flex items-center gap-1.5">
        {STATUS_STEPS.map((st, i) => {
          const done = i <= currentIdx;
          const active = i === currentIdx;
          return (
            <div key={st.key} className="flex items-center gap-1.5">
              <div className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center text-[10px]',
                done && !active ? 'bg-success-100 text-success-600' :
                active ? 'bg-accent-100 text-accent-600 ring-2 ring-accent-200' :
                'bg-ink-50 text-ink-300'
              )}>
                {done && !active ? <CheckCircle2 size={12} /> : <st.icon size={11} />}
              </div>
              <span className={cn(
                'text-[10px] whitespace-nowrap',
                active ? 'text-accent-600 font-semibold' : done ? 'text-success-600' : 'text-ink-300'
              )}>{st.label}</span>
              {i < STATUS_STEPS.length - 1 && (
                <div className={cn('w-5 h-px', i < currentIdx ? 'bg-success-200' : 'bg-ink-100')} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const Kpi = ({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: any; tone: string }) => (
    <div className="card p-4 flex items-center gap-3">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', tone)}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] text-ink-500">{label}</div>
        <div className="font-display text-xl font-bold text-ink-800 dark:text-ink-100 leading-none mt-0.5">{value}</div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Kpi label="今日订单" value={stats.total} icon={FileText} tone="bg-brand-50 text-brand-600" />
        <Kpi label="待制作" value={stats.pending} icon={Clock3} tone="bg-info-50 text-brand-600" />
        <Kpi label="制作中" value={stats.cooking} icon={ChefHat} tone="bg-warning-50 text-warning-600" />
        <Kpi label="已出餐" value={stats.served} icon={CheckCircle2} tone="bg-success-50 text-success-600" />
        <Kpi label="已出餐营收" value={formatCurrency(stats.revenue)} icon={Receipt} tone="bg-accent-50 text-accent-600" />
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={kw}
              onChange={e => setKw(e.target.value)}
              placeholder="搜索订单号 / 桌号 / 菜品名"
              className="input !py-2 !w-64 pl-8"
            />
          </div>
          <div className="flex items-center gap-1 bg-ink-50 rounded-xl p-1">
            <Filter size={12} className="text-ink-400 ml-2" />
            {(['all', 'pending', 'cooking', 'ready', 'served', 'completed', 'timeout'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  statusFilter === s
                    ? 'bg-white text-accent-600 shadow-sm'
                    : 'text-ink-500 hover:text-ink-800'
                )}
              >
                {s === 'all' ? '全部' : orderStatusMap[s].label}
              </button>
            ))}
          </div>
        </div>
        <span className="text-xs text-ink-400">共 {filtered.length} 条订单记录</span>
      </div>

      <div className="card overflow-hidden divide-y divide-ink-100 dark:divide-ink-800">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-5xl mb-3 animate-pulse-soft">📋</div>
            <div className="text-ink-500">暂无匹配的订单</div>
          </div>
        ) : (
          filtered.map((o, i) => {
            const meta = orderStatusMap[o.status];
            const expanded = expandedId === o.id;
            const totalItems = o.items.reduce((s, it) => s + it.quantity, 0);
            return (
              <div key={o.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 20}ms` }}>
                <div
                  onClick={() => setExpandedId(expanded ? null : o.id)}
                  className="px-5 py-4 hover:bg-ink-50/60 dark:hover:bg-ink-800/40 cursor-pointer transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 justify-between">
                    <div className="flex flex-wrap items-center gap-4 min-w-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                          o.status === 'pending' ? 'bg-brand-50 text-brand-600' :
                          o.status === 'cooking' ? 'bg-warning-50 text-warning-600' :
                          o.status === 'ready' ? 'bg-accent-50 text-accent-600' :
                          o.status === 'timeout' ? 'bg-danger-50 text-danger-600' :
                          'bg-success-50 text-success-600'
                        )}>
                          <Utensils size={18} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-ink-800 dark:text-ink-100 flex items-center gap-2">
                            <span className="font-mono">{o.orderNo}</span>
                            <span className={meta.chip}>{meta.label}</span>
                            {o.status === 'timeout' && <AlertTriangle size={13} className="text-danger-500" />}
                          </div>
                          <div className="text-[11px] text-ink-400 mt-0.5 flex items-center gap-2 flex-wrap">
                            <span>桌号 <b className="text-ink-600">{o.tableNo}</b></span>
                            <span>·</span>
                            <span>{totalItems} 道菜品</span>
                            <span>·</span>
                            <span>{formatAgo(o.createdAt)}下单</span>
                          </div>
                        </div>
                      </div>
                      <StatusStep order={o} />
                    </div>
                    <div className="flex items-center gap-5">
                      <div className="text-right">
                        <div className="font-display text-lg font-bold text-accent-600">
                          {formatCurrency(o.finalAmount ?? o.totalAmount)}
                        </div>
                        {o.usedCouponName && (
                          <div className="text-[10px] text-success-600 text-right mt-0.5">
                            <Tag size={10} className="inline mr-0.5" />{o.usedCouponName} 优惠 -{formatCurrency(o.discountAmount ?? 0)}
                          </div>
                        )}
                      </div>
                      <div className="text-ink-300">
                        {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                    </div>
                  </div>
                </div>

                {expanded && (
                  <div className="px-5 pb-5 bg-gradient-to-b from-ink-50/40 to-transparent">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-1">
                      <div className="lg:col-span-2 rounded-xl border border-ink-100 dark:border-ink-800 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-ink-50/80 text-[11px] uppercase tracking-wider text-ink-500">
                            <tr>
                              <th className="text-left px-4 py-2.5 font-medium">菜品</th>
                              <th className="text-center px-3 py-2.5 font-medium">单价</th>
                              <th className="text-center px-3 py-2.5 font-medium">数量</th>
                              <th className="text-center px-3 py-2.5 font-medium">制作时长</th>
                              <th className="text-right px-4 py-2.5 font-medium">小计</th>
                            </tr>
                          </thead>
                          <tbody>
                            {o.items.map((it, i) => (
                              <tr key={i} className="border-t border-ink-100 dark:border-ink-800">
                                <td className="px-4 py-2.5 font-medium text-ink-800 dark:text-ink-100">
                                  <div className="flex items-center gap-2">
                                    <ShoppingBag size={13} className="text-accent-500" />
                                    {it.dishName}
                                  </div>
                                </td>
                                <td className="px-3 py-2.5 text-center text-ink-600">¥{it.price}</td>
                                <td className="px-3 py-2.5 text-center font-mono font-bold text-ink-800">×{it.quantity}</td>
                                <td className="px-3 py-2.5 text-center text-ink-500">{it.cookTime} 分钟</td>
                                <td className="px-4 py-2.5 text-right font-semibold text-ink-800">¥{it.price * it.quantity}</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-ink-50/40 border-t border-ink-200/50">
                            <tr>
                              <td colSpan={3} className="px-4 py-2.5 text-right text-sm text-ink-600">合计</td>
                              <td className="px-3 py-2.5 text-center text-xs text-ink-400">
                                {Math.max(...o.items.map(i => i.cookTime))} 分钟
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-ink-700">
                                {formatCurrency(o.totalAmount)}
                              </td>
                            </tr>
                            {o.discountAmount && o.discountAmount > 0 && (
                              <tr className="border-t border-ink-100/50">
                                <td colSpan={4} className="px-4 py-2 text-right text-xs text-success-600">
                                  <Tag size={10} className="inline mr-1" />{o.usedCouponName || '会员券抵扣'}
                                </td>
                                <td className="px-4 py-2 text-right font-semibold text-success-600">
                                  -{formatCurrency(o.discountAmount)}
                                </td>
                              </tr>
                            )}
                            {o.discountAmount && o.discountAmount > 0 && (
                              <tr className="border-t border-ink-200/60 bg-white/60 dark:bg-ink-900/40">
                                <td colSpan={4} className="px-4 py-2.5 text-right text-sm font-semibold text-ink-800">实付金额</td>
                                <td className="px-4 py-2.5 text-right font-display text-lg font-bold text-accent-600">
                                  {formatCurrency(o.finalAmount ?? o.totalAmount - o.discountAmount)}
                                </td>
                              </tr>
                            )}
                          </tfoot>
                        </table>
                      </div>

                      <div className="rounded-xl p-4 bg-gradient-to-br from-brand-50/60 to-accent-50/40 border border-ink-100 dark:border-ink-800 space-y-3">
                        <h4 className="font-semibold text-ink-800 text-sm flex items-center gap-1.5">
                          <Clock size={14} className="text-brand-500" /> 时间线追踪
                        </h4>
                        <div className="space-y-3">
                          {STATUS_STEPS.map((st, i) => {
                            const ts = o.statusTimeline?.[st.key];
                            const active = !!ts;
                            return (
                              <div key={st.key} className="flex items-start gap-2.5 relative">
                                {i < STATUS_STEPS.length - 1 && (
                                  <div className={cn(
                                    'absolute left-[11px] top-6 w-px h-8',
                                    o.statusTimeline?.[STATUS_STEPS[i + 1].key] ? 'bg-success-200' : 'bg-ink-100'
                                  )} />
                                )}
                                <div className={cn(
                                  'w-6 h-6 rounded-full flex items-center justify-center shrink-0 relative z-10',
                                  active ? 'bg-white shadow-md ring-2 ring-success-200' : 'bg-ink-50'
                                )}>
                                  <st.icon size={11} className={active ? 'text-success-600' : 'text-ink-300'} />
                                </div>
                                <div className="flex-1 min-w-0 pt-0.5">
                                  <div className={cn('text-xs font-semibold', active ? 'text-ink-800' : 'text-ink-300')}>
                                    {st.label}
                                  </div>
                                  {ts ? (
                                    <div className="text-[11px] text-ink-500 mt-0.5 flex items-center gap-1 flex-wrap">
                                      <Clock3 size={10} /> {formatDateTime(ts)}
                                      {i > 0 && o.statusTimeline?.[STATUS_STEPS[i - 1].key] && (
                                        <span className="chip-info inline-flex !text-[9px] !py-0 !px-1.5">
                                          耗时 {Math.round((ts - o.statusTimeline[STATUS_STEPS[i - 1].key]!) / 60000)} 分钟
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="text-[11px] text-ink-300 mt-0.5">等待中…</div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {o.servedAt && (
                            <div className="pt-2 mt-2 border-t border-success-100 text-center">
                              <div className="text-[11px] text-success-600 font-medium">
                                ✅ 出餐完成 · 总耗时 {Math.round((o.servedAt - o.createdAt) / 60000)} 分钟
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
