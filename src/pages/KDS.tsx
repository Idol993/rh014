import { useEffect, useMemo, useState } from 'react';
import {
  ChefHat, Clock, AlertTriangle, ScanLine, CheckCircle2, Play, Pause, Volume2, VolumeX, RefreshCw, Search, Timer, Zap, QrCode,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useOrderStore } from '@/store/orderStore';
import type { Order, OrderStatus } from '@/types';
import { orderStatusMap, formatCountdown, formatDateTime, memberLevelMap } from '@/utils/formatters';
import { pushToast } from '@/components/Topbar';

const COLUMNS: { key: OrderStatus; title: string; icon: LucideIcon; tone: string; }[] = [
  { key: 'pending', title: '待制作', icon: Timer, tone: 'from-brand-500/20 to-brand-500/5' },
  { key: 'cooking', title: '制作中', icon: ChefHat, tone: 'from-warning-500/25 to-warning-500/5' },
  { key: 'ready',   title: '待出餐', icon: QrCode, tone: 'from-accent-500/25 to-accent-500/5' },
];

function useTick(interval = 1000) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), interval);
    return () => clearInterval(id);
  }, [interval]);
}

function OrderCard({ order, onAction, isNew }: {
  order: Order;
  onAction: (id: string, to: OrderStatus) => void;
  isNew?: boolean;
}) {
  useTick(1000);
  const cd = formatCountdown(order.shouldServeAt);
  const timeout = order.status === 'timeout' || cd.state === 'danger';
  const warn = cd.state === 'warn';

  const statusMeta = orderStatusMap[order.status];
  const levelChip = order.memberLevel ? memberLevelMap[order.memberLevel] : null;

  const maxCook = Math.max(...order.items.map(i => i.cookTime));

  const borderTone = isNew
    ? 'border-success-400 shadow-[0_0_0_2px_rgba(16,185,129,0.4),0_0_40px_-10px_rgba(16,185,129,0.6)]'
    : timeout
    ? 'border-danger-500 shadow-[0_0_0_2px_rgba(239,68,68,0.35),0_10px_30px_-8px_rgba(239,68,68,0.5)]'
    : warn
    ? 'border-warning-500/70 shadow-[0_0_0_1px_rgba(245,158,11,0.3)]'
    : order.status === 'cooking'
    ? 'border-warning-400/50'
    : order.status === 'ready'
    ? 'border-accent-400/60'
    : 'border-white/10';

  return (
    <div className={cn(
      'rounded-2xl bg-white/[0.04] backdrop-blur border-2 p-4 transition-all duration-300 animate-fade-in-up group relative',
      borderTone,
      timeout && 'animate-pulse-soft',
      isNew && 'animate-pulse-soft'
    )}>
      {isNew && (
        <div className="absolute -top-2.5 left-4 px-2.5 py-0.5 rounded-full bg-success-500 text-white text-[10px] font-bold tracking-wider flex items-center gap-1 shadow-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-soft" /> NEW · 新订单
        </div>
      )}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xl font-display font-bold text-white">#{order.tableNo}</span>
            <span className="text-[10px] text-white/40 tracking-wider">{order.orderNo}</span>
          </div>
          <div className="text-[11px] text-white/50 mt-0.5">下单 {formatDateTime(order.createdAt)}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={cn(statusMeta.chip)}>{statusMeta.label}</span>
          {levelChip && <span className={cn(levelChip.chip, '!py-0 !px-1.5 text-[10px]')}>👤 {levelChip.label}</span>}
        </div>
      </div>

      <div className={cn(
        'rounded-xl p-3 mb-3 flex items-center justify-between gap-3',
        timeout
          ? 'bg-gradient-to-r from-danger-500/25 via-danger-500/15 to-transparent border border-danger-500/30'
          : warn
          ? 'bg-gradient-to-r from-warning-500/20 via-warning-500/10 to-transparent border border-warning-500/25'
          : 'bg-white/[0.03] border border-white/5'
      )}>
        <div className="flex items-center gap-2 min-w-0">
          {timeout ? (
            <AlertTriangle size={18} className="text-danger-400 shrink-0 animate-shake" />
          ) : warn ? (
            <Clock size={18} className="text-warning-400 shrink-0 animate-pulse-soft" />
          ) : (
            <Timer size={18} className="text-brand-300 shrink-0" />
          )}
          <div className="min-w-0">
            <div className={cn(
              'text-xl font-mono font-bold tabular-nums leading-none',
              timeout ? 'text-danger-300' : warn ? 'text-warning-300' : 'text-white'
            )}>
              {timeout ? '-' : ''}{cd.text}
            </div>
            <div className="text-[10px] text-white/40 mt-1">
              标准制作 {maxCook} 分钟 {order.memberLevel === 'platinum' && '· 💎 加急'}
            </div>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className={cn(
            'w-2 h-2 rounded-full mb-1 ml-auto',
            timeout ? 'bg-danger-500 animate-breath' : warn ? 'bg-warning-500' : 'bg-brand-500'
          )} />
          <div className="text-[10px] text-white/40 w-14 truncate">
            {timeout ? '⚠️ 已超时' : warn ? '即将超时' : '正常'}
          </div>
        </div>
      </div>

      <div className="space-y-1.5 mb-3 max-h-40 overflow-y-auto pr-1">
        {order.items.map((it, i) => (
          <div key={i} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded-md bg-white/10 flex items-center justify-center text-[10px] font-bold text-white/70 shrink-0">
                {it.quantity}
              </span>
              <span className="text-white/90 truncate">{it.dishName}</span>
              {it.note && <span className="chip-danger !py-0 !px-1 text-[9px] shrink-0">{it.note}</span>}
            </div>
            <div className="text-[11px] text-white/40 shrink-0">{it.cookTime}分</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/45 border-t border-white/5 pt-3 mb-3">
        <span>{order.items.reduce((s, i) => s + i.quantity, 0)} 件菜品</span>
        <span className="font-semibold text-white/80">合计 ¥{order.totalAmount.toFixed(0)}</span>
      </div>

      <div className="flex gap-2">
        {order.status === 'pending' && (
          <button
            onClick={() => onAction(order.id, 'cooking')}
            className="flex-1 btn-primary !py-2 !text-xs gap-1.5"
          >
            <Play size={14} /> 开始制作
          </button>
        )}
        {order.status === 'cooking' && (
          <>
            <button
              onClick={() => onAction(order.id, 'pending')}
              className="btn-secondary !py-2 !text-xs gap-1.5 !bg-white/5 !text-white/70 !border-white/10 hover:!bg-white/10"
            >
              <Pause size={14} />
            </button>
            <button
              onClick={() => onAction(order.id, 'ready')}
              className="flex-1 btn-primary !py-2 !text-xs gap-1.5"
            >
              <CheckCircle2 size={14} /> 制作完成
            </button>
          </>
        )}
        {order.status === 'ready' && (
          <button
            onClick={() => onAction(order.id, 'served')}
            className="flex-1 btn-primary !py-2 !text-xs gap-1.5 bg-gradient-to-r from-success-500 to-success-400 hover:shadow-[0_0_0_1px_rgba(16,185,129,0.4),0_12px_30px_-6px_rgba(16,185,129,0.5)]"
          >
            <ScanLine size={14} /> 扫码出餐
          </button>
        )}
      </div>
    </div>
  );
}

export default function KDS() {
  const { user } = useAuthStore();
  const storeId = user?.storeId ?? 's02';
  const orders = useOrderStore(s => s.getOrders(storeId));
  const serve = useOrderStore(s => s.serve);
  const updateStatus = useOrderStore(s => s.updateStatus);
  const lastServed = useOrderStore(s => s.lastServed);
  const newOrderFlash = useOrderStore(s => s.newOrderFlash);
  const [muted, setMuted] = useState(false);
  const [kw, setKw] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  useTick(30000);

  useEffect(() => {
    useOrderStore.setState({ ordersMap: {} });
  }, [refreshKey, storeId]);

  useEffect(() => {
    if (newOrderFlash && !muted) {
      const order = orders.find(o => o.id === newOrderFlash);
      if (order) {
        pushToast({
          type: 'success',
          title: '🔔 新订单来啦',
          desc: `桌号 ${order.tableNo} · ${order.items.length}道菜品`,
        });
      }
    }
  }, [newOrderFlash, orders, muted]);

  const stats = useMemo(() => {
    return {
      pending: orders.filter(o => o.status === 'pending').length,
      cooking: orders.filter(o => o.status === 'cooking').length,
      ready: orders.filter(o => o.status === 'ready').length,
      timeout: orders.filter(o => o.status === 'timeout' || (o.shouldServeAt - Date.now()) < 0).length,
      served: orders.filter(o => o.status === 'served').length,
      avgTime: orders.length ? '12.5' : '0',
    };
  }, [orders]);

  const handleAction = (id: string, to: OrderStatus) => {
    if (to === 'served') {
      const r = serve(storeId, id);
      if (r.ok && r.order) {
        pushToast({
          type: 'success',
          title: '✅ 出餐成功',
          desc: `桌号 ${r.order.tableNo} · ${r.order.items.length}道菜已送出`,
        });
      }
    } else {
      updateStatus(storeId, id, to);
      pushToast({
        type: 'info',
        title: to === 'cooking' ? '🔥 已开始制作' : to === 'ready' ? '🍽️ 制作完成' : '已更新状态',
        desc: `订单 #${orders.find(o => o.id === id)?.orderNo}`,
      });
    }
  };

  const filtered = kw.trim()
    ? orders.filter(o => o.orderNo.includes(kw) || o.tableNo.includes(kw))
    : orders;

  return (
    <div className="h-full w-full dashboard-bg noise-overlay relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-dark [background-size:40px_40px] opacity-[0.06] pointer-events-none" />
      <div className="absolute -top-32 left-1/3 w-[600px] h-[600px] rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(255,107,53,0.10)' }} />

      <header className="relative z-10 h-16 border-b border-white/10 px-6 flex items-center gap-6 backdrop-blur-sm bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center shadow-glow">
            <ChefHat size={22} className="text-white" />
          </div>
          <div>
            <h1 className="font-display text-xl text-white leading-none">后厨KDS · 智能显示系统</h1>
            <div className="text-[11px] text-white/45 mt-0.5">{user?.storeName} · 共 {orders.length} 单进行中</div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 ml-4">
          {[
            { k: 'pending', label: '待制作', n: stats.pending, tone: 'text-brand-300 bg-brand-500/15 border-brand-500/25' },
            { k: 'cooking', label: '制作中', n: stats.cooking, tone: 'text-warning-300 bg-warning-500/15 border-warning-500/25' },
            { k: 'ready', label: '待出餐', n: stats.ready, tone: 'text-accent-300 bg-accent-500/15 border-accent-500/25' },
            { k: 'served', label: '已出餐', n: stats.served, tone: 'text-success-300 bg-success-500/15 border-success-500/25' },
          ].map(s => (
            <div key={s.k} className={cn('px-3 py-1.5 rounded-lg border backdrop-blur text-xs flex items-center gap-2', s.tone)}>
              <Zap size={12} />
              <span>{s.label}</span>
              <span className="font-bold text-base leading-none ml-0.5">{s.n}</span>
            </div>
          ))}
          {stats.timeout > 0 && (
            <div className="px-3 py-1.5 rounded-lg border backdrop-blur text-xs flex items-center gap-2 text-danger-300 bg-danger-500/15 border-danger-500/40 animate-breath">
              <AlertTriangle size={12} />
              <span>超时</span>
              <span className="font-bold text-base leading-none ml-0.5">{stats.timeout}</span>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="relative hidden md:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              value={kw}
              onChange={e => setKw(e.target.value)}
              placeholder="搜索订单号/桌号"
              className="pl-8 pr-3 py-2 w-48 text-sm rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-accent-500/50"
            />
          </div>

          <button
            onClick={() => setMuted(m => !m)}
            className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-white/70 flex items-center justify-center hover:bg-white/10"
            title={muted ? '已静音' : '语音播报开启'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button
            onClick={() => setRefreshKey(k => k + 1)}
            className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-white/70 flex items-center justify-center hover:bg-white/10"
            title="刷新订单"
          >
            <RefreshCw size={16} />
          </button>

          <div className="h-8 w-px bg-white/10 mx-1" />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success-500/15 border border-success-500/30">
            <span className="w-2 h-2 rounded-full bg-success-400 animate-pulse-soft" />
            <span className="text-xs text-success-300">划菜口在线</span>
          </div>
        </div>
      </header>

      {lastServed && (
        <div className="absolute top-20 right-6 z-20 max-w-sm w-full animate-slide-in-right pointer-events-none">
          <div className="rounded-2xl bg-gradient-to-br from-success-500/95 to-success-600/95 backdrop-blur p-4 shadow-2xl border border-success-400/40 text-white">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <CheckCircle2 size={26} className="animate-pulse-soft" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-white/75 uppercase tracking-wider">划菜成功</div>
                <div className="font-bold text-lg font-display">桌号 {lastServed.tableNo} · {lastServed.orderNo}</div>
                <div className="text-xs text-white/80 mt-0.5 truncate">{lastServed.items.join('、')}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="relative z-10 h-[calc(100vh-4rem)] grid grid-cols-1 md:grid-cols-3 gap-4 p-4 overflow-hidden">
        {COLUMNS.map(({ key, title, icon: Icon, tone }) => {
          const list = filtered
            .filter(o => o.status === key)
            .sort((a, b) => b.priority - a.priority || a.shouldServeAt - b.shouldServeAt);
          return (
            <div key={key} className="min-h-0 flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur overflow-hidden">
              <div className={cn('h-14 px-4 flex items-center justify-between border-b border-white/10 bg-gradient-to-r', tone)}>
                <div className="flex items-center gap-2.5">
                  <Icon size={18} className="text-white/80" />
                  <h2 className="font-display text-lg font-semibold text-white tracking-wide">{title}</h2>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-xs font-bold">{list.length}</span>
                </div>
                <div className="text-[10px] text-white/50 flex items-center gap-1">
                  <Zap size={11} />
                  智能排序
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {list.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-white/30">
                    <div className="text-4xl mb-2 opacity-50">✨</div>
                    <div className="text-xs">暂无{title}订单</div>
                  </div>
                ) : (
                  list.map(o => <OrderCard key={o.id} order={o} onAction={handleAction} isNew={o.id === newOrderFlash} />)
                )}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
