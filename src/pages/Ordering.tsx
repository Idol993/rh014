import { useMemo, useState } from 'react';
import {
  Search, Plus, Minus, ShoppingCart, X, Clock, Sparkles, MapPin, User, Tag, Check, ChevronRight, Flame, Star, AlertTriangle, Gift,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDishStore } from '@/store/dishStore';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useOrderStore } from '@/store/orderStore';
import { useMemberStore } from '@/store/memberStore';
import type { Dish, DishCategory, OrderItem, Coupon } from '@/types';
import { memberLevelMap, maskPhone } from '@/utils/formatters';
import { pushToast } from '@/components/Topbar';

const CATEGORIES: (DishCategory | '推荐')[] = ['推荐', '招牌', '热菜', '主食', '汤品', '饮品', '小吃'];

function DishCard({ dish, onAdd }: { dish: Dish; onAdd: (d: Dish) => void }) {
  const cartItems = useCartStore(s => s.items);
  const cartQty = cartItems.find(it => it.dishId === dish.id)?.quantity ?? 0;
  const updateQty = useCartStore(s => s.updateQty);
  const canAddToCart = useDishStore(s => s.canAddToCart);
  const soldOut = dish.stock === 0;
  const lowStock = dish.stock > 0 && dish.stock <= 5;
  const remaining = Math.max(0, dish.stock - cartQty);

  const handleAdd = () => {
    const check = canAddToCart(dish.id, 1, cartQty);
    if (!check.ok) {
      pushToast({ type: 'warn', title: '库存不足', desc: `${dish.name} 仅剩 ${dish.stock} 份` });
      return;
    }
    onAdd(dish);
  };

  const handleMinus = () => {
    if (cartQty - 1 <= 0) {
      updateQty(dish.id, 0);
    } else {
      updateQty(dish.id, cartQty - 1);
    }
  };

  const handlePlus = () => {
    const check = canAddToCart(dish.id, 1, cartQty);
    if (!check.ok) {
      pushToast({ type: 'warn', title: '库存不足', desc: `${dish.name} 仅剩 ${dish.stock} 份` });
      return;
    }
    onAdd(dish);
  };

  return (
    <div className={cn(
      'group relative flex gap-3 rounded-2xl p-3 transition-all duration-300',
      'bg-white border border-ink-100 hover:shadow-card-hover hover:-translate-y-0.5',
      soldOut && 'opacity-60 pointer-events-none select-none'
    )}>
      <div className={cn(
        'w-24 h-24 shrink-0 rounded-xl flex items-center justify-center text-5xl relative overflow-hidden',
        'bg-gradient-to-br from-ink-50 to-ink-100',
        soldOut && 'grayscale'
      )}>
        <span className={cn('drop-shadow-sm transition-transform group-hover:scale-110 duration-300')}>{dish.image}</span>
        {dish.isHot && (
          <div className="absolute top-1 left-1 chip-danger !py-0 !px-1.5 text-[10px] flex items-center gap-0.5">
            <Flame size={10} /> 热销
          </div>
        )}
        {soldOut && (
          <div className="absolute inset-0 bg-ink-900/55 backdrop-blur-[1px] flex items-center justify-center">
            <span className="text-white text-xs font-bold tracking-wider rotate-[-12deg] border-2 border-white rounded px-2 py-0.5">
              已估清
            </span>
          </div>
        )}
        {lowStock && !soldOut && (
          <div className="absolute bottom-1 right-1 chip-warning !py-0 !px-1.5 text-[10px]">
            仅剩{dish.stock}份
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-ink-900 truncate text-sm flex items-center gap-1.5">
              {dish.name}
              {dish.category === '招牌' && <Star size={12} className="text-accent-500 fill-accent-500 shrink-0" />}
            </h3>
            <p className="text-xs text-ink-500 mt-1 line-clamp-2 leading-snug">{dish.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-1 text-[11px] text-ink-400">
          <Clock size={11} /> <span>约{dish.cookTime}分钟</span>
          <span className="text-ink-200">·</span>
          <span>月售 {dish.salesVolume}</span>
        </div>

        <div className="mt-auto pt-2 flex items-end justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-accent-500">¥</span>
            <span className="text-xl font-bold text-accent-600 font-display leading-none">{dish.price}</span>
            {remaining > 0 && remaining <= 5 && (
              <span className="ml-2 text-[10px] text-warning-600 font-medium">还可加{remaining}份</span>
            )}
          </div>
          {cartQty > 0 ? (
            <div className="flex items-center gap-2 bg-accent-50 rounded-full px-1.5 py-1">
              <button
                onClick={handleMinus}
                className="w-6 h-6 rounded-full bg-white border border-accent-200 flex items-center justify-center text-accent-500 hover:bg-accent-500 hover:text-white transition-colors"
              >
                <Minus size={13} />
              </button>
              <span className="text-sm font-bold text-accent-600 w-5 text-center">{cartQty}</span>
              <button
                onClick={handlePlus}
                disabled={remaining === 0}
                className={cn(
                  'w-6 h-6 rounded-full text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm',
                  remaining === 0 ? 'bg-ink-300 cursor-not-allowed hover:scale-100' : 'bg-accent-gradient'
                )}
              >
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              disabled={soldOut}
              className={cn(
                'w-8 h-8 rounded-full text-white flex items-center justify-center transition-all shadow-glow',
                soldOut ? 'bg-ink-300 cursor-not-allowed' : 'bg-accent-gradient hover:scale-110 active:scale-95'
              )}
              aria-label="添加到购物车"
            >
              <Plus size={16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Ordering() {
  const { user } = useAuthStore();
  const cart = useCartStore();
  const addOrder = useOrderStore(s => s.addOrder);
  const dishes = useDishStore(s => s.dishes);
  const decrementStock = useDishStore(s => s.decrementStock);
  const getDish = useDishStore(s => s.getDish);
  const [activeCat, setActiveCat] = useState<DishCategory | '推荐'>('推荐');
  const [kw, setKw] = useState('');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [selectedCouponId, setSelectedCouponId] = useState<string | null>(null);
  const members = useMemberStore(s => s.members);
  const getAvailableCoupons = useMemberStore(s => s.getAvailableCoupons);
  const useCoupon = useMemberStore(s => s.useCoupon);

  const selectedMember = useMemo(
    () => selectedMemberId ? members.find(m => m.id === selectedMemberId) ?? null : null,
    [selectedMemberId, members]
  );
  const cartTotal = cart.totalAmount();
  const availableCoupons = useMemo(
    () => selectedMemberId ? getAvailableCoupons(selectedMemberId, cartTotal) : [],
    [selectedMemberId, cartTotal, getAvailableCoupons]
  );
  const selectedCoupon = useMemo(
    () => availableCoupons.find(c => c.id === selectedCouponId) ?? null,
    [availableCoupons, selectedCouponId]
  );
  const discountAmount = useMemo(() => {
    if (!selectedCoupon) return 0;
    return selectedCoupon.type === 'amount'
      ? selectedCoupon.value
      : Math.round(cartTotal * (1 - selectedCoupon.value));
  }, [selectedCoupon, cartTotal]);
  const finalAmount = Math.max(0, cartTotal - discountAmount);

  const availableDishes = useMemo(() => dishes.filter(d => d.stock > 0), [dishes]);

  const filtered = useMemo(() => {
    let list = activeCat === '推荐'
      ? availableDishes.filter(d => d.isHot || d.salesVolume > 200)
      : availableDishes.filter(d => d.category === activeCat);
    if (kw.trim()) {
      const k = kw.trim().toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(k) || d.description.toLowerCase().includes(k));
    }
    return [...list].sort((a, b) => b.salesVolume - a.salesVolume);
  }, [activeCat, kw, availableDishes]);

  const recommends = useMemo(() => {
    if (!selectedDish?.recommendPairs?.length) return [];
    return selectedDish.recommendPairs
      .map(id => dishes.find(d => d.id === id))
      .filter(d => d && d.stock > 0) as Dish[];
  }, [selectedDish, dishes]);

  const handleAdd = (d: Dish) => {
    cart.addDish(d, 1);
    pushToast({ type: 'success', title: '已加入购物车', desc: `${d.name} × 1` });
  };

  const placeOrder = () => {
    if (cart.items.length === 0) return;
    const overStock = cart.items
      .map(it => ({ it, dish: getDish(it.dishId) }))
      .filter(({ dish }) => dish && dish.stock < cart.items.find(c => c.dishId === dish.id)!.quantity);
    if (overStock.length > 0) {
      const names = overStock.map(({ it, dish }) => `${dish!.name}(需${it.quantity}/余${dish!.stock})`).join('、');
      pushToast({ type: 'warn', title: '库存不足，请调整', desc: names });
      return;
    }
    for (const it of cart.items) {
      decrementStock(it.dishId, it.quantity);
    }
    const storeId = user?.storeId ?? 's01';
    const items: OrderItem[] = cart.items.map(it => ({
      dishId: it.dishId,
      dishName: it.dishName,
      quantity: it.quantity,
      price: it.price,
      cookTime: it.cookTime,
    }));

    const order = addOrder(storeId, {
      tableNo: cart.tableNo,
      items,
      totalAmount: cart.totalAmount(),
    });

    let usedCouponId: string | undefined;
    let usedCouponName: string | undefined;
    let discount = 0;
    let final = cart.totalAmount();
    if (selectedMemberId && selectedCoupon) {
      const redeemed = useCoupon(selectedMemberId, selectedCoupon.id, order.orderNo);
      if (redeemed) {
        usedCouponId = selectedCoupon.id;
        usedCouponName = selectedCoupon.name;
        discount = discountAmount;
        final = finalAmount;
      }
    }

    useOrderStore.setState(s => ({
      ordersMap: {
        ...s.ordersMap,
        [storeId]: s.ordersMap[storeId].map(o =>
          o.id === order.id
            ? {
                ...o,
                memberId: selectedMemberId ?? undefined,
                memberName: selectedMember?.name,
                memberLevel: selectedMember?.level,
                usedCouponId,
                usedCouponName,
                discountAmount: discount,
                finalAmount: final,
              }
            : o
        ),
      },
    }));

    pushToast({
      type: 'success',
      title: '🎉 下单成功',
      desc: `订单 ${order.orderNo} · ${cart.items.length}道菜品 · ${discount > 0 ? `已用${usedCouponName}优惠¥${discount} · ` : ''}实付¥${final}`,
    });
    cart.clear();
    setSelectedCouponId(null);
    setShowCart(false);
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-accent-50/60 via-white to-white">
      <div className="max-w-5xl mx-auto">
        <div className="relative p-5 pb-4 rounded-b-3xl overflow-hidden bg-gradient-to-br from-accent-500 via-accent-400 to-brand-500 text-white">
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(500px 220px at 100% 0%, rgba(255,255,255,0.25), transparent 60%)' }} />
          <div className="relative flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={14} />
              <span className="font-medium">{user?.storeName ?? '锦园·国贸中心店'}</span>
              <span className="w-px h-3 bg-white/30 mx-1" />
              <span className="text-white/80">桌号 {cart.tableNo}</span>
            </div>
            <div className="flex items-center gap-2 text-sm bg-white/15 backdrop-blur px-3 py-1 rounded-full border border-white/20">
              <User size={13} />
              <span>欢迎光临</span>
            </div>
          </div>

          <div className="relative flex items-center gap-3 rounded-2xl bg-white/95 backdrop-blur pl-4 pr-3 py-2.5 shadow-xl">
            <Search size={17} className="text-ink-400 shrink-0" />
            <input
              value={kw}
              onChange={e => setKw(e.target.value)}
              placeholder="搜索菜品、食材、口味…"
              className="flex-1 bg-transparent outline-none text-sm text-ink-900 placeholder:text-ink-400"
            />
            {kw && (
              <button onClick={() => setKw('')} className="text-ink-400 hover:text-ink-600">
                <X size={15} />
              </button>
            )}
            <button className="chip-accent !py-1 !px-2.5 text-[11px] flex items-center gap-1">
              <Sparkles size={11} /> AI搭配
            </button>
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-240px)]">
          <div className="w-24 shrink-0 py-3 bg-ink-50/60 border-r border-ink-100">
            <div className="space-y-1 sticky top-20">
              {CATEGORIES.map(cat => {
                const count = cat === '推荐'
                  ? availableDishes.filter(d => d.isHot || d.salesVolume > 200).length
                  : availableDishes.filter(d => d.category === cat).length;
                const totalCount = cat === '推荐'
                  ? dishes.filter(d => d.isHot || d.salesVolume > 200).length
                  : dishes.filter(d => d.category === cat).length;
                const soldOutCount = totalCount - count;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCat(cat)}
                    className={cn(
                      'relative w-full text-left px-3 py-3 text-sm transition-all duration-200',
                      activeCat === cat
                        ? 'text-accent-600 font-semibold bg-white'
                        : 'text-ink-500 hover:text-ink-800 hover:bg-white/60',
                      count === 0 && 'opacity-50'
                    )}
                    disabled={count === 0}
                  >
                    {activeCat === cat && <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-accent-gradient" />}
                    <div className="flex items-center gap-1">
                      <span className="truncate">{cat}</span>
                      {soldOutCount > 0 && <span className="text-[9px] text-danger-500">售完{soldOutCount}</span>}
                    </div>
                    <div className="text-[10px] mt-0.5 text-ink-400">可点 {count} 道</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 p-4 pb-28 space-y-3">
            {activeCat === '推荐' && !kw && filtered.length > 0 && (
              <div className="rounded-2xl p-4 mb-2 border border-accent-200/60 bg-gradient-to-r from-accent-50 via-brand-50/60 to-white animate-fade-in-up">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={15} className="text-accent-500" />
                  <span className="font-semibold text-ink-800 text-sm">为您推荐 · 基于千万级历史订单智能搭配</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {dishes.filter(d => d.isHot && d.stock > 0).slice(0, 4).map(d => (
                    <button key={d.id} onClick={() => setSelectedDish(d)}
                      className="flex items-center gap-2 rounded-xl p-2 bg-white border border-ink-100 hover:border-accent-300 hover:shadow-sm transition-all text-left">
                      <span className="text-2xl">{d.image}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-ink-800 truncate">{d.name}</div>
                        <div className="text-[11px] text-accent-500 mt-0.5">¥{d.price} · 搭配省¥{Math.round(d.price * 0.08)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="py-24 text-center">
                <div className="text-6xl mb-4 animate-pulse-soft">🍽️</div>
                <div className="font-semibold text-ink-800 text-lg mb-1">
                  {kw ? '暂无匹配的菜品' : '本分类已全部售罄'}
                </div>
                <div className="text-sm text-ink-400">
                  {kw ? '换个关键词试试吧' : '明日赶早，敬请期待～'}
                </div>
                {kw && (
                  <button onClick={() => setKw('')} className="mt-4 btn-secondary !text-xs">
                    清除搜索
                  </button>
                )}
              </div>
            )}

            {filtered.length > 0 && (
              <div className="space-y-3">
                {filtered.map((d, i) => (
                  <div key={d.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 40}ms` }}>
                    <div onClick={() => setSelectedDish(d)} className="cursor-pointer">
                      <DishCard dish={d} onAdd={handleAdd} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-5xl px-4 pb-4 z-30">
          <button
            onClick={() => cart.totalQty() > 0 && setShowCart(true)}
            className={cn(
              'w-full rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden',
              cart.totalQty() > 0 ? 'bg-accent-gradient hover:shadow-[0_20px_50px_-10px_rgba(255,107,53,0.6)]' : 'bg-ink-300/80 cursor-not-allowed'
            )}
          >
            <div className="flex items-center gap-3 px-5 py-3.5 text-white">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur">
                  <ShoppingCart size={22} />
                </div>
                {cart.totalQty() > 0 && (
                  <div className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-white text-accent-600 text-xs font-bold flex items-center justify-center shadow-lg">
                    {cart.totalQty()}
                  </div>
                )}
              </div>
              <div className="flex-1 text-left">
                {cart.totalQty() > 0 ? (
                  <>
                    <div className="text-xs text-white/75">合计</div>
                    <div className="text-2xl font-bold font-display leading-none">¥{cart.totalAmount().toFixed(2)}</div>
                  </>
                ) : (
                  <div className="text-sm text-white/70">请选择菜品 · 免配送费 · 满150送小吃</div>
                )}
              </div>
              <div className={cn(
                'px-5 py-2 rounded-xl text-sm font-bold transition-transform active:scale-95',
                cart.totalQty() > 0 ? 'bg-white text-accent-600' : 'bg-white/60 text-ink-500'
              )}>
                去结算
                <ChevronRight size={16} className="inline -mr-1" />
              </div>
            </div>
          </button>
        </div>
      </div>

      {selectedDish && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink-950/55 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedDish(null)}>
          <div className="w-full max-w-md md:rounded-3xl rounded-t-3xl bg-white overflow-hidden shadow-2xl animate-fade-in-up max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="relative h-48 flex items-center justify-center text-[120px] bg-gradient-to-br from-accent-50 via-brand-50 to-white">
              {selectedDish.image}
              <button onClick={() => setSelectedDish(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-ink-600 hover:bg-white shadow-sm">
                <X size={18} />
              </button>
              {selectedDish.isHot && (
                <div className="absolute top-4 left-4 chip-danger flex items-center gap-1">
                  <Flame size={12} /> 招牌热销 TOP{Math.ceil(selectedDish.salesVolume / 100)}
                </div>
              )}
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink-900">{selectedDish.name}</h2>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-ink-500">
                    <Tag size={12} /> {selectedDish.category}
                    <span className="w-px h-3 bg-ink-200" />
                    <Clock size={12} /> 约 {selectedDish.cookTime} 分钟
                    <span className="w-px h-3 bg-ink-200" />
                    月售 {selectedDish.salesVolume}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-ink-400">售价</div>
                  <div className="text-2xl font-bold text-accent-600 font-display">¥{selectedDish.price}</div>
                </div>
              </div>
              <p className="mt-4 text-sm text-ink-600 leading-relaxed bg-ink-50 rounded-xl p-3">
                {selectedDish.description}
              </p>

              {recommends.length > 0 && (
                <div className="mt-5">
                  <div className="text-sm font-semibold text-ink-800 mb-2.5 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-accent-500" /> 店长推荐搭配
                    <span className="chip-accent ml-auto">点套餐省¥{recommends.reduce((s, r) => s + Math.round(r.price * 0.1), 0)}</span>
                  </div>
                  <div className="space-y-2">
                    {recommends.map(r => (
                      <div key={r.id} className="flex items-center gap-3 rounded-xl p-2.5 bg-gradient-to-r from-accent-50/70 to-white border border-accent-100">
                        <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center text-3xl shadow-sm shrink-0">{r.image}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-ink-800 truncate">{r.name}</div>
                          <div className="text-[11px] text-ink-500 mt-0.5">月售{r.salesVolume} · 约{r.cookTime}分钟</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-accent-600">¥{r.price}</div>
                          <button onClick={() => handleAdd(r)} className="mt-1 chip-info text-[10px] !py-0.5">+ 加入</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-ink-100 flex items-center justify-between gap-4 bg-white">
              <div>
                <div className="text-xs text-ink-400">合计</div>
                <div className="text-2xl font-bold font-display text-accent-600">¥{selectedDish.price}</div>
              </div>
              <button
                onClick={() => { handleAdd(selectedDish); setSelectedDish(null); }}
                disabled={selectedDish.stock === 0}
                className={cn(
                  'btn-primary !py-3 px-8 text-base gap-2',
                  selectedDish.stock === 0 && 'opacity-50 cursor-not-allowed'
                )}
              >
                {selectedDish.stock === 0 ? '已估清' : '加入购物车'}
                {selectedDish.stock > 0 && <Plus size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-ink-950/55 backdrop-blur-sm animate-fade-in" onClick={() => setShowCart(false)}>
          <div className="w-full max-w-lg md:rounded-3xl rounded-t-3xl bg-white overflow-hidden shadow-2xl animate-fade-in-up max-h-[82vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-ink-100 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-ink-900">购物车</h3>
                <div className="text-xs text-ink-500 mt-0.5">桌号 {cart.tableNo} · 共 {cart.totalQty()} 件</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={cart.clear} className="text-xs text-ink-400 hover:text-danger-500">清空</button>
                <button onClick={() => setShowCart(false)} className="w-9 h-9 rounded-full bg-ink-100 flex items-center justify-center text-ink-500 hover:bg-ink-200">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.items.length === 0 && (
                <div className="py-16 text-center text-ink-400 text-sm">
                  <div className="text-5xl mb-3">🛒</div>
                  购物车还是空的，快去选菜吧～
                </div>
              )}
              {cart.items.map(it => (
                <div key={it.dishId} className="flex items-center gap-3 rounded-xl p-2.5 bg-ink-50/60 hover:bg-ink-50 transition-colors">
                  <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center text-3xl shrink-0 shadow-sm">{it.image}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-ink-800 truncate">{it.dishName}</div>
                    <div className="text-[11px] text-ink-400 mt-0.5">{it.category} · 约{it.cookTime}分钟</div>
                    <div className="text-accent-600 font-bold text-sm mt-0.5">¥{it.price}</div>
                  </div>
                  <div className="flex items-center gap-2 bg-white rounded-full px-1.5 py-1 border border-ink-100 shrink-0">
                    <button onClick={() => cart.updateQty(it.dishId, it.quantity - 1)} className="w-6 h-6 rounded-full flex items-center justify-center text-ink-500 hover:bg-ink-100">
                      <Minus size={13} />
                    </button>
                    <span className="text-sm font-bold text-ink-800 w-5 text-center">{it.quantity}</span>
                    <button onClick={() => cart.updateQty(it.dishId, it.quantity + 1)} className="w-6 h-6 rounded-full bg-accent-gradient text-white flex items-center justify-center">
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-ink-100 bg-gradient-to-b from-white to-ink-50 space-y-3">
              <div className="space-y-2.5">
                <div className="rounded-xl border border-ink-100 overflow-hidden">
                  <button
                    onClick={() => setSelectedMemberId(selectedMember ? null : 'm01')}
                    className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left bg-white hover:bg-ink-50/60 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <User size={15} className={selectedMember ? 'text-accent-500' : 'text-ink-400'} />
                      <div className="min-w-0">
                        {selectedMember ? (
                          <>
                            <div className="text-sm font-semibold text-ink-800 truncate flex items-center gap-1.5">
                              {selectedMember.name}
                              <span className={cn(memberLevelMap[selectedMember.level].chip, '!text-[9px] !py-0 !px-1.5')}>
                                {memberLevelMap[selectedMember.level].label}
                              </span>
                            </div>
                            <div className="text-[10px] text-ink-400">{maskPhone(selectedMember.phone)}</div>
                          </>
                        ) : (
                          <span className="text-sm text-ink-500">点击选择会员（享优惠抵扣）</span>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={14} className={cn('text-ink-300 transition-transform', selectedMember && 'rotate-90')} />
                  </button>
                  {selectedMemberId && !selectedMember && (
                    <div className="border-t border-ink-100 max-h-48 overflow-y-auto divide-y divide-ink-50 bg-white">
                      {members.slice(0, 8).map(m => (
                        <button
                          key={m.id}
                          onClick={() => { setSelectedMemberId(m.id); setSelectedCouponId(null); }}
                          className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-accent-50/50 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{m.avatar}</span>
                            <div>
                              <div className="text-xs font-medium text-ink-800 flex items-center gap-1.5">
                                {m.name}
                                <span className={cn(memberLevelMap[m.level].chip, '!text-[9px] !py-0 !px-1.5')}>
                                  {memberLevelMap[m.level].label}
                                </span>
                              </div>
                              <div className="text-[10px] text-ink-400">{maskPhone(m.phone)} · 可用券 {m.coupons.filter(c => !c.isUsed).length}张</div>
                            </div>
                          </div>
                          {selectedMemberId === m.id && <Check size={14} className="text-accent-500" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {selectedMember && (
                  <div className="rounded-xl border border-ink-100 bg-white overflow-hidden">
                    <div className="px-3 py-2 flex items-center justify-between border-b border-ink-50">
                      <span className="text-xs font-semibold text-ink-700 flex items-center gap-1.5">
                        <Gift size={13} className="text-accent-500" />
                        可用优惠券
                      </span>
                      <button
                        onClick={() => setSelectedCouponId(selectedCouponId ? null : null)}
                        className="text-[10px] text-ink-400 hover:text-danger-500"
                      >
                        {selectedCouponId ? '不使用券' : `共${availableCoupons.length}张可用`}
                      </button>
                    </div>
                    {availableCoupons.length === 0 ? (
                      <div className="px-3 py-3 text-center text-[11px] text-ink-400">
                        暂无满足 ¥{cartTotal} 门槛的可用券
                      </div>
                    ) : (
                      <div className="divide-y divide-ink-50 max-h-44 overflow-y-auto">
                        {availableCoupons.map(c => {
                          const active = selectedCouponId === c.id;
                          return (
                            <button
                              key={c.id}
                              onClick={() => setSelectedCouponId(active ? null : c.id)}
                              className={cn(
                                'w-full px-3 py-2.5 flex items-center gap-3 text-left transition-colors',
                                active ? 'bg-accent-50/70' : 'hover:bg-ink-50'
                              )}
                            >
                              <div className={cn(
                                'w-14 text-center shrink-0 py-1 rounded-lg',
                                active ? 'bg-accent-gradient text-white' : 'bg-gradient-to-br from-accent-50 to-brand-50 text-accent-600'
                              )}>
                                {c.type === 'amount' ? (
                                  <>
                                    <div className="font-display text-base font-bold leading-none">¥{c.value}</div>
                                    <div className="text-[9px] mt-0.5">{c.threshold > 0 ? `满${c.threshold}` : '无门槛'}</div>
                                  </>
                                ) : (
                                  <>
                                    <div className="font-display text-base font-bold leading-none">{c.value * 10}折</div>
                                    <div className="text-[9px] mt-0.5">满{c.threshold}</div>
                                  </>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-semibold text-ink-800">{c.name}</div>
                                <div className="text-[10px] text-ink-400 mt-0.5">
                                  有效期至 {new Date(c.expireAt).toLocaleDateString()}
                                </div>
                              </div>
                              <div className={cn(
                                'w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0',
                                active ? 'border-accent-500 bg-accent-500' : 'border-ink-200'
                              )}>
                                {active && <Check size={10} className="text-white" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-500">
                  <span>商品小计</span>
                  <span>¥{cartTotal.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-success-600">
                    <span>{selectedCoupon?.name ?? '会员优惠'}</span>
                    <span>-¥{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-ink-100 text-ink-900 font-bold text-lg">
                  <span>应付金额</span>
                  <span className="font-display text-accent-600">¥{finalAmount.toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={placeOrder}
                disabled={cart.items.length === 0}
                className={cn(
                  'w-full btn-primary !py-3.5 text-base gap-2',
                  cart.items.length === 0 && 'opacity-50 cursor-not-allowed'
                )}
              >
                <Check size={18} />
                确认下单（{cart.totalQty()}件）
                {discountAmount > 0 && <span className="text-xs font-normal ml-1">已优惠¥{discountAmount}</span>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
