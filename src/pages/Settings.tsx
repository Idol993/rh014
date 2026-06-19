import { useState } from 'react';
import {
  Shield, Users, Store as StoreIcon, Settings, Lock, UserCheck, CheckCircle2, ChevronRight, Search, Building2, MapPin, UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { STORES } from '@/mock/data';
import type { Role } from '@/types';
import { roleLabelMap } from '@/utils/formatters';
import { pushToast } from '@/components/Topbar';

const ROLE_PERMS: Record<Role, Record<string, boolean>> = {
  waiter: {
    '查看菜单': true, '扫码点餐': true, '加菜/退菜': true, '查看桌台': true, '处理客诉': true,
    '后厨KDS': false, '查看经营数据': false, '会员管理': false, '采购审核': false,
  },
  chef: {
    '后厨KDS操作': true, '出餐排序': true, '出品抽检': true, '库存上报': true, '查看桌台': true,
    '点餐操作': false, '经营数据': false, '会员营销': false, '供应链': false,
  },
  manager: {
    '全店数据总览': true, '员工排班': true, '库存盘点': true, '采购审核': true, '预警处理': true,
    '会员管理': true, '供应链操作': true, '食品安全': true, '财务查看': true,
    '集团数据': false, '权限配置': false,
  },
  director: {
    '多店对比分析': true, '经营战略决策': true, '会员体系': true, '供应链调度': true, '财务全览': true,
    '食品安全监管': true, '角色权限配置': true, '门店管理': true, '系统设置': true,
  },
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'role' | 'store' | 'account'>('role');
  const [kw, setKw] = useState('');
  const roles: Role[] = ['waiter', 'chef', 'manager', 'director'];
  const [selectedRole, setSelectedRole] = useState<Role>('director');

  const filteredStores = STORES.filter(s => !kw.trim() || s.name.includes(kw) || s.city.includes(kw));

  const saveRole = () => {
    pushToast({ type: 'success', title: '✅ 权限已保存', desc: `${roleLabelMap[selectedRole].label}角色权限配置已更新` });
  };

  return (
    <div className="space-y-5 animate-fade-in-up">
      <div className="flex flex-wrap gap-2 border-b border-ink-200 dark:border-ink-800">
        {[
          { k: 'role', label: '角色权限', icon: Shield },
          { k: 'store', label: '门店管理', icon: StoreIcon },
          { k: 'account', label: '账号管理', icon: Users },
        ].map(t => (
          <button
            key={t.k}
            onClick={() => setActiveTab(t.k as any)}
            className={cn(
              'px-5 py-3 -mb-px border-b-2 text-sm font-medium flex items-center gap-2 transition-all',
              activeTab === t.k
                ? 'text-accent-600 border-accent-500'
                : 'text-ink-500 border-transparent hover:text-ink-800 dark:hover:text-white'
            )}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'role' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <div className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <UserCheck size={13} /> 角色列表
            </div>
            <div className="space-y-1.5">
              {roles.map(r => {
                const meta = roleLabelMap[r];
                return (
                  <button
                    key={r}
                    onClick={() => setSelectedRole(r)}
                    className={cn(
                      'w-full text-left rounded-xl p-3 border transition-all',
                      selectedRole === r
                        ? 'bg-accent-50 border-accent-200 shadow-glow'
                        : 'border-ink-100 hover:bg-ink-50 dark:border-ink-800 dark:hover:bg-ink-800'
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn('font-semibold', selectedRole === r ? 'text-accent-600' : 'text-ink-800 dark:text-ink-100')}>
                        {meta.label}
                      </span>
                      {selectedRole === r && <CheckCircle2 size={14} className="text-accent-500" />}
                    </div>
                    <div className="text-[11px] text-ink-500">{meta.desc}</div>
                    <div className={cn('mt-2 inline-flex', meta.chip)}>
                      {Object.values(ROLE_PERMS[r]).filter(Boolean).length} 项权限
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card p-5 lg:col-span-3">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="section-title !text-lg flex items-center gap-2">
                  <Lock size={18} className="text-brand-500" />
                  「{roleLabelMap[selectedRole].label}」权限配置
                </h3>
                <p className="text-xs text-ink-500 mt-0.5">勾选后将立即生效于所有该角色账号</p>
              </div>
              <button onClick={saveRole} className="btn-primary gap-1.5">
                <Settings size={14} /> 保存配置
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(ROLE_PERMS[selectedRole]).map(([name, enabled], i) => (
                <label key={i} className="rounded-xl p-4 border border-ink-100 dark:border-ink-800 hover:bg-ink-50/60 dark:hover:bg-ink-800/40 transition-colors cursor-pointer group">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-ink-800 dark:text-ink-100 text-sm">{name}</div>
                      <div className="text-[11px] text-ink-400 mt-0.5 group-hover:text-ink-500">
                        {enabled ? '已授权' : '未授权'}访问
                      </div>
                    </div>
                    <div className={cn(
                      'relative w-11 h-6 rounded-full transition-colors shrink-0',
                      enabled ? 'bg-accent-500' : 'bg-ink-200 dark:bg-ink-700'
                    )}>
                      <span className={cn(
                        'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all',
                        enabled ? 'left-[22px]' : 'left-0.5'
                      )} />
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'store' && (
        <div className="card overflow-hidden">
          <div className="p-5 flex flex-wrap gap-3 items-center justify-between border-b border-ink-100 dark:border-ink-800">
            <div>
              <h3 className="section-title !text-lg flex items-center gap-2"><Building2 size={18} className="text-brand-500" /> 门店管理</h3>
              <p className="text-xs text-ink-500 mt-0.5">共 {STORES.length} 家直营门店</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input value={kw} onChange={e => setKw(e.target.value)} placeholder="搜索门店/城市" className="input !py-2 !w-52 pl-8" />
              </div>
              <button className="btn-primary gap-1.5"><StoreIcon size={14} /> 新增门店</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50/80 sticky top-0 z-10">
                <tr className="text-[11px] uppercase tracking-wider text-ink-500">
                  <th className="text-left px-5 py-3 font-medium">门店</th>
                  <th className="text-left px-5 py-3 font-medium">城市</th>
                  <th className="text-right px-5 py-3 font-medium">面积</th>
                  <th className="text-right px-5 py-3 font-medium">员工</th>
                  <th className="text-right px-5 py-3 font-medium">日目标</th>
                  <th className="text-right px-5 py-3 font-medium">今日营收</th>
                  <th className="text-right px-5 py-3 font-medium">完成率</th>
                  <th className="text-center px-5 py-3 font-medium">状态</th>
                  <th className="text-right px-5 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredStores.map(s => {
                  const pct = (s.todayRevenue / s.dailyTarget) * 100;
                  return (
                    <tr key={s.id} className="border-t border-ink-100 dark:border-ink-800 hover:bg-ink-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold shadow-md">
                            {s.city.slice(0, 1)}
                          </div>
                          <div className="font-semibold text-ink-800 dark:text-ink-100">{s.name}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 text-ink-600 dark:text-ink-300"><MapPin size={12} />{s.city}</span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">{s.area} ㎡</td>
                      <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">{s.staffCount} 人</td>
                      <td className="px-5 py-3.5 text-right text-ink-600 dark:text-ink-300">¥{s.dailyTarget.toLocaleString()}</td>
                      <td className="px-5 py-3.5 text-right font-bold text-ink-800 dark:text-ink-100">¥{s.todayRevenue.toLocaleString()}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <div className="w-20 h-2 bg-ink-100 rounded-full overflow-hidden">
                            <div className={cn(
                              'h-full rounded-full',
                              pct >= 90 ? 'bg-success-500' : pct >= 70 ? 'bg-accent-500' : pct >= 50 ? 'bg-warning-500' : 'bg-danger-500'
                            )} style={{ width: `${Math.min(100, pct)}%` }} />
                          </div>
                          <span className={cn(
                            'text-xs font-semibold w-10 text-right',
                            pct >= 90 ? 'text-success-600' : pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'
                          )}>{pct.toFixed(0)}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="chip-success inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse-soft" /> 营业中
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button className="btn-ghost !text-xs !p-1.5 inline-flex">
                          详情 <ChevronRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'account' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card p-5 lg:col-span-2 overflow-hidden">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="section-title !text-lg flex items-center gap-2"><Users size={18} className="text-accent-500" /> 员工账号</h3>
                <p className="text-xs text-ink-500 mt-0.5">全品牌 128 位在职员工</p>
              </div>
              <button className="btn-primary gap-1.5"><UserPlus size={14} /> 新增账号</button>
            </div>
            <div className="space-y-2.5">
              {STORES.slice(0, 8).map((s, i) => {
                const role = (['waiter', 'chef', 'manager', 'director'] as const)[i % 4];
                const meta = roleLabelMap[role];
                return (
                  <div key={s.id} className="rounded-xl p-4 border border-ink-100 dark:border-ink-800 hover:bg-ink-50/60 transition-colors flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={cn(
                        'w-11 h-11 rounded-xl flex items-center justify-center text-lg shrink-0',
                        i % 4 === 0 ? 'bg-brand-50 text-brand-600' :
                        i % 4 === 1 ? 'bg-accent-50 text-accent-600' :
                        i % 4 === 2 ? 'bg-success-50 text-success-600' : 'bg-warning-50 text-warning-600'
                      )}>
                        {['👩‍🍳', '👨‍🍳', '👩‍💼', '🧑‍💼'][i % 4]}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-ink-800 dark:text-ink-100">
                          {['林雅琴', '张德福', '王思远', '刘振华', '陈美玲', '李明浩', '赵晓燕', '周建国'][i]}
                        </div>
                        <div className="text-[11px] text-ink-500 mt-0.5">账号: staff{i + 1001} · {s.name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn(meta.chip)}>{meta.label}</span>
                      <span className="chip-success text-[10px]">在职</span>
                      <button className="btn-ghost !text-xs !p-1.5">操作</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="space-y-4">
            <div className="card p-5 border-l-4 border-l-brand-500">
              <h3 className="font-semibold text-ink-800 dark:text-ink-100 mb-3 flex items-center gap-2"><Shield size={16} className="text-brand-500" /> 安全设置</h3>
              <div className="space-y-3 text-sm">
                {[
                  { k: '双因素认证', v: '已开启', t: true },
                  { k: '密码策略', v: '强 · 90天更换', t: true },
                  { k: '登录IP白名单', v: '未开启', t: false },
                  { k: '会话超时', v: '30 分钟', t: true },
                  { k: '操作日志审计', v: '已开启 · 保存180天', t: true },
                ].map((it, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-ink-50/60">
                    <span className="text-ink-600 dark:text-ink-300">{it.k}</span>
                    <span className={cn('text-xs font-semibold', it.t ? 'text-success-600' : 'text-warning-600')}>{it.v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-5 border-l-4 border-l-success-500">
              <h3 className="font-semibold text-ink-800 dark:text-ink-100 mb-3">系统信息</h3>
              <div className="space-y-2 text-xs text-ink-500">
                <div className="flex justify-between"><span>版本</span><b className="text-ink-700">SaaS v3.2.0 build 20260619</b></div>
                <div className="flex justify-between"><span>许可证</span><b className="text-ink-700">企业旗舰版 · 12店</b></div>
                <div className="flex justify-between"><span>有效期至</span><b className="text-success-600">2028-06-19</b></div>
                <div className="flex justify-between"><span>今日API调用</span><b className="text-ink-700">186,482 次</b></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
