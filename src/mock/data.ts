import type {
  Store, Dish, Order, Member, PurchaseOrder, TraceBatch,
  KpiOverview, HotDish, StoreCompare, MarginData, ChartPoint, OrderItem,
} from '@/types';

const NOW = Date.now();
const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const STORES: Store[] = [
  { id: 's01', name: '锦园·国贸中心店', city: '北京', area: 320, staffCount: 38, dailyTarget: 85000, todayRevenue: 72450, todayOrders: 216 },
  { id: 's02', name: '锦园·陆家嘴旗舰店', city: '上海', area: 350, staffCount: 42, dailyTarget: 98000, todayRevenue: 91230, todayOrders: 268 },
  { id: 's03', name: '锦园·天河城店', city: '广州', area: 280, staffCount: 32, dailyTarget: 72000, todayRevenue: 64800, todayOrders: 192 },
  { id: 's04', name: '锦园·万象城店', city: '深圳', area: 260, staffCount: 30, dailyTarget: 68000, todayRevenue: 71500, todayOrders: 204 },
  { id: 's05', name: '锦园·春熙路店', city: '成都', area: 240, staffCount: 28, dailyTarget: 58000, todayRevenue: 52100, todayOrders: 168 },
  { id: 's06', name: '锦园·湖滨银泰店', city: '杭州', area: 220, staffCount: 26, dailyTarget: 54000, todayRevenue: 49800, todayOrders: 156 },
  { id: 's07', name: '锦园·新街口店', city: '南京', area: 200, staffCount: 24, dailyTarget: 50000, todayRevenue: 43200, todayOrders: 148 },
  { id: 's08', name: '锦园·汉街店', city: '武汉', area: 180, staffCount: 22, dailyTarget: 45000, todayRevenue: 40100, todayOrders: 132 },
  { id: 's09', name: '锦园·国金中心店', city: '长沙', area: 170, staffCount: 20, dailyTarget: 42000, todayRevenue: 38600, todayOrders: 124 },
  { id: 's10', name: '锦园·恒隆广场店', city: '无锡', area: 160, staffCount: 18, dailyTarget: 38000, todayRevenue: 34200, todayOrders: 112 },
  { id: 's11', name: '锦园·南开大悦城店', city: '天津', area: 150, staffCount: 16, dailyTarget: 36000, todayRevenue: 30800, todayOrders: 104 },
  { id: 's12', name: '锦园·印象城店', city: '西安', area: 140, staffCount: 14, dailyTarget: 34000, todayRevenue: 29400, todayOrders: 98 },
];

const DISH_IMAGES = [
  '🍜', '🥘', '🍲', '🍛', '🥩', '🍗', '🐟', '🦐', '🥟', '🍱',
  '🍚', '🍙', '🍢', '🍡', '🥗', '🍤', '🍖', '🥓', '🍝', '🥠',
  '🧋', '🍵', '🥤', '☕', '🍹', '🧃', '🥛', '🫖', '🍨', '🍮',
];

export const DISHES: Dish[] = [
  { id: 'd01', name: '招牌秘制红烧肉', category: '招牌', price: 68, cost: 22, stock: 18, cookTime: 25, image: DISH_IMAGES[4], description: '选用五花三层肉，慢火煨炖4小时，入口即化', salesVolume: 324, recommendPairs: ['d13', 'd25'], isHot: true },
  { id: 'd02', name: '葱烧海参捞饭', category: '招牌', price: 128, cost: 58, stock: 8, cookTime: 20, image: DISH_IMAGES[3], description: '关东辽参配鲍汁，浓而不腻', salesVolume: 186, recommendPairs: ['d28', 'd31'], isHot: true },
  { id: 'd03', name: '广式烧鹅(半只)', category: '招牌', price: 98, cost: 38, stock: 12, cookTime: 15, image: DISH_IMAGES[5], description: '荔枝木炭火烤制，皮脆肉嫩', salesVolume: 248, recommendPairs: ['d14', 'd22'], isHot: true },
  { id: 'd04', name: '清蒸东星斑', category: '招牌', price: 268, cost: 138, stock: 3, cookTime: 18, image: DISH_IMAGES[6], description: '深海东星斑，肉质细嫩鲜美', salesVolume: 76, recommendPairs: ['d29', 'd30'], isHot: true },
  { id: 'd05', name: '避风塘炒蟹', category: '招牌', price: 188, cost: 95, stock: 0, cookTime: 22, image: DISH_IMAGES[7], description: '斯里兰卡青蟹配港式避风塘料', salesVolume: 132, recommendPairs: ['d15', 'd24'] },
  { id: 'd06', name: '宫保虾球', category: '热菜', price: 78, cost: 32, stock: 22, cookTime: 12, image: DISH_IMAGES[16], description: '传统川味，酸甜微辣，虾仁Q弹', salesVolume: 218, recommendPairs: ['d16', 'd26'] },
  { id: 'd07', name: '麻婆豆腐', category: '热菜', price: 32, cost: 8, stock: 45, cookTime: 8, image: DISH_IMAGES[1], description: '陈麻婆真传，麻辣鲜香烫', salesVolume: 412, recommendPairs: ['d17', 'd22'] },
  { id: 'd08', name: '水煮牛肉', category: '热菜', price: 68, cost: 26, cookTime: 15, stock: 30, image: DISH_IMAGES[17], description: '精选牛里脊，麻辣厚重', salesVolume: 286, recommendPairs: ['d18', 'd25'] },
  { id: 'd09', name: '鱼香肉丝', category: '热菜', price: 48, cost: 14, stock: 38, cookTime: 10, image: DISH_IMAGES[18], description: '酸甜咸辣香，经典鱼香味', salesVolume: 356, recommendPairs: ['d19', 'd22'] },
  { id: 'd10', name: '黑椒牛柳粒', category: '热菜', price: 98, cost: 42, stock: 15, cookTime: 12, image: DISH_IMAGES[4], description: '澳洲谷饲牛柳，黑椒香浓', salesVolume: 168, recommendPairs: ['d20', 'd28'] },
  { id: 'd11', name: '蒜蓉粉丝蒸扇贝', category: '热菜', price: 58, cost: 24, stock: 28, cookTime: 10, image: DISH_IMAGES[15], description: '大连獐子岛扇贝，个大肉鲜', salesVolume: 198, recommendPairs: ['d21', 'd29'] },
  { id: 'd12', name: '松露野菌焗饭', category: '主食', price: 58, cost: 18, stock: 25, cookTime: 15, image: DISH_IMAGES[9], description: '意大利黑松露配多种野菌', salesVolume: 156, recommendPairs: ['d06', 'd28'] },
  { id: 'd13', name: '港式煲仔饭', category: '主食', price: 42, cost: 12, stock: 40, cookTime: 20, image: DISH_IMAGES[10], description: '腊味排骨双拼，锅巴金黄酥脆', salesVolume: 242, recommendPairs: ['d01', 'd22'] },
  { id: 'd14', name: '虾籽捞面', category: '主食', price: 38, cost: 10, stock: 50, cookTime: 8, image: DISH_IMAGES[0], description: '竹升面配顶级虾籽', salesVolume: 298, recommendPairs: ['d03', 'd24'] },
  { id: 'd15', name: '扬州炒饭', category: '主食', price: 32, cost: 8, stock: 60, cookTime: 8, image: DISH_IMAGES[11], description: '金包银，粒粒分明', salesVolume: 378, recommendPairs: ['d05', 'd25'] },
  { id: 'd16', name: '担担面', category: '主食', price: 28, cost: 6, stock: 55, cookTime: 6, image: DISH_IMAGES[0], description: '川味经典，麻辣鲜香', salesVolume: 422, recommendPairs: ['d06', 'd26'] },
  { id: 'd17', name: '老火例汤', category: '汤品', price: 38, cost: 10, stock: 80, cookTime: 5, image: DISH_IMAGES[2], description: '每日现炖，8小时老火靓汤', salesVolume: 512, recommendPairs: ['d07', 'd22'] },
  { id: 'd18', name: '酸辣汤', category: '汤品', price: 22, cost: 5, stock: 75, cookTime: 6, image: DISH_IMAGES[2], description: '开胃醒酒，酸辣可口', salesVolume: 318, recommendPairs: ['d08', 'd25'] },
  { id: 'd19', name: '花胶炖乳鸽', category: '汤品', price: 88, cost: 36, stock: 10, cookTime: 10, image: DISH_IMAGES[2], description: '滋补养颜，花胶厚身', salesVolume: 92, recommendPairs: ['d09', 'd28'] },
  { id: 'd20', name: '松茸菌菇汤', category: '汤品', price: 68, cost: 24, stock: 18, cookTime: 8, image: DISH_IMAGES[2], description: '云南松茸，清香扑鼻', salesVolume: 138, recommendPairs: ['d10', 'd30'] },
  { id: 'd21', name: '杨枝甘露', category: '饮品', price: 28, cost: 8, stock: 90, cookTime: 3, image: DISH_IMAGES[28], description: '港式经典甜品，芒果西柚', salesVolume: 468, recommendPairs: ['d11', 'd29'] },
  { id: 'd22', name: '冰镇柠檬茶', category: '饮品', price: 18, cost: 3, stock: 120, cookTime: 2, image: DISH_IMAGES[24], description: '锡兰红茶配香水柠檬', salesVolume: 688, recommendPairs: ['d01', 'd07', 'd09'] },
  { id: 'd23', name: '丝袜奶茶', category: '饮品', price: 22, cost: 5, stock: 100, cookTime: 2, image: DISH_IMAGES[22], description: '港式正宗，撞茶三次', salesVolume: 542, recommendPairs: ['d14', 'd24'] },
  { id: 'd24', name: '手冲茉莉银针', category: '饮品', price: 38, cost: 10, stock: 0, cookTime: 3, image: DISH_IMAGES[23], description: '福建茉莉，七窨一提', salesVolume: 188, recommendPairs: ['d03', 'd14'] },
  { id: 'd25', name: '鲜榨石榴汁', category: '饮品', price: 32, cost: 12, stock: 45, cookTime: 3, image: DISH_IMAGES[25], description: '突尼斯软籽石榴，鲜榨', salesVolume: 256, recommendPairs: ['d01', 'd08', 'd15'] },
  { id: 'd26', name: '冰博克拿铁', category: '饮品', price: 36, cost: 14, stock: 65, cookTime: 3, image: DISH_IMAGES[23], description: '必如冰博克，奶咖浓郁', salesVolume: 288, recommendPairs: ['d06', 'd16'] },
  { id: 'd27', name: '香煎锅贴(6只)', category: '小吃', price: 28, cost: 8, stock: 70, cookTime: 10, image: DISH_IMAGES[8], description: '韭黄猪肉馅，底脆汁多', salesVolume: 336, recommendPairs: ['d22', 'd23'] },
  { id: 'd28', name: '蟹粉小笼包', category: '小吃', price: 48, cost: 18, stock: 35, cookTime: 12, image: DISH_IMAGES[19], description: '现拆蟹粉，皮薄汤多', salesVolume: 212, recommendPairs: ['d02', 'd10'] },
  { id: 'd29', name: '流沙奶黄包', category: '小吃', price: 32, cost: 10, stock: 55, cookTime: 10, image: DISH_IMAGES[13], description: '咸蛋黄流心，香气四溢', salesVolume: 278, recommendPairs: ['d04', 'd11'] },
  { id: 'd30', name: '黑天鹅榴莲酥', category: '小吃', price: 38, cost: 14, stock: 25, cookTime: 12, image: DISH_IMAGES[12], description: '猫山王榴莲，造型精致', salesVolume: 168, recommendPairs: ['d04', 'd20'] },
  { id: 'd31', name: '桂花糖芋苗', category: '小吃', price: 22, cost: 6, stock: 60, cookTime: 5, image: DISH_IMAGES[29], description: '金陵甜品，桂香浓郁', salesVolume: 232, recommendPairs: ['d02', 'd19'] },
];

const TABLES = ['A01', 'A02', 'A03', 'A05', 'A06', 'B01', 'B02', 'B03', 'B05', 'B06', 'B08', 'C01', 'C02', 'C03', 'C05', 'D02', 'D03', 'D05', 'E01', 'E02'];

function pick<T>(arr: T[], n: number, seed = Math.random()): T[] {
  const rnd = () => { const x = Math.sin(seed * 9999) * 10000; seed++; return x - Math.floor(x); };
  const shuffled = [...arr].sort(() => rnd() - 0.5);
  return shuffled.slice(0, n);
}

function buildOrderItems(orderSeed: number): OrderItem[] {
  const count = 2 + (orderSeed % 5);
  const selected = pick(DISHES.filter(d => d.stock > 0), count, orderSeed);
  return selected.map((d, i) => ({
    dishId: d.id,
    dishName: d.name,
    quantity: 1 + (orderSeed + i) % 3,
    price: d.price,
    cookTime: d.cookTime,
    note: i === count - 1 && orderSeed % 5 === 0 ? '少盐少辣' : undefined,
  }));
}

export function buildOrders(storeId: string): Order[] {
  const storeSeed = storeId.charCodeAt(1) * 13;
  const count = 18 + (storeSeed % 14);
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    const items = buildOrderItems(storeSeed + i * 7);
    const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const maxCook = Math.max(...items.map(it => it.cookTime));
    const statusRoll = (i * 11 + storeSeed) % 100;
    const status: Order['status'] = statusRoll < 18 ? 'pending' : statusRoll < 55 ? 'cooking' : statusRoll < 82 ? 'ready' : statusRoll < 95 ? 'served' : 'timeout';
    const createdAgoMins = status === 'pending' ? (1 + i % 6) : status === 'cooking' ? (5 + i % 12) : status === 'ready' ? (15 + i % 18) : status === 'served' ? (40 + i % 25) : (35 + i % 10);
    const createdAt = NOW - createdAgoMins * MIN;
    const shouldServeAt = createdAt + (maxCook + 8) * MIN;
    const priority = 1 - (status === 'timeout' ? 0.95 : status === 'ready' ? 0.8 : status === 'cooking' ? 0.5 : 0.2) + (i % 10) / 50;
    orders.push({
      id: 'o' + storeId.slice(1) + String(i).padStart(3, '0'),
      orderNo: 'J' + storeId.slice(1).toUpperCase() + String(1000 + i),
      storeId,
      tableNo: TABLES[(storeSeed + i * 3) % TABLES.length],
      items,
      status,
      totalAmount: total,
      memberId: i % 4 === 0 ? 'm' + String(100 + i % 120) : undefined,
      memberName: i % 4 === 0 ? ['张先生', '李女士', '王总', '陈小姐', '刘先生'][(i >> 2) % 5] : undefined,
      memberLevel: i % 4 === 0 ? (['bronze', 'silver', 'gold', 'platinum'] as const)[i % 4] : undefined,
      createdAt,
      shouldServeAt,
      priority,
    });
  }
  return orders.sort((a, b) => b.priority - a.priority);
}

export const MEMBERS: Member[] = Array.from({ length: 48 }, (_, i) => {
  const spend = Math.round(380 * Math.pow(1.18, i)) * 10;
  const orders = Math.max(1, Math.round(spend / 220));
  const levelIdx = spend < 1500 ? 0 : spend < 5000 ? 1 : spend < 20000 ? 2 : 3;
  return {
    id: 'm' + String(1001 + i),
    name: ['张', '李', '王', '陈', '刘', '杨', '黄', '赵', '周', '吴'][i % 10] + ['女士', '先生', '总', '小姐'][i % 4],
    phone: '138' + String(10000000 + i * 37).slice(-8),
    avatar: ['👩', '👨', '👩‍💼', '👨‍💼', '🧑', '👵', '👴', '🧑‍🦱'][i % 8],
    level: (['bronze', 'silver', 'gold', 'platinum'] as const)[levelIdx],
    totalSpent: spend,
    orderCount: orders,
    lastOrderAt: NOW - (i * 17 % 45) * DAY - ((i * 7) % 20) * HOUR,
    points: Math.round(spend / 10),
    coupons: [
      { id: 'c' + i + 'a', name: '满150减30', type: 'amount', value: 30, threshold: 150, expireAt: NOW + 14 * DAY, isUsed: false },
      { id: 'c' + i + 'b', name: '全单8.5折券', type: 'discount', value: 0.85, threshold: 100, expireAt: NOW + 7 * DAY, isUsed: false },
    ],
    tags: i % 7 === 0 ? ['商务宴请', '高频'] : i % 5 === 0 ? ['家庭聚餐', '生日月'] : i % 3 === 0 ? ['辣口味', '推荐达人'] : ['到店常客'],
  };
});

const SKUS = [
  { id: 'sku01', name: '精品五花肉', unit: 'kg', cost: 38 },
  { id: 'sku02', name: '澳洲牛柳', unit: 'kg', cost: 128 },
  { id: 'sku03', name: '关东辽参(60头)', unit: 'kg', cost: 880 },
  { id: 'sku04', name: '黑棕鹅', unit: '只', cost: 98 },
  { id: 'sku05', name: '东星斑', unit: '条', cost: 260 },
  { id: 'sku06', name: '青虾仁', unit: 'kg', cost: 86 },
  { id: 'sku07', name: '大连扇贝', unit: '个', cost: 4.5 },
  { id: 'sku08', name: '泰国香米', unit: '袋/25kg', cost: 230 },
  { id: 'sku09', name: '竹升面', unit: '箱', cost: 145 },
  { id: 'sku10', name: '五常大米', unit: '袋/25kg', cost: 280 },
  { id: 'sku11', name: '锡兰红茶', unit: '箱', cost: 320 },
  { id: 'sku12', name: '香水柠檬', unit: 'kg', cost: 16 },
  { id: 'sku13', name: '猫山王榴莲', unit: 'kg', cost: 158 },
  { id: 'sku14', name: '咸蛋黄', unit: '箱', cost: 180 },
  { id: 'sku15', name: '花胶筒', unit: 'kg', cost: 560 },
  { id: 'sku16', name: '乳鸽', unit: '只', cost: 28 },
];

export function buildPurchaseOrders(storeId: string, storeName: string): PurchaseOrder[] {
  const seed = storeId.charCodeAt(1) * 17;
  const statuses: PurchaseOrder['status'][] = ['draft', 'submitted', 'producing', 'shipping', 'received'];
  return statuses.map((st, idx) => {
    const n = 6 + ((seed + idx) % 6);
    const items = pick(SKUS, n, seed + idx * 11).map((s, i) => {
      const avg = 10 + ((seed + idx * 3 + i * 7) % 40);
      return {
        skuId: s.id,
        skuName: s.name,
        unit: s.unit,
        suggestedQty: Math.round(avg * (0.9 + ((seed + i) % 40) / 100) * 10) / 10,
        historyAvgQty: avg,
        actualQty: st === 'draft' ? 0 : Math.round(avg * (0.95 + ((seed + idx) % 30) / 200) * 10) / 10,
        cost: s.cost,
      };
    });
    const total = items.reduce((s, it) => s + (it.actualQty || it.suggestedQty) * it.cost, 0);
    return {
      id: 'po' + storeId.slice(1) + '202606' + String(18 + idx),
      storeId,
      storeName,
      items,
      status: st,
      totalCost: Math.round(total),
      suggestedAt: NOW - (idx * 4 + 1) * HOUR,
      submittedAt: st !== 'draft' ? NOW - (idx * 4) * HOUR : undefined,
      etaAt: st === 'shipping' ? NOW + 2 * HOUR : st === 'received' ? NOW - (idx - 2) * 6 * HOUR : undefined,
    };
  });
}

export const TRACE_BATCHES: TraceBatch[] = [
  {
    id: 'b001', batchNo: 'BAT-20260615-PKH-0087', ingredientName: '精品五花肉',
    supplierId: 'sup01', supplierName: '润恒肉业集团',
    productionDate: '2026-06-13', expireDate: '2026-06-22',
    qaReport: '检测合格 · 农残/瘦肉精未检出', status: 'normal',
    affectedStores: ['s01', 's02', 's03', 's04', 's05', 's06'],
    traceChain: [
      { stage: 'supplier', location: '山东·临沂屠宰基地', operator: '质检员·刘建国', timestamp: NOW - 6 * DAY - 6 * HOUR, temperature: 4, note: '屠宰排酸完成' },
      { stage: 'kitchen', location: '中央厨房·济南仓', operator: '入仓员·王磊', timestamp: NOW - 5 * DAY - 14 * HOUR, temperature: -18, note: '急冻分割入库' },
      { stage: 'logistics', location: '冷链车-鲁A·D38729', operator: '司机·陈师傅', timestamp: NOW - 4 * DAY - 8 * HOUR, temperature: -16 },
      { stage: 'store', location: '锦园·国贸中心店冷库', operator: '仓管·赵亮', timestamp: NOW - 4 * DAY - 2 * HOUR, temperature: -18, note: '验收合格' },
    ],
  },
  {
    id: 'b002', batchNo: 'BAT-20260616-QLS-0032', ingredientName: '五常大米',
    supplierId: 'sup02', supplierName: '五常市龙凤山米业',
    productionDate: '2026-05-28', expireDate: '2027-05-28',
    qaReport: '检测合格 · 镉/黄曲霉未检出', status: 'normal',
    affectedStores: ['s01', 's02', 's03', 's04', 's07', 's08', 's09', 's10'],
    traceChain: [
      { stage: 'supplier', location: '黑龙江·五常市龙凤山镇', operator: '农户·孙德利', timestamp: NOW - 22 * DAY, temperature: 22, note: '收割脱粒完成' },
      { stage: 'kitchen', location: '中央厨房·济南仓', operator: '入仓员·王磊', timestamp: NOW - 12 * DAY - 4 * HOUR, temperature: 18, note: '抽检合格入库' },
      { stage: 'logistics', location: '干线货车-鲁A·K56210', operator: '司机·李师傅', timestamp: NOW - 10 * DAY - 6 * HOUR, temperature: 20 },
      { stage: 'store', location: '各门店干货仓', operator: '各店仓管', timestamp: NOW - 9 * DAY - 2 * HOUR, temperature: 18 },
    ],
  },
  {
    id: 'b003', batchNo: 'BAT-20260617-DJ-0112', ingredientName: '澳洲牛柳',
    supplierId: 'sup03', supplierName: 'JBS Australia Pty Ltd',
    productionDate: '2026-05-20', expireDate: '2026-07-20',
    qaReport: '⚠️ 追溯异常 · 检测报告编号尾号不一致', status: 'locked',
    affectedStores: ['s01', 's02', 's04', 's05'],
    traceChain: [
      { stage: 'supplier', location: 'Australia·Queensland Processing Plant', operator: 'QA-Mike Turner', timestamp: NOW - 30 * DAY, temperature: 0, note: 'Boxing & Freezing' },
      { stage: 'kitchen', location: '上海外高桥保税仓', operator: '报关·林小姐', timestamp: NOW - 14 * DAY - 8 * HOUR, temperature: -20, note: '海关抽检放行' },
      { stage: 'logistics', location: '冷链车-沪A·T92831', operator: '司机·周师傅', timestamp: NOW - 10 * DAY - 2 * HOUR, temperature: -18 },
      { stage: 'store', location: '锦园·陆家嘴旗舰店', operator: '仓管·小钱', timestamp: NOW - 10 * DAY, temperature: -18, note: '⚠️ QA证书存疑' },
    ],
  },
  {
    id: 'b004', batchNo: 'BAT-20260618-MSW-0204', ingredientName: '猫山王榴莲',
    supplierId: 'sup04', supplierName: 'Malaysia Top Fruit Sdn Bhd',
    productionDate: '2026-06-05', expireDate: '2026-09-05',
    qaReport: '检测合格 · D197品种鉴定通过', status: 'normal',
    affectedStores: ['s01', 's02', 's03', 's04', 's06', 's09'],
    traceChain: [
      { stage: 'supplier', location: 'Malaysia·Penang Plantation', operator: 'Farmer-Ahmad', timestamp: NOW - 14 * DAY, temperature: 12 },
      { stage: 'kitchen', location: '广州白云机场进口仓', operator: '报关·张经理', timestamp: NOW - 11 * DAY - 6 * HOUR, temperature: -18, note: '液氮急冻入库' },
      { stage: 'logistics', location: '冷链车-粤A·S72188', operator: '司机·黄师傅', timestamp: NOW - 9 * DAY - 3 * HOUR, temperature: -16 },
      { stage: 'store', location: '锦园·天河城店', operator: '仓管·小陈', timestamp: NOW - 9 * DAY, temperature: -18 },
    ],
  },
  {
    id: 'b005', batchNo: 'BAT-20260619-HM-0071', ingredientName: '香水柠檬',
    supplierId: 'sup05', supplierName: '广东湛江果业合作社',
    productionDate: '2026-06-17', expireDate: '2026-07-05',
    qaReport: '农残检测合格', status: 'normal',
    affectedStores: ['s03', 's04', 's05', 's06', 's07', 's08', 's09', 's11', 's12'],
    traceChain: [
      { stage: 'supplier', location: '湛江·徐闻县曲界镇', operator: '果农·梁大姐', timestamp: NOW - 2 * DAY - 6 * HOUR, temperature: 26 },
      { stage: 'kitchen', location: '中央厨房·广州分仓', operator: '质检·关先生', timestamp: NOW - 2 * DAY - 18 * HOUR, temperature: 8 },
      { stage: 'logistics', location: '城配-粤A·N88293', operator: '司机·邓师傅', timestamp: NOW - 1 * DAY - 4 * HOUR, temperature: 6 },
      { stage: 'store', location: '各门店蔬果保鲜库', operator: '各店仓管', timestamp: NOW - 20 * HOUR, temperature: 5 },
    ],
  },
  {
    id: 'b006', batchNo: 'BAT-20260619-HLS-0045', ingredientName: '锡兰红茶',
    supplierId: 'sup06', supplierName: 'DILMAH Ceylon Tea',
    productionDate: '2026-03-10', expireDate: '2029-03-10',
    qaReport: '进口检测合格', status: 'normal',
    affectedStores: ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12'],
    traceChain: [
      { stage: 'supplier', location: 'Sri Lanka·Nuwara Eliya', operator: 'Plantation-Manager Perera', timestamp: NOW - 100 * DAY, temperature: 18 },
      { stage: 'kitchen', location: '上海洋山港进口仓', operator: '报关·陈总', timestamp: NOW - 70 * DAY, temperature: 20 },
      { stage: 'logistics', location: '上海-全国干线', operator: '德邦物流', timestamp: NOW - 65 * DAY, temperature: 22 },
      { stage: 'store', location: '各门店干货仓', operator: '各店仓管', timestamp: NOW - 60 * DAY, temperature: 20 },
    ],
  },
];

export function buildKpiOverview(storeId: string | null): KpiOverview {
  const s = STORES.find(x => x.id === storeId) || STORES[0];
  const factor = storeId ? 1 : 11.8;
  const todayRevenue = Math.round(s.todayRevenue * factor);
  return {
    todayRevenue,
    yesterdayRevenue: Math.round(todayRevenue * 0.94),
    lastWeekRevenue: Math.round(todayRevenue * 6.9),
    todayOrders: Math.round(s.todayOrders * factor),
    yesterdayOrders: Math.round(s.todayOrders * factor * 0.92),
    avgOrderPrice: Math.round(todayRevenue / (s.todayOrders * factor) * 10) / 10,
    targetCompletion: Math.round(s.todayRevenue / s.dailyTarget * 100),
    activeDiningTables: 14 + (storeId ? 0 : 92),
    memberNewToday: 8 + (storeId ? 0 : 66),
    complaintCount: storeId ? 1 : 6,
  };
}

export function buildHotDishes(): HotDish[] {
  return DISHES.slice()
    .sort((a, b) => b.salesVolume - a.salesVolume)
    .slice(0, 10)
    .map((d, i) => ({
      rank: i + 1,
      dishId: d.id,
      dishName: d.name,
      category: d.category,
      salesCount: d.salesVolume,
      revenue: d.salesVolume * d.price,
      trend: (i % 3 - 1) * (3 + (i % 7)),
    }));
}

export function buildStoreCompare(): StoreCompare[] {
  return STORES.map((s, i) => {
    const effFactor = 1 - (i / STORES.length) * 0.35;
    return {
      storeId: s.id,
      storeName: s.name.slice(3),
      city: s.city,
      revenue: s.todayRevenue,
      orders: s.todayOrders,
      avgPrice: Math.round(s.todayRevenue / s.todayOrders),
      peopleEff: Math.round(s.todayRevenue / s.staffCount),
      areaEff: Math.round(s.todayRevenue / s.area),
      marginRate: 0.62 - i * 0.016,
      complaintRate: 0.002 + i * 0.0007,
      rank: i + 1,
    };
  }).sort((a, b) => b.revenue - a.revenue).map((x, i) => ({ ...x, rank: i + 1 }));
}

export function buildMarginData(): MarginData[] {
  return STORES.map((s, i) => {
    const revenue = s.todayRevenue;
    const marginRate = 0.62 - i * 0.016;
    const cost = Math.round(revenue * (1 - marginRate));
    const material = Math.round(cost * 0.42);
    const labor = Math.round(cost * 0.30);
    const rent = Math.round(cost * 0.18);
    const other = cost - material - labor - rent;
    return {
      storeId: s.id,
      storeName: s.name,
      revenue,
      cost,
      grossProfit: revenue - cost,
      marginRate,
      materialCost: material,
      laborCost: labor,
      rentCost: rent,
      otherCost: other,
      abnormal: i >= 9,
      trend: (i % 3 - 1) * (1.5 + (i % 5) * 0.5),
    };
  });
}

export function buildRevenueTrend(days = 14): ChartPoint[] {
  const arr: ChartPoint[] = [];
  const base = 580000;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(NOW - i * DAY);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
    const weekdayFactor = d.getDay() === 0 || d.getDay() === 6 ? 1.18 : 1;
    const rand = 0.86 + ((i * 13) % 30) / 100;
    arr.push({ date: dateStr, value: Math.round(base * weekdayFactor * rand * (1 + (days - i) / 200)) });
  }
  return arr;
}

export function buildHourlyTrend(): ChartPoint[] {
  const arr: ChartPoint[] = [];
  for (let h = 10; h <= 21; h++) {
    let factor = 0.15;
    if (h >= 11 && h <= 13) factor = [0.6, 0.95, 0.75][h - 11];
    if (h >= 17 && h <= 20) factor = [0.7, 1, 0.9, 0.55][h - 17];
    arr.push({ date: `${h}:00`, value: Math.round(2800 * factor + (h * 31) % 500), value2: Math.round(18 * factor + (h * 3) % 6) });
  }
  return arr;
}
