export type Role = 'waiter' | 'chef' | 'manager' | 'director';

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar: string;
  storeId: string;
  storeName: string;
}

export interface Store {
  id: string;
  name: string;
  city: string;
  area: number;
  staffCount: number;
  dailyTarget: number;
  todayRevenue: number;
  todayOrders: number;
}

export type DishCategory = '招牌' | '热菜' | '主食' | '汤品' | '饮品' | '小吃';

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  price: number;
  cost: number;
  stock: number;
  cookTime: number;
  image: string;
  description: string;
  salesVolume: number;
  recommendPairs?: string[];
  isHot?: boolean;
}

export type OrderStatus = 'pending' | 'cooking' | 'ready' | 'served' | 'completed' | 'timeout';

export interface OrderItem {
  dishId: string;
  dishName: string;
  quantity: number;
  price: number;
  cookTime: number;
  note?: string;
}

export interface Order {
  id: string;
  orderNo: string;
  storeId: string;
  tableNo: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  memberId?: string;
  memberName?: string;
  memberLevel?: MemberLevel;
  createdAt: number;
  shouldServeAt: number;
  priority: number;
  statusTimeline?: Partial<Record<OrderStatus, number>>;
  servedAt?: number;
  usedCouponId?: string;
  usedCouponName?: string;
  discountAmount?: number;
  finalAmount?: number;
}

export type MemberLevel = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface Coupon {
  id: string;
  name: string;
  type: 'discount' | 'amount';
  value: number;
  threshold: number;
  expireAt: number;
  isUsed: boolean;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  level: MemberLevel;
  totalSpent: number;
  orderCount: number;
  lastOrderAt: number;
  points: number;
  coupons: Coupon[];
  tags: string[];
}

export type PurchaseStatus = 'draft' | 'submitted' | 'producing' | 'shipping' | 'received';

export interface PurchaseItem {
  skuId: string;
  skuName: string;
  unit: string;
  suggestedQty: number;
  historyAvgQty: number;
  actualQty: number;
  cost: number;
}

export interface PurchaseOrder {
  id: string;
  storeId: string;
  storeName: string;
  items: PurchaseItem[];
  status: PurchaseStatus;
  totalCost: number;
  suggestedAt: number;
  submittedAt?: number;
  etaAt?: number;
}

export type BatchStatus = 'normal' | 'locked' | 'recalling' | 'recalled';
export type TraceStage = 'supplier' | 'kitchen' | 'logistics' | 'store' | 'recall' | 'disposal';
export type DisposalMethod = 'scrap' | 'return_kitchen' | 'reinspect_pass';
export type RecallStoreStatus = 'pending' | 'confirmed';

export interface RecallStoreProgress {
  storeId: string;
  storeName: string;
  status: RecallStoreStatus;
  disposalMethod?: DisposalMethod;
  confirmedAt?: number;
  confirmedBy?: string;
}

export interface RecallOrder {
  id: string;
  batchId: string;
  batchNo: string;
  skuName: string;
  reason: string;
  method: string;
  stores: RecallStoreProgress[];
  createdAt: number;
}

export interface TraceNode {
  stage: TraceStage;
  location: string;
  operator: string;
  timestamp: number;
  temperature?: number;
  note?: string;
}

export interface QaItem {
  name: string;
  pass: boolean;
}

export interface QaReport {
  status: 'pass' | 'fail' | 'pending';
  score: number;
  items: QaItem[];
}

export interface TraceBatch {
  id: string;
  batchNo: string;
  ingredientName?: string;
  skuName?: string;
  skuIds?: string[];
  supplierId?: string;
  supplierName?: string;
  supplier?: string;
  productionDate?: string | number;
  expireDate?: string;
  qaReport?: string | QaReport;
  status: BatchStatus;
  affectedStores?: string[];
  receivedStores?: [string, string][];
  traceChain?: TraceNode[];
  timeline?: TraceNode[];
  totalQty?: number;
  purchaseOrderId?: string;
  lockReason?: string;
  recallOrderId?: string;
}

export interface KpiOverview {
  todayRevenue: number;
  yesterdayRevenue: number;
  lastWeekRevenue: number;
  todayOrders: number;
  yesterdayOrders: number;
  avgOrderPrice: number;
  targetCompletion: number;
  activeDiningTables: number;
  memberNewToday: number;
  complaintCount: number;
}

export interface HotDish {
  rank: number;
  dishId: string;
  dishName: string;
  category: DishCategory;
  salesCount: number;
  revenue: number;
  trend: number;
}

export interface StoreCompare {
  storeId: string;
  storeName: string;
  city: string;
  revenue: number;
  orders: number;
  avgPrice: number;
  peopleEff: number;
  areaEff: number;
  marginRate: number;
  complaintRate: number;
  rank: number;
}

export interface MarginData {
  storeId: string;
  storeName: string;
  revenue: number;
  cost: number;
  grossProfit: number;
  marginRate: number;
  materialCost: number;
  laborCost: number;
  rentCost: number;
  otherCost: number;
  abnormal?: boolean;
  trend: number;
}

export type ChartPoint = { date: string; value: number; value2?: number };
