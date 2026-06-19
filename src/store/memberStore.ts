import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Member, Coupon } from '@/types';
import { MEMBERS } from '@/mock/data';

interface CouponRecord {
  id: string;
  type: 'issue' | 'redeem';
  memberName: string;
  couponName: string;
  couponType: 'amount' | 'discount';
  couponValue: number;
  threshold: number;
  triggerType: string;
  orderNo?: string;
  createdAt: number;
}

interface MemberState {
  members: Member[];
  couponRecords: CouponRecord[];
  getMember: (id: string) => Member | undefined;
  sendCoupon: (memberId: string, coupon: Omit<Coupon, 'id' | 'isUsed'>, triggerType: string) => boolean;
  batchTrigger: () => { count: number; records: CouponRecord[] };
  useCoupon: (memberId: string, couponId: string, orderNo: string) => Coupon | null;
  getAvailableCoupons: (memberId: string, totalAmount: number) => Coupon[];
}

let couponCounter = 9000;

function genCouponId() {
  couponCounter += 1;
  return `c_${couponCounter}`;
}

export const useMemberStore = create<MemberState>()(
  persist(
    (set, get) => ({
      members: [...MEMBERS],
      couponRecords: [],

      getMember: (id) => get().members.find(m => m.id === id),

      sendCoupon: (memberId, coupon, triggerType) => {
        const { members, couponRecords } = get();
        const member = members.find(m => m.id === memberId);
        if (!member) return false;
        const newCoupon: Coupon = {
          id: genCouponId(),
          ...coupon,
          isUsed: false,
        };
        const updatedMembers = members.map(m =>
          m.id === memberId
            ? { ...m, coupons: [newCoupon, ...m.coupons] }
            : m
        );
        const record: CouponRecord = {
          id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: 'issue',
          memberName: member.name,
          couponName: coupon.name,
          couponType: coupon.type,
          couponValue: coupon.value,
          threshold: coupon.threshold,
          triggerType,
          createdAt: Date.now(),
        };
        set({
          members: updatedMembers,
          couponRecords: [record, ...couponRecords],
        });
        return true;
      },

      batchTrigger: () => {
        const { members } = get();
        const records: CouponRecord[] = [];
        const updatedMembers = members.map(m => {
          const daysSince = Math.floor((Date.now() - m.lastOrderAt) / (24 * 3600 * 1000));
          let coupon: Omit<Coupon, 'id' | 'isUsed'> | null = null;
          let trigger = '';
          if (daysSince >= 14 && m.orderCount >= 5) {
            coupon = { name: '唤醒专属8折券', value: 0.8, threshold: 100, type: 'discount', expireAt: Date.now() + 14 * 24 * 3600 * 1000 };
            trigger = '休眠唤醒';
          } else if (daysSince >= 7 && m.orderCount >= 3) {
            coupon = { name: '复购满150减30', value: 30, threshold: 150, type: 'amount', expireAt: Date.now() + 10 * 24 * 3600 * 1000 };
            trigger = '复购触发';
          } else if (m.totalSpent >= 2000 && m.level === 'gold') {
            coupon = { name: '金卡回馈券', value: 30, threshold: 0, type: 'amount', expireAt: Date.now() + 30 * 24 * 3600 * 1000 };
            trigger = '消费达标';
          }
          if (coupon) {
            const c: Coupon = { id: genCouponId(), ...coupon, isUsed: false };
            records.push({
              id: `r_${Date.now()}_${m.id}`,
              type: 'issue',
              memberName: m.name,
              couponName: coupon.name,
              couponType: coupon.type,
              couponValue: coupon.value,
              threshold: coupon.threshold,
              triggerType: trigger,
              createdAt: Date.now(),
            });
            return { ...m, coupons: [c, ...m.coupons] };
          }
          return m;
        });
        set({
          members: updatedMembers,
          couponRecords: [...records, ...get().couponRecords],
        });
        return { count: records.length, records };
      },

      useCoupon: (memberId, couponId, orderNo) => {
        const { members, couponRecords } = get();
        const member = members.find(m => m.id === memberId);
        const coupon = member?.coupons.find(c => c.id === couponId);
        if (!member || !coupon || coupon.isUsed) return null;
        const updatedMembers = members.map(m =>
          m.id === memberId
            ? { ...m, coupons: m.coupons.map(c => c.id === couponId ? { ...c, isUsed: true } : c) }
            : m
        );
        const record: CouponRecord = {
          id: `rd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type: 'redeem',
          memberName: member.name,
          couponName: coupon.name,
          couponType: coupon.type,
          couponValue: coupon.value,
          threshold: coupon.threshold,
          triggerType: orderNo || '线下核销',
          orderNo,
          createdAt: Date.now(),
        };
        set({
          members: updatedMembers,
          couponRecords: [record, ...couponRecords],
        });
        return coupon;
      },

      getAvailableCoupons: (memberId, totalAmount) => {
        const member = get().members.find(m => m.id === memberId);
        if (!member) return [];
        return member.coupons.filter(c => !c.isUsed && c.expireAt > Date.now() && totalAmount >= c.threshold);
      },
    }),
    { name: 'rh-member-store' }
  )
);
