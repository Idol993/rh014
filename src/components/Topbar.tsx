import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Search, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import dayjs from 'dayjs';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { STORES } from '@/mock/data';

const TITLES: Record<string, string> = {
  '/dashboard': '老板驾驶舱',
  '/ordering':  '扫码点餐',
  '/kds':       '后厨KDS系统',
  '/members':   '会员中心',
  '/supply':    '供应链管理',
  '/trace':     '食品安全溯源',
  '/finance':   '财务核算中心',
  '/settings':  '系统设置',
};

interface Toast { id: number; type: 'info' | 'warn' | 'success'; title: string; desc?: string }

let toastId = 0;
const listeners = new Set<(t: Toast) => void>();
export function pushToast(t: Omit<Toast, 'id'>) {
  const item = { ...t, id: ++toastId };
  listeners.forEach(l => l(item));
}

export default function Topbar() {
  const { pathname } = useLocation();
  const { user, switchStore } = useAuthStore();
  const [now, setNow] = useState(dayjs());
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const id = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const handler = (t: Toast) => {
      setToasts(prev => [...prev, t]);
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== t.id)), 4200);
    };
    listeners.add(handler);
    return () => { listeners.delete(handler); };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (pathname !== '/kds') return;
    const id = setInterval(() => {
      if (Math.random() < 0.28) {
        pushToast({
          type: 'warn',
          title: '⏰ 出餐超时预警',
          desc: `${['A05', 'B02', 'C03', 'D01'][Math.floor(Math.random()*4)]}号桌订单已超时`,
        });
      }
    }, 8000);
    return () => clearInterval(id);
  }, [pathname, user]);

  const title = TITLES[pathname] || '锦园SaaS';

  return (
    <header className="h-16 shrink-0 bg-white/80 dark:bg-ink-900/80 backdrop-blur-xl border-b border-ink-200/60 dark:border-ink-800 flex items-center px-6 gap-6 sticky top-0 z-40">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-xl text-ink-900 dark:text-white tracking-tight truncate">{title}</h1>
          {pathname === '/dashboard' && (
            <span className="chip-accent">实时数据</span>
          )}
        </div>
        <div className="text-[11px] text-ink-500 mt-0.5 flex items-center gap-3">
          <span className="inline-flex items-center gap-1"><Clock size={11} />{now.format('YYYY-MM-DD ddd HH:mm:ss')}</span>
          <span className="text-ink-300">·</span>
          <span>当前登录：{user?.name} · {user?.role === 'director' ? '全品牌' : user?.storeName}</span>
        </div>
      </div>

      {user?.role === 'director' && pathname !== '/ordering' && (
        <select
          value={user.storeId}
          onChange={e => switchStore(e.target.value)}
          className="input !py-2 !w-52 text-sm bg-white dark:bg-ink-900"
        >
          <option value="__all">全部门店 · 集团视角</option>
          {STORES.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      )}

      {pathname !== '/ordering' && pathname !== '/kds' && (
        <div className="relative max-w-xs w-full hidden md:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input placeholder="搜索门店/菜品/会员/订单号…" className="input pl-9 !py-2 bg-ink-50/70 dark:bg-ink-800/60" />
        </div>
      )}

      <div className="relative">
        <button className="btn-ghost !p-2.5 relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger-500 animate-breath" />
        </button>
      </div>

      <div className="fixed top-20 right-5 z-50 space-y-2 w-80 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={cn(
              'card card-hover p-4 animate-slide-in-right pointer-events-auto overflow-hidden',
              t.type === 'warn' && 'border-l-4 border-l-warning-500',
              t.type === 'success' && 'border-l-4 border-l-success-500',
              t.type === 'info' && 'border-l-4 border-l-brand-500'
            )}
          >
            <div className="flex gap-3">
              {t.type === 'warn' && <AlertTriangle size={20} className="text-warning-500 shrink-0 mt-0.5" />}
              {t.type === 'success' && <CheckCircle2 size={20} className="text-success-500 shrink-0 mt-0.5" />}
              {t.type === 'info' && <Bell size={20} className="text-brand-500 shrink-0 mt-0.5" />}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink-900 dark:text-white">{t.title}</div>
                {t.desc && <div className="text-xs text-ink-500 mt-1">{t.desc}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </header>
  );
}
