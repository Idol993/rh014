import { useMemo, useState } from 'react';
import {
  Receipt, Wallet, TrendingDown, TrendingUp, AlertTriangle, PieChart, DollarSign, Users, Search, Filter, Download, BarChart3, ArrowUpDown, ChevronRight, Target, PiggyBank, Activity,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, Legend, ComposedChart, Cell as ReCell,
} from 'recharts';
import { cn } from '@/lib/utils';
import { buildMarginData, buildRevenueTrend } from '@/mock/data';
import { formatCurrency, formatNumber, formatPercent, trendArrow } from '@/utils/formatters';
import type { MarginData } from '@/types';

export default function Finance() {
  const data = useMemo(buildMarginData, []);
  const revenueTrend = useMemo(() => buildRevenueTrend(14), []);
  const [kw, setKw] = useState('');
  const [sortBy, setSortBy] = useState<keyof MarginData>('revenue');
  const [sortAsc, setSortAsc] = useState(false);

  const sorted = useMemo(() => {
    let list = data;
    if (kw.trim()) {
      const k = kw.trim();
      list = list.filter(d => d.storeName.includes(k));
    }
    return [...list].sort((a, b) => {
      const av = a[sortBy] as number;
      const bv = b[sortBy] as number;
      return sortAsc ? av - bv : bv - av;
    });
  }, [data, kw, sortBy, sortAsc]);

  const kpi = useMemo(() => {
    const revenue = data.reduce((s, d) => s + d.revenue, 0);
    const cost = data.reduce((s, d) => s + d.cost, 0);
    const gp = revenue - cost;
    const abnormal = data.filter(d => d.abnormal).length;
    return { revenue, cost, grossProfit: gp, avgMargin: gp / revenue, abnormal };
  }, [data]);

  const toggleSort = (key: keyof MarginData) => {
    if (sortBy === key) setSortAsc(a => !a);
    else { setSortBy(key); setSortAsc(false); }
  };

  const costPie = useMemo(() => {
    const totalCost = data.reduce((s, d) => s + d.cost, 0);
    const material = data.reduce((s, d) => s + d.materialCost, 0);
    const labor = data.reduce((s, d) => s + d.laborCost, 0);
    const rent = data.reduce((s, d) => s + d.rentCost, 0);
    const other = data.reduce((s, d) => s + d.otherCost, 0);
    return [
      { name: '食材成本', value: material, pct: material / totalCost, color: '#FF6B35' },
      { name: '人力成本', value: labor, pct: labor / totalCost, color: '#3465BA' },
      { name: '租金成本', value: rent, pct: rent / totalCost, color: '#10B981' },
      { name: '其他费用', value: other, pct: other / totalCost, color: '#F59E0B' },
    ];
  }, [data]);

  const marginCompare = data.slice(0, 8).map(d => ({
    name: d.storeName.slice(3),
    成本: d.cost,
    毛利: d.grossProfit,
    毛利率: d.marginRate * 100,
  }));

  const anomalyList = data.filter(d => d.abnormal).map(d => ({
    ...d,
    issue: d.materialCost / d.cost > 0.48 ? '食材成本偏高' : d.marginRate < 0.48 ? '综合毛利率过低' : '运营费用异常',
    suggest: d.materialCost / d.cost > 0.48 ? '核对采购单价、优化出餐损耗' : '分析定价结构、提升高毛利菜品销售',
  }));

  const waterfall = [
    { name: '营业收入', value: 856400, type: 'revenue' },
    { name: '食材成本', value: -342560, type: 'cost' },
    { name: '人力成本', value: -205536, type: 'cost' },
    { name: '租金水电', value: -128460, type: 'cost' },
    { name: '营销费用', value: -42820, type: 'cost' },
    { name: '其他费用', value: -25692, type: 'cost' },
    { name: '净利润', value: 111332, type: 'profit' },
  ];

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Wallet, label: '今日总营收', value: formatCurrency(kpi.revenue), trend: 6.8, tone: 'text-accent-600 bg-accent-50', sub: `12店合计 · 目标 ${formatCurrency(980000)}` },
          { icon: PiggyBank, label: '总毛利额', value: formatCurrency(kpi.grossProfit), trend: 4.2, tone: 'text-success-600 bg-success-50', sub: `毛利率 ${formatPercent(kpi.avgMargin)}` },
          { icon: TrendingDown, label: '总成本', value: formatCurrency(kpi.cost), trend: -2.1, tone: 'text-brand-600 bg-brand-50', sub: `成本率 ${formatPercent(kpi.cost / kpi.revenue)}`, reverse: true },
          { icon: AlertTriangle, label: '异常预警', value: kpi.abnormal, suffix: ' 店', trend: 0, tone: 'text-danger-600 bg-danger-50', sub: '低毛利需关注' },
        ].map((it, i) => {
          const t = trendArrow(it.trend, it.reverse);
          return (
            <div key={i} className="card card-hover p-5 animate-fade-in-up stagger-1">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-ink-500 uppercase tracking-wider">{it.label}</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold">{it.value}</span>
                    {it.suffix && <span className="text-sm text-ink-400">{it.suffix}</span>}
                    {Math.abs(it.trend) > 0.1 && <span className={cn(t.cls, 'text-xs font-medium')}>{t.text}</span>}
                  </div>
                  <div className="text-xs text-ink-500 mt-2">{it.sub}</div>
                </div>
                <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center', it.tone)}>
                  <it.icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title !text-lg flex items-center gap-2"><Activity size={18} className="text-brand-500" /> 营收 & 毛利趋势</h3>
              <p className="text-xs text-ink-500 mt-0.5">近 14 天全品牌</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-ink-600"><span className="w-2.5 h-2.5 rounded-sm bg-accent-500 inline-block" />营收</span>
              <span className="flex items-center gap-1.5 text-ink-600"><span className="w-2.5 h-2.5 rounded-sm bg-success-500 inline-block" />毛利率</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={revenueTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
              <YAxis yAxisId="right" orientation="right" stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} domain={[0.5, 0.8]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #E2E8F0' }}
                formatter={(v: any, n: string) => n.includes('率') ? [`${(v as number * 100).toFixed(1)}%`, '毛利率'] : [formatCurrency(v as number), '营收']}
              />
              <Area yAxisId="left" type="monotone" dataKey="value" stroke="#FF6B35" strokeWidth={2.5} fill="rgba(255,107,53,0.15)" name="营收" />
              <Line yAxisId="right" type="monotone" dataKey={() => 0.63 + Math.random() * 0.05} stroke="#10B981" strokeWidth={2} dot={false} name="毛利率" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title !text-lg flex items-center gap-2"><PieChart size={18} className="text-accent-500" /> 成本结构</h3>
            <span className="text-[11px] text-ink-400">今日</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={costPie} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" stroke="#94A3B8" fontSize={11} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
              <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} width={70} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, fontSize: 12, border: '1px solid #E2E8F0' }}
                formatter={(v: any, n) => [n === '占比' ? formatPercent(v as number) : formatCurrency(v as number), n]}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {costPie.map((c, i) => <ReCell key={i} fill={c.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {costPie.map((c, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-ink-600">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: c.color }} />
                <span>{c.name}</span>
                <span className="ml-auto font-semibold text-ink-800">{formatPercent(c.pct)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="section-title !text-lg flex items-center gap-2"><BarChart3 size={18} className="text-warning-500" /> 门店毛利瀑布</h3>
              <p className="text-xs text-ink-500 mt-0.5">成本拆解 · 单位：元</p>
            </div>
            <div className="flex gap-2 text-xs">
              <button className="chip-info !text-[10px]">全品牌</button>
              <button className="chip-gray !text-[10px]">单店</button>
            </div>
          </div>
          <div className="flex items-end gap-2 h-56 pt-4 pb-10 px-2 relative overflow-x-auto">
            <div className="absolute inset-y-0 left-0 right-0 pointer-events-none">
              <div className="h-1/4 border-b border-dashed border-ink-100" />
              <div className="h-1/4 border-b border-dashed border-ink-100" />
              <div className="h-1/4 border-b border-dashed border-ink-100" />
            </div>
            {waterfall.map((w, i) => {
              const max = 856400;
              const h = Math.abs(w.value) / max * 100;
              return (
                <div key={i} className="flex-1 min-w-[80px] flex flex-col items-center gap-2 relative z-10">
                  <div className="flex-1 w-full flex flex-col justify-end">
                    <div
                      className={cn(
                        'w-full rounded-t-md relative overflow-hidden transition-all duration-700',
                        w.type === 'revenue' && 'bg-gradient-to-t from-accent-500 to-accent-300',
                        w.type === 'cost' && 'bg-gradient-to-t from-warning-400 to-warning-300',
                        w.type === 'profit' && 'bg-gradient-to-t from-success-500 to-success-300'
                      )}
                      style={{ height: `${h}%` }}
                    >
                      <div className="absolute inset-x-0 top-1 text-center text-[11px] font-bold text-white drop-shadow-sm">
                        {formatNumber(Math.abs(w.value))}
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-ink-600 text-center font-medium">{w.name}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card overflow-hidden border-l-4 border-l-danger-400">
          <div className="p-5">
            <h3 className="section-title !text-lg flex items-center gap-2">
              <AlertTriangle size={18} className="text-danger-500" /> 毛利异常预警
            </h3>
            <p className="text-xs text-ink-500 mt-0.5">{anomalyList.length} 家门店触发预警</p>
          </div>
          <div className="max-h-[440px] overflow-y-auto">
            {anomalyList.map((d, i) => (
              <div key={d.storeId} className="px-5 py-4 border-t border-ink-100 dark:border-ink-800 hover:bg-danger-50/30 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-danger-100 text-danger-600 text-xs font-bold flex items-center justify-center shrink-0">
                      !{i + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-ink-800 truncate">{d.storeName}</div>
                      <div className="text-[11px] text-danger-600 mt-0.5 flex items-center gap-1"><Target size={10} /> {d.issue}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-ink-400">毛利率</div>
                    <div className="font-bold text-danger-600">{formatPercent(d.marginRate, 1)}</div>
                  </div>
                </div>
                <div className="mt-2 rounded-lg p-2 bg-ink-50/60 text-[11px] text-ink-600 flex items-start gap-1.5">
                  <span className="text-brand-500 shrink-0">💡</span>
                  <span>建议：{d.suggest}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-ink-100 dark:border-ink-800">
            <button className="w-full btn-secondary !py-2 !text-xs flex items-center justify-center gap-1.5">
              <ChevronRight size={14} /> 查看全部 {data.filter(d => d.abnormal).length} 项预警
            </button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-5 flex flex-wrap gap-3 items-center justify-between border-b border-ink-100 dark:border-ink-800">
          <div>
            <h3 className="section-title !text-lg flex items-center gap-2"><Receipt size={18} className="text-brand-500" /> 门店毛利明细</h3>
            <p className="text-xs text-ink-500 mt-0.5">共 {sorted.length} 家门店 · 点击表头排序</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={kw} onChange={e => setKw(e.target.value)} placeholder="搜索门店" className="input !py-2 !w-40 pl-8" />
            </div>
            <button className="btn-secondary !py-2 !text-xs gap-1"><Filter size={13} /> 筛选</button>
            <button className="btn-secondary !py-2 !text-xs gap-1"><Download size={13} /> 导出</button>
          </div>
        </div>
        <div className="overflow-x-auto max-h-[560px]">
          <table className="w-full text-sm">
            <thead className="bg-ink-50/80 sticky top-0 z-10">
              <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                {[
                  { k: 'storeName', l: '门店', w: 'text-left' },
                  { k: 'revenue', l: '营收', w: 'text-right' },
                  { k: 'materialCost', l: '食材', w: 'text-right' },
                  { k: 'laborCost', l: '人力', w: 'text-right' },
                  { k: 'rentCost', l: '租金', w: 'text-right' },
                  { k: 'cost', l: '总成本', w: 'text-right' },
                  { k: 'grossProfit', l: '毛利额', w: 'text-right' },
                  { k: 'marginRate', l: '毛利率', w: 'text-right' },
                  { k: 'trend', l: '同比', w: 'text-center' },
                ].map(h => (
                  <th
                    key={h.k}
                    className={cn('px-5 py-3 font-medium cursor-pointer select-none hover:text-ink-800', h.w)}
                    onClick={() => toggleSort(h.k as keyof MarginData)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {h.l}
                      {sortBy === h.k && <ArrowUpDown size={11} className={sortAsc ? 'rotate-180' : ''} />}
                    </span>
                  </th>
                ))}
                <th className="text-center px-5 py-3 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(d => {
                const t = trendArrow(d.trend);
                return (
                  <tr key={d.storeId} className={cn(
                    'border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/50 transition-colors',
                    d.abnormal && 'bg-danger-50/30 hover:bg-danger-50/50'
                  )}>
                    <td className="px-5 py-3.5 font-semibold text-ink-800 dark:text-ink-100">
                      <div className="flex items-center gap-2">
                        <DollarSign size={14} className="text-brand-400" />
                        {d.storeName}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-ink-800 dark:text-ink-100">{formatCurrency(d.revenue)}</td>
                    <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">
                      {formatCurrency(d.materialCost)}
                      <span className="text-[10px] text-ink-400 ml-1">({formatPercent(d.materialCost / d.cost)})</span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">{formatCurrency(d.laborCost)}</td>
                    <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">{formatCurrency(d.rentCost)}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-ink-700 dark:text-ink-200">{formatCurrency(d.cost)}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-success-600">{formatCurrency(d.grossProfit)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={cn(
                        'font-bold',
                        d.marginRate >= 0.60 ? 'text-success-600' :
                        d.marginRate >= 0.52 ? 'text-brand-600' :
                        d.marginRate >= 0.48 ? 'text-warning-600' :
                        'text-danger-600'
                      )}>
                        {formatPercent(d.marginRate, 1)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={cn(t.cls, 'font-semibold text-xs')}>{t.text}</span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {d.abnormal
                        ? <span className="chip-danger flex items-center gap-1 mx-auto w-fit"><AlertTriangle size={11} /> 异常</span>
                        : <span className="chip-success flex items-center gap-1 mx-auto w-fit"><span className="w-1.5 h-1.5 rounded-full bg-success-500" /> 健康</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="sticky bottom-0 bg-ink-50 dark:bg-ink-900 border-t-2 border-brand-200/60 font-bold">
              <tr>
                <td className="px-5 py-3 text-ink-700 dark:text-ink-200">合计 / 平均</td>
                <td className="px-5 py-3 text-right">{formatCurrency(kpi.revenue)}</td>
                <td className="px-5 py-3 text-right">{formatCurrency(costPie[0].value)}</td>
                <td className="px-5 py-3 text-right">{formatCurrency(costPie[1].value)}</td>
                <td className="px-5 py-3 text-right">{formatCurrency(costPie[2].value)}</td>
                <td className="px-5 py-3 text-right">{formatCurrency(kpi.cost)}</td>
                <td className="px-5 py-3 text-right text-success-600">{formatCurrency(kpi.grossProfit)}</td>
                <td className="px-5 py-3 text-right text-brand-600">{formatPercent(kpi.avgMargin, 1)}</td>
                <td colSpan={2} className="px-5 py-3 text-center text-ink-400 text-xs"><Users size={12} className="inline mr-1" /> 12家门店</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
