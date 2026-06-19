import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UtensilsCrossed, ClipboardList, ChefHat, Users, Truck, ShieldCheck, ReceiptText, Settings, LogOut, Store,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { roleLabelMap } from '@/utils/formatters';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: '老板驾驶舱', roles: ['manager', 'director'] },
  { to: '/ordering',  icon: UtensilsCrossed,  label: '扫码点餐',   roles: ['waiter', 'manager', 'director'] },
  { to: '/orders',    icon: ClipboardList,    label: '订单流水',   roles: ['waiter', 'chef', 'manager', 'director'] },
  { to: '/kds',       icon: ChefHat,          label: '后厨KDS',    roles: ['chef', 'manager', 'director', 'waiter'] },
  { to: '/members',   icon: Users,            label: '会员中心',   roles: ['manager', 'director'] },
  { to: '/supply',    icon: Truck,            label: '供应链',     roles: ['manager', 'director'] },
  { to: '/trace',     icon: ShieldCheck,      label: '食品安全',   roles: ['manager', 'director'] },
  { to: '/finance',   icon: ReceiptText,      label: '财务中心',   roles: ['manager', 'director'] },
  { to: '/settings',  icon: Settings,         label: '系统设置',   roles: ['director'] },
];

export default function Sidebar() {
  const { user, logout, canAccess } = useAuthStore();
  const navigate = useNavigate();
  if (!user) return null;
  const role = user.role;

  const items = NAV.filter(n => n.roles.includes(role));

  return (
    <aside className="w-60 shrink-0 h-full bg-ink-950 text-ink-100 flex flex-col border-r border-white/5 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-60" style={{ background: 'radial-gradient(480px 200px at 0% 0%, rgba(255,107,53,0.18), transparent 60%)' }} />
      <div className="relative px-5 py-5 border-b border-white/5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center text-white text-lg font-bold shadow-glow">锦</div>
        <div>
          <div className="font-display text-lg leading-none tracking-wide text-white">锦园餐饮</div>
          <div className="text-[11px] mt-1 text-ink-400 tracking-widest uppercase">Saas Platform</div>
        </div>
      </div>

      <div className="relative px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2 text-xs text-ink-400 mb-1.5"><Store size={13} /> 当前门店</div>
        <div className="text-sm font-medium text-white truncate">{user.storeName}</div>
      </div>

      <nav className="relative flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {items.map(({ to, icon: Icon, label }, idx) => (
          canAccess(to) && (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 animate-fade-in-up',
                isActive
                  ? 'bg-accent-gradient text-white shadow-glow'
                  : 'text-ink-300 hover:bg-white/5 hover:text-white',
                `stagger-${Math.min(idx + 1, 8)}`
              )}
            >
              <Icon size={18} className="shrink-0" />
              <span className="font-medium">{label}</span>
            </NavLink>
          )
        ))}
      </nav>

      <div className="relative px-4 py-4 border-t border-white/5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-lg">
            {user.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-white truncate">{user.name}</div>
            <div className={cn('text-[11px] mt-0.5', roleLabelMap[role].chip.replace('chip-', 'text-').replace('-500', '-400'))}>
              {roleLabelMap[role].label}
            </div>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-ink-300 hover:bg-white/5 hover:text-danger-400 transition-colors"
        >
          <LogOut size={14} /> 退出登录
        </button>
      </div>
    </aside>
  );
}
