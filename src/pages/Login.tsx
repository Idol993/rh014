import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UtensilsCrossed, Store, ShieldCheck, ArrowRight, Eye, EyeOff, } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { STORES } from '@/mock/data';
import type { Role } from '@/types';
import { roleLabelMap } from '@/utils/formatters';

const ROLES: Role[] = ['waiter', 'chef', 'manager', 'director'];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const { login } = useAuthStore();

  const [role, setRole] = useState<Role>('director');
  const [storeId, setStoreId] = useState('s02');
  const [account, setAccount] = useState('admin');
  const [password, setPassword] = useState('88888888');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const redirect = location.state?.from || (role === 'chef' ? '/kds' : role === 'waiter' ? '/ordering' : '/dashboard');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login(role, storeId);
      setLoading(false);
      navigate(redirect, { replace: true });
    }, 650);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden dashboard-bg noise-overlay flex items-center justify-center p-4 sm:p-8">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(800px 500px at 80% 20%, rgba(255,107,53,0.22), transparent 60%), radial-gradient(600px 400px at 10% 90%, rgba(52,101,186,0.35), transparent 60%)' }}
      />
      <div className="absolute inset-0 bg-grid-dark [background-size:42px_42px] opacity-20 pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] border border-white/10 animate-fade-in-up">
        <div className="hidden md:flex flex-col justify-between p-10 relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)', backdropFilter: 'blur(8px)' }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(500px 250px at 100% 0%, rgba(255,107,53,0.25), transparent 60%)' }}
          />
          <div className="flex items-center gap-3 relative">
            <div className="w-14 h-14 rounded-2xl bg-accent-gradient flex items-center justify-center text-white text-2xl font-bold shadow-glow">锦</div>
            <div>
              <div className="font-display text-2xl tracking-wider text-white">锦园餐饮集团</div>
              <div className="text-xs text-white/50 tracking-[0.28em] uppercase mt-1">Chain Restaurant SaaS</div>
            </div>
          </div>

          <div className="relative space-y-6">
            <div>
              <h2 className="font-display text-4xl leading-tight text-white mb-3">
                让每一家门店<br />
                <span className="bg-accent-gradient bg-clip-text text-transparent">都成为盈利引擎</span>
              </h2>
              <p className="text-white/60 text-sm leading-relaxed max-w-md">
                从前台点餐、后厨KDS到供应链闭环、经营驾驶舱，一站式数字化管理12家门店的每一个细节。
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { k: '12', v: '直营门店' },
                { k: '2,850+', v: '日均订单' },
                { k: '86万', v: '日均营收' },
              ].map((it, i) => (
                <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur animate-fade-in-up stagger-1" style={{ animationDelay: `${120 + i * 80}ms` }}>
                  <div className="font-display text-2xl font-bold text-white">{it.k}</div>
                  <div className="text-[11px] text-white/50 mt-1 tracking-wide">{it.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative text-[11px] text-white/30 tracking-wide">
            © 2026 Jinyuan Catering Group · 连锁餐饮SaaS v3.2.0
          </div>
        </div>

        <div className="bg-white dark:bg-ink-900 p-7 sm:p-10">
          <div className="flex items-center gap-2 text-xs text-ink-500 mb-6">
            <ShieldCheck size={14} className="text-accent-500" />
            安全登录 · 企业内网加密通道
          </div>
          <h1 className="font-display text-2xl text-ink-900 dark:text-white mb-1">欢迎回来 👋</h1>
          <p className="text-sm text-ink-500 mb-7">请选择角色与门店，开始今天的经营</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-2 tracking-wide uppercase">
                选择角色
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ROLES.map((r) => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setRole(r)}
                    className={cn(
                      'relative rounded-xl px-2 py-3 border text-center transition-all duration-200',
                      role === r
                        ? 'border-accent-400 bg-accent-50 dark:bg-accent-500/10 shadow-glow'
                        : 'border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600 bg-white dark:bg-ink-800/50'
                    )}
                  >
                    <div className="text-xl mb-1">{roleLabelMap[r].chip.includes('info') ? '👩‍🍳' : roleLabelMap[r].chip.includes('accent') ? '👨‍🍳' : roleLabelMap[r].chip.includes('success') ? '👩‍💼' : '🧑‍💼'}</div>
                    <div className={cn('text-sm font-semibold', role === r ? 'text-accent-600 dark:text-accent-400' : 'text-ink-700 dark:text-ink-200')}>
                      {roleLabelMap[r].label}
                    </div>
                    <div className="text-[10px] mt-0.5 text-ink-400">{roleLabelMap[r].desc}</div>
                    {role === r && <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-500 animate-pulse-soft" />}
                  </button>
                ))}
              </div>
            </div>

            {(role === 'waiter' || role === 'chef' || role === 'manager') && (
              <div>
                <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-2 tracking-wide uppercase flex items-center gap-1.5">
                  <Store size={12} /> 选择门店
                </label>
                <select value={storeId} onChange={e => setStoreId(e.target.value)} className="input">
                  {STORES.map(s => (
                    <option key={s.id} value={s.id}>{s.name} · {s.city}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-2 tracking-wide uppercase">账号</label>
                <input value={account} onChange={e => setAccount(e.target.value)} className="input" placeholder="请输入员工账号" />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-600 dark:text-ink-300 mb-2 tracking-wide uppercase">密码</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input pr-10"
                    placeholder="请输入登录密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(s => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600 dark:hover:text-ink-200 p-1"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-ink-600 dark:text-ink-300 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-3.5 h-3.5 rounded border-ink-300 text-accent-500 focus:ring-accent-500" />
                记住登录状态（7天）
              </label>
              <a className="text-accent-500 hover:text-accent-600 cursor-pointer">忘记密码？</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                'btn-primary w-full !py-3 text-base gap-2 group',
                loading && 'opacity-80 cursor-wait'
              )}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  正在验证身份…
                </>
              ) : (
                <>
                  进入系统
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between text-[11px] text-ink-400">
            <div className="flex items-center gap-2">
              <UtensilsCrossed size={12} className="text-accent-500" />
              <span>锦园SaaS · 经营有章法</span>
            </div>
            <span>技术支持：400-888-0606</span>
          </div>
        </div>
      </div>
    </div>
  );
}
