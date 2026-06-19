import dayjs from 'dayjs';
import { cn } from '@/lib/utils';
import type { Role, OrderStatus, MemberLevel, PurchaseStatus, BatchStatus, TraceStage } from '@/types';

export const roleLabelMap: Record<Role, { label: string; chip: string; desc: string }> = {
  waiter:   { label: '服务员',   chip: 'chip-info',    desc: '点餐/划菜/桌台' },
  chef:     { label: '厨师长',   chip: 'chip-accent',  desc: 'KDS/生产/出餐' },
  manager:  { label: '店长',     chip: 'chip-success', desc: '门店全流程管理' },
  director: { label: '运营总监', chip: 'chip-warning', desc: '全品牌经营决策' },
};

export const orderStatusMap: Record<OrderStatus, { label: string; chip: string; dot: string }> = {
  pending:   { label: '待制作', chip: 'chip-info',    dot: 'bg-brand-500' },
  cooking:   { label: '制作中', chip: 'chip-warning', dot: 'bg-warning-500' },
  ready:     { label: '待出餐', chip: 'chip-accent',  dot: 'bg-accent-500' },
  served:    { label: '已出餐', chip: 'chip-success', dot: 'bg-success-500' },
  completed: { label: '已完成', chip: 'chip-gray',    dot: 'bg-ink-400' },
  timeout:   { label: '已超时', chip: 'chip-danger',  dot: 'bg-danger-500' },
};

export const memberLevelMap: Record<MemberLevel, { label: string; chip: string; nextSpend: number }> = {
  bronze:   { label: '铜卡', chip: 'chip-gray',    nextSpend: 1500 },
  silver:   { label: '银卡', chip: 'chip-info',    nextSpend: 5000 },
  gold:     { label: '金卡', chip: 'chip-warning', nextSpend: 20000 },
  platinum: { label: '钻石卡', chip: 'chip-accent', nextSpend: 9999999 },
};

export const purchaseStatusMap: Record<PurchaseStatus, { label: string; chip: string; step: number }> = {
  draft:     { label: '待审核', chip: 'chip-gray',    step: 0 },
  submitted: { label: '已提交', chip: 'chip-info',    step: 1 },
  producing: { label: '生产中', chip: 'chip-warning', step: 2 },
  shipping:  { label: '运输中', chip: 'chip-accent',  step: 3 },
  received:  { label: '已收货', chip: 'chip-success', step: 4 },
};

export const batchStatusMap: Record<BatchStatus, { label: string; chip: string }> = {
  normal: { label: '正常', chip: 'chip-success' },
  locked: { label: '已锁定', chip: 'chip-danger' },
  recalling: { label: '召回中', chip: 'chip-warning' },
  recalled: { label: '已召回', chip: 'chip-accent' },
};

export const traceStageMap: Record<TraceStage, { label: string; icon: string; color: string }> = {
  supplier:  { label: '供应商', icon: '🏭', color: 'text-brand-500' },
  kitchen:   { label: '中央厨房', icon: '🍳', color: 'text-accent-500' },
  logistics: { label: '冷链物流', icon: '🚛', color: 'text-warning-500' },
  store:     { label: '门店收货', icon: '🏪', color: 'text-success-500' },
  recall:    { label: '批次召回', icon: '🚨', color: 'text-danger-500' },
  disposal:  { label: '门店处置', icon: '📋', color: 'text-accent-600' },
};

export function formatCurrency(n: number): string {
  if (n >= 100000000) return (n / 100000000).toFixed(2) + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return '¥' + n.toLocaleString('zh-CN');
}

export function formatNumber(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
  return n.toLocaleString('zh-CN');
}

export function formatPercent(n: number, digits = 1): string {
  return (n * 100).toFixed(digits) + '%';
}

export function formatDateTime(ts: number): string {
  return dayjs(ts).format('MM-DD HH:mm');
}

export function formatCountdown(targetTs: number): { text: string; state: 'normal' | 'warn' | 'danger'; seconds: number } {
  const diff = targetTs - Date.now();
  const seconds = Math.max(0, Math.floor(diff / 1000));
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const text = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const state: 'normal' | 'warn' | 'danger' = diff > 5 * 60 * 1000 ? 'normal' : diff > 0 ? 'warn' : 'danger';
  return { text, state, seconds };
}

export function formatAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * MIN) return Math.floor(diff / MIN) + '分钟前';
  if (diff < 24 * HOUR) return Math.floor(diff / HOUR) + '小时前';
  return dayjs(ts).format('MM-DD');
}

const MIN = 60 * 1000;
const HOUR = 60 * MIN;

export function trendArrow(value: number, reverse = false): { text: string; cls: string } {
  const good = reverse ? value < 0 : value > 0;
  const abs = Math.abs(value);
  if (Math.abs(value) < 0.5) return { text: '0.0%', cls: 'text-ink-400' };
  return {
    text: `${value > 0 ? '↑' : '↓'}${abs.toFixed(1)}%`,
    cls: cn(good ? 'text-success-500' : 'text-danger-500'),
  };
}

export function maskPhone(p: string): string {
  return p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

export function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const PERMISSION_MAP: Record<Role, string[]> = {
  waiter:   ['/login', '/ordering', '/kds', '/orders'],
  chef:     ['/login', '/kds', '/orders'],
  manager:  ['/login', '/dashboard', '/ordering', '/orders', '/kds', '/members', '/supply', '/trace', '/finance'],
  director: ['/login', '/dashboard', '/ordering', '/orders', '/kds', '/members', '/supply', '/trace', '/finance', '/settings'],
};

export function hasPermission(role: Role, path: string): boolean {
  return PERMISSION_MAP[role]?.includes(path) ?? false;
}
