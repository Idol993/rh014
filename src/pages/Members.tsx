import { useMemo, useState } from 'react';
import {
  Users, Gift, TrendingUp, Search, Filter, Tag, Crown, Coins, Bell, Calendar, ChevronRight, Sparkles, Target, Send, Ticket, RefreshCw, Check,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { cn } from '@/lib/utils';
import { useMemberStore } from '@/store/memberStore';
import { memberLevelMap, maskPhone, formatCurrency, formatAgo, formatNumber } from '@/utils/formatters';
import type { Member, MemberLevel } from '@/types';
import { pushToast } from '@/components/Topbar';

const PIE_COLORS = ['#94A3B8', '#3465BA', '#F59E0B', '#FF6B35'];

function triggerRule(m: Member): { shouldTrigger: boolean; reason: string; coupon: { name: string; value: number; threshold: number; type: string } | null } {
  const daysSinceLastOrder = Math.floor((Date.now() - m.lastOrderAt) / (24 * 3600 * 1000));
  if (daysSinceLastOrder >= 14 && m.orderCount >= 5) {
    return { shouldTrigger: true, reason: `休眠${daysSinceLastOrder}天+历史${m.orderCount}单`, coupon: { name: '唤醒专属8折券', value: 0.8, threshold: 100, type: 'discount' } };
  }
  if (daysSinceLastOrder >= 7 && m.orderCount >= 3) {
    return { shouldTrigger: true, reason: `连续${daysSinceLastOrder}天未下单`, coupon: { name: '复购满150减30', value: 30, threshold: 150, type: 'amount' } };
  }
  if (m.totalSpent >= 2000 && m.level === 'gold') {
    return { shouldTrigger: true, reason: '累计消费达标', coupon: { name: '金卡回馈券', value: 30, threshold: 0, type: 'amount' } };
  }
  return { shouldTrigger: false, reason: '暂无触发', coupon: null };
}

export default function Members() {
  const [kw, setKw] = useState('');
  const [levelFilter, setLevelFilter] = useState<MemberLevel | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const members = useMemberStore(s => s.members);
  const couponRecords = useMemberStore(s => s.couponRecords);
  const sendCoupon = useMemberStore(s => s.sendCoupon);
  const batchTrigger = useMemberStore(s => s.batchTrigger);

  const selected = useMemo(() => {
    if (!selectedId) return null;
    return members.find(m => m.id === selectedId) ?? null;
  }, [selectedId, members]);

  const data = useMemo(() => {
    let list = members;
    if (kw.trim()) {
      const k = kw.trim();
      list = list.filter(m => m.name.includes(k) || m.phone.includes(k));
    }
    if (levelFilter !== 'all') list = list.filter(m => m.level === levelFilter);
    return [...list].sort((a, b) => b.totalSpent - a.totalSpent);
  }, [kw, levelFilter, members]);

  const kpi = useMemo(() => {
    const total = members.length;
    const active = members.filter(m => (Date.now() - m.lastOrderAt) < 7 * 24 * 3600 * 1000).length;
    const sum = members.reduce((s, m) => s + m.totalSpent, 0);
    const dormant = members.filter(m => (Date.now() - m.lastOrderAt) >= 14 * 24 * 3600 * 1000).length;
    return { total, active, avg: Math.round(sum / total), dormant };
  }, [members]);

  const pieData = useMemo(() => {
    const levels: MemberLevel[] = ['bronze', 'silver', 'gold', 'platinum'];
    return levels.map(l => ({ name: memberLevelMap[l].label, value: members.filter(m => m.level === l).length }));
  }, [members]);

  const funnel = [
    { name: '曝光用户', value: 12850, color: '#CBD5E1' },
    { name: '注册会员', value: 3856, color: '#3465BA' },
    { name: '首次下单', value: 2765, color: '#5B89D4' },
    { name: '复购3次+', value: 1412, color: '#F59E0B' },
    { name: '金卡以上', value: 326, color: '#FF6B35' },
  ];

  const freqChart = [
    { name: '周', v0: 58, v1: 42 },
    { name: '双周', v0: 132, v1: 98 },
    { name: '月', v0: 288, v1: 206 },
    { name: '双月', v0: 410, v1: 301 },
    { name: '季度+', v0: 185, v1: 132 },
  ];

  const handleSendCoupon = (m: Member) => {
    const r = triggerRule(m);
    if (r.coupon) {
      const ok = sendCoupon(m.id, { ...r.coupon, expireAt: Date.now() + 14 * 24 * 3600 * 1000, type: r.coupon.type as 'discount' | 'amount' }, r.reason);
      if (ok) {
        pushToast({ type: 'success', title: `🎫 已发放「${r.coupon.name}」`, desc: `至 ${m.name} · ${maskPhone(m.phone)}` });
      }
    } else {
      const ok = sendCoupon(m.id, { name: '会员专享无门槛券', value: 20, threshold: 0, type: 'amount', expireAt: Date.now() + 30 * 24 * 3600 * 1000 }, '手动发放');
      if (ok) {
        pushToast({ type: 'info', title: '已手动发放无门槛券', desc: `至 ${m.name}` });
      }
    }
  };

  const handleBatchTrigger = () => {
    const r = batchTrigger();
    pushToast({ type: 'success', title: '⚡ 复购券引擎启动', desc: `检测到 ${r.count} 位符合条件会员，优惠券已发放` });
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: '会员总数', value: kpi.total, suffix: '人', tone: 'chip-info', sub: '本周新增 86 人' },
          { icon: Crown, label: '活跃会员', value: kpi.active, suffix: '人', tone: 'chip-success', sub: `活跃率 ${((kpi.active / kpi.total) * 100).toFixed(0)}%` },
          { icon: Coins, label: '人均贡献', value: kpi.avg, suffix: '元', tone: 'chip-accent', sub: '客单价 335.6 元' },
          { icon: Bell, label: '需唤醒', value: kpi.dormant, suffix: '人', tone: 'chip-warning', sub: '≥14天未消费' },
        ].map((it, i) => (
          <div key={i} className="card card-hover p-5 animate-fade-in-up stagger-1">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-ink-500 uppercase tracking-wider">{it.label}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold">{formatNumber(it.value)}</span>
                  <span className="text-sm text-ink-400">{it.suffix}</span>
                </div>
                <div className={cn('mt-3 inline-flex', it.tone)}>{it.sub}</div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300 flex items-center justify-center">
                <it.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="section-title !text-lg">等级分布</h3>
              <p className="text-xs text-ink-500 mt-0.5">4级会员体系</p>
            </div>
            <button className="btn-ghost !text-xs !p-2">详情</button>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="#fff" strokeWidth={3}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5">
            {pieData.map((p, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-ink-600">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: PIE_COLORS[i] }} />
                <span>{p.name}</span>
                <span className="ml-auto font-semibold">{p.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="section-title !text-lg flex items-center gap-2"><Sparkles size={16} className="text-accent-500" /> 转化漏斗</h3>
              <p className="text-xs text-ink-500 mt-0.5">曝光 → 忠诚会员</p>
            </div>
          </div>
          <div className="space-y-2.5 py-2">
            {funnel.map((f, i) => {
              const pct = (f.value / funnel[0].value) * 100;
              const rate = i === 0 ? null : ((f.value / funnel[i - 1].value) * 100).toFixed(1);
              return (
                <div key={i}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-ink-600">{f.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-ink-800">{formatNumber(f.value)}</span>
                      {rate && <span className={cn(parseFloat(rate) < 50 ? 'text-danger-500' : 'text-success-600')}>↓ {rate}%</span>}
                    </div>
                  </div>
                  <div className="h-6 rounded-lg overflow-hidden bg-ink-50 relative">
                    <div className="h-full rounded-lg transition-all duration-700 flex items-center justify-end pr-3 text-[10px] font-bold text-white"
                      style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${f.color}, ${f.color}dd)` }}>
                      {pct > 15 && `${pct.toFixed(0)}%`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="section-title !text-lg flex items-center gap-2"><Gift size={16} className="text-accent-500" /> 复购券引擎</h3>
              <p className="text-xs text-ink-500 mt-0.5">基于消费频次自动触发</p>
            </div>
            <button onClick={handleBatchTrigger} className="btn-primary !py-1.5 !text-xs gap-1">
              <Send size={12} /> 立即扫描
            </button>
          </div>
          <div className="space-y-2.5 text-xs">
            {[
              { t: '连续7天未下单+≥3单', r: '满150减30', n: 186, tone: 'bg-accent-50 text-accent-700 border-accent-200' },
              { t: '连续14天未下单+≥5单', r: '全单8折 · 满100', n: 74, tone: 'bg-warning-50 text-warning-700 border-warning-200' },
              { t: '月消费≥2000元', r: '30元无门槛', n: 42, tone: 'bg-brand-50 text-brand-700 border-brand-200' },
              { t: '生日前3天+银卡', r: '50元+赠菜', n: 18, tone: 'bg-success-50 text-success-700 border-success-200' },
            ].map((r, i) => (
              <div key={i} className={cn('rounded-xl border p-3', r.tone)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target size={13} />
                    <span className="font-medium">{r.t}</span>
                  </div>
                  <span className="chip-white !bg-white/70">{r.n} 人</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1"><Ticket size={12} /> 发放：<b>{r.r}</b></span>
                  <button className="underline underline-offset-2 text-current">立即发放 →</button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl p-3 bg-ink-50 flex items-center justify-between">
            <div>
              <div className="text-xs text-ink-500">本月已发券</div>
              <div className="font-display text-2xl font-bold">1,286<span className="text-sm text-ink-400 ml-1">张</span></div>
            </div>
            <div className="text-right">
              <div className="text-xs text-ink-500">核销率</div>
              <div className="text-lg font-bold text-success-600">62.8%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="p-5 flex flex-wrap gap-3 items-center justify-between border-b border-ink-100 dark:border-ink-800">
            <div>
              <h3 className="section-title !text-lg">会员档案</h3>
              <p className="text-xs text-ink-500 mt-0.5">共 {data.length} 位会员</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input value={kw} onChange={e => setKw(e.target.value)} placeholder="姓名/手机号" className="input !py-2 !w-44 pl-8" />
              </div>
              <select value={levelFilter} onChange={e => setLevelFilter(e.target.value as any)} className="input !py-2 !w-28">
                <option value="all">全部等级</option>
                <option value="bronze">铜卡</option>
                <option value="silver">银卡</option>
                <option value="gold">金卡</option>
                <option value="platinum">钻石卡</option>
              </select>
              <button className="btn-secondary !py-2 gap-1 !text-xs"><Filter size={13} /> 高级筛选</button>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[560px]">
            <table className="w-full text-sm">
              <thead className="bg-ink-50/80 sticky top-0 z-10">
                <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                  <th className="text-left px-5 py-3 font-medium">会员</th>
                  <th className="text-left px-5 py-3 font-medium">等级</th>
                  <th className="text-right px-5 py-3 font-medium">累计消费</th>
                  <th className="text-right px-5 py-3 font-medium">订单</th>
                  <th className="text-left px-5 py-3 font-medium">最近消费</th>
                  <th className="text-left px-5 py-3 font-medium">标签</th>
                  <th className="text-center px-5 py-3 font-medium">复购状态</th>
                  <th className="text-right px-5 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {data.map((m, i) => {
                  const r = triggerRule(m);
                  const levelMeta = memberLevelMap[m.level];
                  return (
                    <tr key={m.id} className="border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/60 transition-colors cursor-pointer" onClick={() => setSelectedId(m.id)}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-100 to-accent-100 flex items-center justify-center text-lg">{m.avatar}</div>
                          <div>
                            <div className="font-medium text-ink-900 dark:text-white">{m.name}</div>
                            <div className="text-[11px] text-ink-400">{maskPhone(m.phone)} · 积分 {formatNumber(m.points)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><span className={cn(levelMeta.chip)}>{levelMeta.label}</span></td>
                      <td className="px-5 py-3.5 text-right font-semibold">{formatCurrency(m.totalSpent)}</td>
                      <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">{m.orderCount} 单</td>
                      <td className="px-5 py-3.5 text-ink-500">{formatAgo(m.lastOrderAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[140px]">
                          {m.tags.slice(0, 2).map(t => <span key={t} className="chip-gray !py-0 !px-1.5 text-[10px]">{t}</span>)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {r.shouldTrigger
                          ? <span className="chip-accent !text-[10px] flex items-center gap-1 justify-center mx-auto w-fit"><Gift size={11} /> 可发券</span>
                          : <span className="chip-success !text-[10px]">活跃</span>}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={e => { e.stopPropagation(); handleSendCoupon(m); }}
                          className="btn-secondary !py-1 !text-xs gap-1"
                        >
                          <Send size={11} /> 发券
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5 border-b border-ink-100 dark:border-ink-800 flex items-center justify-between">
            <h3 className="section-title !text-lg flex items-center gap-2"><Calendar size={16} className="text-brand-500" /> 消费频次分析</h3>
            <button className="text-xs text-ink-400 flex items-center gap-1"><RefreshCw size={11} /> 本周</button>
          </div>
          <div className="p-3">
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={freqChart} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #E2E8F0' }} />
                <Bar dataKey="v0" name="会员数" fill="#3465BA" radius={[5, 5, 0, 0]} />
                <Bar dataKey="v1" name="活跃" fill="#FF6B35" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 text-xs text-ink-500 mt-1">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-brand-400" /> 会员人数</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-accent-500" /> 活跃数</span>
            </div>
          </div>

          <div className="p-5 border-t border-ink-100 dark:border-ink-800">
            <h4 className="font-semibold text-ink-800 text-sm mb-3 flex items-center gap-1.5"><Tag size={14} className="text-accent-500" /> 最近券记录</h4>
            <div className="space-y-2.5">
              {couponRecords.length === 0 ? (
                <div className="py-4 text-center text-xs text-ink-400">暂无券记录</div>
              ) : (
                couponRecords.slice(0, 10).map((r, i) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl p-2.5 bg-ink-50/60 hover:bg-ink-50 transition-colors text-xs animate-fade-in-up" style={{ animationDelay: `${i * 20}ms` }}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center text-xs shadow-sm shrink-0',
                        r.type === 'issue' ? 'bg-accent-50 text-accent-600' : 'bg-success-50 text-success-600'
                      )}>
                        {r.type === 'issue' ? <Gift size={13} /> : <Check size={13} />}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-ink-800 truncate">
                          {r.type === 'issue' ? '发放' : '核销'} · {r.memberName}
                          <span className="text-accent-600 ml-1">「{r.couponName}」</span>
                        </div>
                        <div className="text-[10px] text-ink-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <span>{r.triggerType}</span>
                          {r.orderNo && <span className="chip-info inline-flex !text-[9px] !py-0 !px-1.5">订单 {r.orderNo}</span>}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-ink-400 shrink-0">{formatAgo(r.createdAt)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/55 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setSelectedId(null)}>
          <div className="w-full max-w-lg card overflow-hidden animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <div className="relative h-32 bg-gradient-to-br from-brand-500 via-brand-400 to-accent-500 text-white p-5">
              <button onClick={() => setSelectedId(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center hover:bg-white/30">✕</button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-4xl border-2 border-white/30 shadow-lg">{selected.avatar}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-bold">{selected.name}</h2>
                    <span className={cn(memberLevelMap[selected.level].chip, '!bg-white/20 !text-white !border-white/30')}>{memberLevelMap[selected.level].label}</span>
                  </div>
                  <div className="text-xs text-white/80 mt-1">{maskPhone(selected.phone)} · 加入会员 186 天</div>
                </div>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl p-3 bg-ink-50 text-center">
                  <div className="text-[11px] text-ink-500">累计消费</div>
                  <div className="font-display text-lg font-bold text-ink-800 mt-1">{formatCurrency(selected.totalSpent)}</div>
                </div>
                <div className="rounded-xl p-3 bg-ink-50 text-center">
                  <div className="text-[11px] text-ink-500">订单数</div>
                  <div className="font-display text-lg font-bold text-ink-800 mt-1">{selected.orderCount}</div>
                </div>
                <div className="rounded-xl p-3 bg-ink-50 text-center">
                  <div className="text-[11px] text-ink-500">积分</div>
                  <div className="font-display text-lg font-bold text-accent-600 mt-1">{formatNumber(selected.points)}</div>
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-800 mb-2 flex items-center justify-between">
                  <span>可用券 <span className="text-xs text-ink-400 font-normal ml-1">({selected.coupons.filter(c => !c.isUsed).length})</span></span>
                  <span className="text-xs text-ink-400">已用 {selected.coupons.filter(c => c.isUsed).length} 张</span>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selected.coupons.length === 0 ? (
                    <div className="py-6 text-center text-xs text-ink-400">暂无优惠券</div>
                  ) : (
                    selected.coupons.map(c => (
                      <div key={c.id} className={cn(
                        'flex items-center gap-3 rounded-xl p-3 border relative overflow-hidden',
                        c.isUsed
                          ? 'bg-ink-50 border-ink-100 opacity-60'
                          : 'bg-gradient-to-r from-accent-50 via-brand-50/60 to-white border-accent-100/70'
                      )}>
                        {c.isUsed && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 rotate-12 px-2 py-0.5 rounded border border-ink-300 text-ink-400 text-[10px] font-bold tracking-wider">
                            已核销
                          </div>
                        )}
                        <div className="w-16 text-center shrink-0">
                          {c.type === 'amount' ? (
                            <>
                              <div className={cn('font-display text-2xl font-bold leading-none', c.isUsed ? 'text-ink-400' : 'text-accent-600')}>¥{c.value}</div>
                              <div className={cn('text-[10px] mt-0.5', c.isUsed ? 'text-ink-300' : 'text-accent-500')}>{c.threshold > 0 ? `满${c.threshold}可用` : '无门槛'}</div>
                            </>
                          ) : (
                            <>
                              <div className={cn('font-display text-2xl font-bold leading-none', c.isUsed ? 'text-ink-400' : 'text-accent-600')}>{c.value * 10}折</div>
                              <div className={cn('text-[10px] mt-0.5', c.isUsed ? 'text-ink-300' : 'text-accent-500')}>满{c.threshold}可用</div>
                            </>
                          )}
                        </div>
                        <div className={cn('w-px h-10 border-l border-dashed', c.isUsed ? 'border-ink-200' : 'border-accent-300')} />
                        <div className="flex-1 min-w-0 pr-14">
                          <div className={cn('font-semibold text-sm', c.isUsed ? 'text-ink-400' : 'text-ink-800')}>{c.name}</div>
                          <div className="text-[11px] text-ink-500 mt-0.5">有效期至 {new Date(c.expireAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
