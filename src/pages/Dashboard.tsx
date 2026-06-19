import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp, TrendingDown, Target, Users, Receipt, CreditCard, Store as StoreIcon, AlertTriangle, Award, Flame, Clock,
  type LucideIcon,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, LineChart, Line, Legend,
} from 'recharts';
import { useAuthStore } from '@/store/authStore';
import { buildKpiOverview, buildHotDishes, buildStoreCompare, buildRevenueTrend, buildHourlyTrend } from '@/mock/data';
import { formatCurrency, formatNumber, formatPercent, trendArrow } from '@/utils/formatters';
import { cn } from '@/lib/utils';

const PIE_COLORS = ['#FF6B35', '#3465BA', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function KpiCard({
  icon: Icon, label, value, suffix, sub, trend, tone = 'default', highlight,
}: {
  icon: LucideIcon;
  label: string; value: number; suffix?: string;
  sub: string; trend: number;
  tone?: 'default' | 'accent' | 'success' | 'danger' | 'warning';
  highlight?: string;
}) {
  const display = useCountUp(value);
  const { text, cls } = trendArrow(trend);
  return (
    <div className={cn(
      'relative rounded-2xl p-5 overflow-hidden animate-fade-in-up',
      'bg-white/[0.04] backdrop-blur border border-white/10 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.06]'
    )}>
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none opacity-40"
        style={{
          background: tone === 'accent' ? 'radial-gradient(closest-side, rgba(255,107,53,0.35), transparent)'
            : tone === 'success' ? 'radial-gradient(closest-side, rgba(16,185,129,0.3), transparent)'
            : tone === 'danger' ? 'radial-gradient(closest-side, rgba(239,68,68,0.3), transparent)'
            : tone === 'warning' ? 'radial-gradient(closest-side, rgba(245,158,11,0.3), transparent)'
            : 'radial-gradient(closest-side, rgba(52,101,186,0.35), transparent)',
        }}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs text-white/55 tracking-wide uppercase">{label}</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display font-bold tracking-tight text-white text-3xl md:text-4xl">
              {highlight ?? formatCurrency(display)}
            </span>
            {suffix && <span className="text-sm text-white/55">{suffix}</span>}
          </div>
        </div>
        <div className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center',
          tone === 'accent' && 'bg-accent-500/20 text-accent-300',
          tone === 'success' && 'bg-success-500/20 text-success-300',
          tone === 'danger' && 'bg-danger-500/20 text-danger-300',
          tone === 'warning' && 'bg-warning-500/20 text-warning-300',
          tone === 'default' && 'bg-brand-500/20 text-brand-300',
        )}>
          <Icon size={20} />
        </div>
      </div>
      <div className="relative mt-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          <span className={cn(cls, 'inline-flex items-center gap-0.5 font-medium')}>
            {trend > 0 ? <TrendingUp size={12} /> : trend < 0 ? <TrendingDown size={12} /> : null}
            {text}
          </span>
          <span className="text-white/40">vs 昨日</span>
        </div>
        <div className="text-white/50">{sub}</div>
      </div>
    </div>
  );
}

function TargetRing({ value }: { value: number }) {
  const R = 44;
  const C = 2 * Math.PI * R;
  const offset = C - (C * Math.min(value, 100)) / 100;
  const animated = useCountUp(value);
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF6B35" />
            <stop offset="100%" stopColor="#FFB58A" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
        <circle
          cx="50" cy="50" r={R}
          stroke="url(#ringGrad)" strokeWidth="8" fill="none" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C - (C * Math.min(animated, 100)) / 100}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }}
        />
        <circle cx="50" cy="50" r={R - 12} fill="rgba(255,107,53,0.08)" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-display text-2xl font-bold text-white">{animated}<span className="text-sm text-white/50">%</span></div>
        <div className="text-[10px] text-white/45 -mt-0.5 tracking-wide">目标完成</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const storeId = user?.role === 'director' ? null : user?.storeId ?? 's02';
  const kpi = useMemo(() => buildKpiOverview(storeId), [storeId]);
  const hot = useMemo(buildHotDishes, []);
  const compare = useMemo(buildStoreCompare, []);
  const revenue = useMemo(buildRevenueTrend, []);
  const hourly = useMemo(buildHourlyTrend, []);

  const pieData = [
    { name: '招牌菜', value: 32.4 },
    { name: '热菜', value: 28.6 },
    { name: '主食', value: 14.2 },
    { name: '饮品', value: 13.8 },
    { name: '汤品', value: 6.1 },
    { name: '小吃', value: 4.9 },
  ];

  const topStore = compare[0];
  const bottomStore = compare[compare.length - 1];

  const radarData = [
    { subject: '营收', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((bottomStore.revenue / topStore.revenue) * 100) },
    { subject: '坪效', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((bottomStore.areaEff / topStore.areaEff) * 100) },
    { subject: '人效', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((bottomStore.peopleEff / topStore.peopleEff) * 100) },
    { subject: '毛利率', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((bottomStore.marginRate / topStore.marginRate) * 100) },
    { subject: '客单价', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((bottomStore.avgPrice / topStore.avgPrice) * 100) },
    { subject: '满意度', [topStore.storeName]: 100, [bottomStore.storeName]: Math.round((1 - bottomStore.complaintRate) / (1 - topStore.complaintRate) * 100) },
  ];

  return (
    <div className="min-h-full -m-6 p-6 dashboard-bg noise-overlay relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-dark [background-size:48px_48px] opacity-[0.07] pointer-events-none" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] -translate-y-1/2 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(255,107,53,0.12)' }} />

      <div className="relative">
        <div className="flex flex-col lg:flex-row gap-4 mb-6 animate-fade-in">
          <div className="flex-1 flex items-center gap-4 rounded-2xl p-5 bg-gradient-to-r from-accent-500/15 via-accent-500/5 to-transparent border border-accent-500/25 backdrop-blur">
            <TargetRing value={kpi.targetCompletion} />
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Target size={14} className="text-accent-400" />
                <div className="text-xs uppercase tracking-widest text-white/50">今日经营目标</div>
              </div>
              <div className="font-display text-2xl md:text-3xl text-white font-bold">
                进度 {kpi.targetCompletion}% · 已完成 {formatCurrency(kpi.todayRevenue)}
              </div>
              <div className="text-xs text-white/50 mt-1">
                距离目标还差 <span className="text-accent-300 font-medium">{formatCurrency(Math.max(0, (user ? (storeId ? 85000 : 98000 * 11.8) : 0) - kpi.todayRevenue))}</span>
                ，当前 <span className="text-success-400 font-medium">12家门店</span> 全部营业中
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full lg:w-[640px]">
            {[
              { label: '在用桌台', value: kpi.activeDiningTables, suffix: '桌', tone: 'success', sub: '翻台率 3.8 次/日', icon: StoreIcon },
              { label: '新增会员', value: kpi.memberNewToday, suffix: '人', tone: 'accent', sub: '累计会员 3,856', icon: Users },
              { label: '客诉待处理', value: kpi.complaintCount, suffix: '单', tone: 'warning', sub: '客诉率 0.38%', icon: AlertTriangle },
            ].map((it, i) => (
              <div key={i} className={cn(
                'rounded-2xl p-4 backdrop-blur border border-white/10 animate-fade-in-up stagger-1',
                it.tone === 'success' && 'bg-success-500/10 border-success-500/25',
                it.tone === 'accent' && 'bg-accent-500/10 border-accent-500/25',
                it.tone === 'warning' && 'bg-warning-500/10 border-warning-500/25',
              )}>
                <div className="flex items-center gap-2 text-white/60 text-xs mb-2">
                  <it.icon size={13} />
                  <span className="tracking-wide uppercase">{it.label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl md:text-3xl font-bold text-white">{useCountUp(it.value)}</span>
                  <span className="text-xs text-white/50">{it.suffix}</span>
                </div>
                <div className="text-[11px] text-white/40 mt-1">{it.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KpiCard icon={CreditCard} label="今日营收" value={kpi.todayRevenue}
            sub={`昨日 ${formatCurrency(kpi.yesterdayRevenue)}`}
            trend={((kpi.todayRevenue - kpi.yesterdayRevenue) / kpi.yesterdayRevenue) * 100}
            tone="accent" />
          <KpiCard icon={Receipt} label="今日订单" value={kpi.todayOrders}
            suffix="单" highlight={formatNumber(useCountUp(kpi.todayOrders))}
            sub={`昨日 ${formatNumber(kpi.yesterdayOrders)} 单`}
            trend={((kpi.todayOrders - kpi.yesterdayOrders) / kpi.yesterdayOrders) * 100}
            tone="default" />
          <KpiCard icon={TrendingUp} label="客单价" value={Math.round(kpi.avgOrderPrice * 10)}
            suffix="元" highlight={kpi.avgOrderPrice.toFixed(1)}
            sub="上周同期 312.4 元"
            trend={3.6} tone="success" />
          <KpiCard icon={Clock} label="本周累计营收" value={kpi.lastWeekRevenue}
            sub="环比 +8.6%"
            trend={8.6} tone="warning" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
          <div className="xl:col-span-2 rounded-2xl p-5 bg-white/[0.04] backdrop-blur border border-white/10 animate-fade-in-up stagger-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 text-white text-lg font-display">
                  <Flame size={18} className="text-accent-400" />
                  营收趋势
                </div>
                <div className="text-xs text-white/40 mt-1">近14天全品牌营收走势</div>
              </div>
              <div className="flex gap-2">
                {['7天', '14天', '30天'].map((l, i) => (
                  <button key={l} className={cn(
                    'px-3 py-1 rounded-lg text-xs transition-colors',
                    i === 1 ? 'bg-accent-gradient text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
                  )}>{l}</button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenue} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF6B35" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#FF6B35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.35)" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={11} axisLine={false} tickLine={false}
                  tickFormatter={v => formatNumber(v)} />
                <Tooltip
                  contentStyle={{ background: 'rgba(11,30,63,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12, color: '#fff' }}
                  formatter={(v: number) => [formatCurrency(v), '营收']}
                />
                <Area type="monotone" dataKey="value" stroke="#FF6B35" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl p-5 bg-white/[0.04] backdrop-blur border border-white/10 animate-fade-in-up stagger-3">
            <div className="mb-4">
              <div className="flex items-center gap-2 text-white text-lg font-display">
                <Award size={18} className="text-warning-400" />
                爆品TOP10
              </div>
              <div className="text-xs text-white/40 mt-1">全品牌销量/营收排行</div>
            </div>
            <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
              {hot.map((d, i) => {
                const max = hot[0].salesCount;
                const { cls: tcls, text: ttxt } = trendArrow(d.trend);
                return (
                  <div key={d.dishId} className="group">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0',
                        i < 3 ? 'bg-accent-gradient text-white shadow-glow' : 'bg-white/10 text-white/60'
                      )}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-white truncate">{d.dishName}</div>
                          <div className={cn('text-[11px] ml-2 shrink-0', tcls)}>{ttxt}</div>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-300 transition-all duration-700"
                            style={{ width: `${(d.salesCount / max) * 100}%` }} />
                        </div>
                      </div>
                      <div className="text-right shrink-0 w-20">
                        <div className="text-xs font-semibold text-white">{formatNumber(d.salesCount)}份</div>
                        <div className="text-[10px] text-white/40">{formatCurrency(d.revenue)}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="rounded-2xl p-5 bg-white/[0.04] backdrop-blur border border-white/10 animate-fade-in-up stagger-4">
            <div className="mb-4">
              <div className="text-white text-lg font-display">⏰ 时段分布</div>
              <div className="text-xs text-white/40 mt-1">今日各时段订单/营收</div>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={hourly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'rgba(11,30,63,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12, color: '#fff' }}
                />
                <Bar dataKey="value" name="营收" fill="#3465BA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="value2" name="订单数" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-5 text-xs text-white/50 mt-2">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-brand-400 inline-block" />营收</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-success-500 inline-block" />订单数</span>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-white/[0.04] backdrop-blur border border-white/10 animate-fade-in-up stagger-5">
            <div className="mb-3">
              <div className="text-white text-lg font-display">📊 品类占比</div>
              <div className="text-xs text-white/40 mt-1">今日营收结构</div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  stroke="rgba(11,30,63,1)"
                  strokeWidth={2}
                >
                  {pieData.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'rgba(11,30,63,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12, color: '#fff' }}
                  formatter={(v: number) => [v.toFixed(1) + '%', '占比']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              {pieData.map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-[11px] text-white/70">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PIE_COLORS[i] }} />
                  <span className="truncate">{p.name}</span>
                  <span className="ml-auto text-white/40">{p.value.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-white/[0.04] backdrop-blur border border-white/10 animate-fade-in-up stagger-6">
            <div className="mb-3">
              <div className="text-white text-lg font-display">🎯 门店对比</div>
              <div className="text-xs text-white/40 mt-1">TOP vs 尾店 多维能力雷达</div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" stroke="rgba(255,255,255,0.6)" fontSize={11} />
                <PolarRadiusAxis stroke="rgba(255,255,255,0.15)" fontSize={9} axisLine={false} tick={false} />
                <Radar name={topStore.storeName} dataKey={topStore.storeName} stroke="#FF6B35" strokeWidth={2} fill="#FF6B35" fillOpacity={0.3} />
                <Radar name={bottomStore.storeName} dataKey={bottomStore.storeName} stroke="#3465BA" strokeWidth={2} fill="#3465BA" fillOpacity={0.25} />
                <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }} iconSize={10} />
                <Tooltip contentStyle={{ background: 'rgba(11,30,63,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12, color: '#fff' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] backdrop-blur border border-white/10 overflow-hidden animate-fade-in-up stagger-7">
          <div className="p-5 pb-3 flex items-center justify-between border-b border-white/10">
            <div>
              <div className="text-white text-lg font-display flex items-center gap-2">
                <StoreIcon size={18} className="text-brand-300" />
                门店经营矩阵
              </div>
              <div className="text-xs text-white/40 mt-1">全部门店核心指标对比 · 共 {compare.length} 家</div>
            </div>
            <div className="flex gap-2 text-xs">
              <button className="chip-info">按营收</button>
              <button className="chip-gray">按坪效</button>
              <button className="chip-gray">按毛利率</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-white/40">
                  <th className="text-left px-5 py-3 font-medium">排名</th>
                  <th className="text-left px-5 py-3 font-medium">门店</th>
                  <th className="text-left px-5 py-3 font-medium">城市</th>
                  <th className="text-right px-5 py-3 font-medium">今日营收</th>
                  <th className="text-right px-5 py-3 font-medium">订单</th>
                  <th className="text-right px-5 py-3 font-medium">客单价</th>
                  <th className="text-right px-5 py-3 font-medium">人效</th>
                  <th className="text-right px-5 py-3 font-medium">坪效</th>
                  <th className="text-right px-5 py-3 font-medium">毛利率</th>
                  <th className="text-right px-5 py-3 font-medium">客诉率</th>
                  <th className="text-center px-5 py-3 font-medium">综合状态</th>
                </tr>
              </thead>
              <tbody>
                {compare.map((s, i) => {
                  const maxRev = compare[0].revenue;
                  const revPct = (s.revenue / maxRev) * 100;
                  return (
                    <tr key={s.storeId} className="border-t border-white/5 hover:bg-white/[0.03] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold',
                          i < 3 ? 'bg-accent-gradient text-white shadow-glow' : 'bg-white/10 text-white/70'
                        )}>{i + 1}</div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-white whitespace-nowrap">{s.storeName}</td>
                      <td className="px-5 py-3.5 text-white/50">{s.city}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="font-semibold text-white">{formatCurrency(s.revenue)}</div>
                        <div className="mt-1 h-1 rounded-full bg-white/5 overflow-hidden w-32 ml-auto">
                          <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-300" style={{ width: `${revPct}%` }} />
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right text-white/80">{formatNumber(s.orders)}</td>
                      <td className="px-5 py-3.5 text-right text-white/80">¥{s.avgPrice}</td>
                      <td className="px-5 py-3.5 text-right text-white/80">{formatNumber(s.peopleEff)}</td>
                      <td className="px-5 py-3.5 text-right text-white/80">{formatNumber(s.areaEff)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <span className={cn('font-medium', s.marginRate >= 0.55 ? 'text-success-400' : s.marginRate >= 0.5 ? 'text-warning-400' : 'text-danger-400')}>
                          {formatPercent(s.marginRate, 0)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className={cn(s.complaintRate < 0.003 ? 'text-success-400' : s.complaintRate < 0.005 ? 'text-warning-400' : 'text-danger-400')}>
                          {(s.complaintRate * 100).toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {s.rank <= 3 && <span className="chip-accent">🥇 标杆</span>}
                        {s.rank > 3 && s.rank <= 8 && <span className="chip-success">✅ 达标</span>}
                        {s.rank > 8 && <span className="chip-warning">⚠️ 关注</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-white/25">
          锦园餐饮连锁 · 经营驾驶舱 v3.2.0 · 数据每 30 秒自动刷新
        </div>
      </div>
    </div>
  );
}
