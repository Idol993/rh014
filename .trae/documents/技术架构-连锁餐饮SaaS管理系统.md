# 连锁餐饮SaaS管理系统 - 技术架构文档

## 1. 架构设计

本系统采用前后端分离的SPA（单页应用）架构，前端基于React生态，通过Router实现多页面切换，使用Mock数据模拟后端接口，全链路覆盖点餐、后厨、会员、供应链、财务、决策等核心模块。

```mermaid
flowchart TD
    subgraph "前端层 (React SPA)"
        A["登录/权限模块"]
        B["老板驾驶舱 (Dashboard)"]
        C["顾客扫码点餐 (H5)"]
        D["后厨KDS系统"]
        E["会员营销中心"]
        F["供应链管理"]
        G["食品安全溯源"]
        H["财务核算中心"]
    end
    subgraph "前端基础设施"
        I["React Router 路由"]
        J["Zustand 状态管理"]
        K["Recharts 图表引擎"]
        L["TailwindCSS 样式系统"]
        M["Mock数据层 (MSW)"]
    end
    subgraph "模拟后端服务"
        N["API路由处理器"]
        O["业务规则引擎"]
        P["内存数据仓库"]
    end
    A & B & C & D & E & F & G & H --> I
    I & J & K & L & M --> N
    N --> O --> P
```

## 2. 技术栈说明

### 2.1 核心框架与工具

| 类别 | 技术选型 | 版本 | 用途 |
|------|---------|------|------|
| 前端框架 | React | 18.x | UI组件化构建，Hooks状态逻辑复用 |
| 构建工具 | Vite | 5.x | 极速开发服务器，生产构建 |
| 样式方案 | TailwindCSS | 3.4.x | 原子化CSS，响应式布局 |
| 路由管理 | React Router | 6.x | 多页面路由切换，权限路由守卫 |
| 状态管理 | Zustand | 4.x | 轻量级全局状态（用户、购物车、订单） |
| 图表可视化 | Recharts | 2.12.x | K线图、饼图、雷达图、热力图 |
| 图标系统 | Lucide React | 0.344.x | 统一风格图标组件 |
| 数据模拟 | Mock Service Worker | 2.x | 浏览器端Mock API，拦截请求 |
| 工具库 | dayjs | 1.11.x | 日期时间处理 |
| 工具库 | clsx | 2.x | 动态className组合 |
| 语言 | TypeScript | 5.x | 类型安全，开发体验增强 |

### 2.2 设计决策

- **为何选Zustand而非Redux**：系统状态以页面局部状态为主，Zustand配置极简、无模板代码，性能更优
- **为何选Recharts**：纯React实现，API声明式，与TailwindCSS样式深度兼容，支持SSR
- **Mock策略**：MSW拦截浏览器fetch，无需启动额外后端服务，所有数据逻辑真实可复现

## 3. 路由定义

| 路由路径 | 页面名称 | 访问角色 | 说明 |
|---------|---------|---------|------|
| `/login` | 登录页 | 所有 | 账号登录+角色+门店选择 |
| `/dashboard` | 老板驾驶舱 | 店长/运营总监 | 数据大屏，核心KPI总览 |
| `/ordering` | 扫码点餐 | 顾客/服务员 | H5点餐页，含估清隐藏+搭配推荐 |
| `/kds` | 后厨KDS | 厨师长/厨师 | 订单队列、智能排序、划菜出餐 |
| `/members` | 会员中心 | 店长/运营总监 | 会员列表、复购券引擎 |
| `/supply` | 供应链 | 店长/运营总监 | 智能要货、采购单、中央厨房、冷链 |
| `/trace` | 食品安全溯源 | 店长/运营总监 | 批次管理、一键锁定、溯源链路 |
| `/finance` | 财务中心 | 店长/运营总监 | 毛利核算、成本分析、预警 |
| `/settings` | 系统设置 | 运营总监 | 角色权限、门店管理 |

### 3.1 路由守卫设计

```typescript
// 权限矩阵
const PERMISSION_MAP = {
  waiter:    ['/login', '/ordering', '/kds'],
  chef:      ['/login', '/kds'],
  manager:   ['/login', '/dashboard', '/ordering', '/kds', '/members', '/supply', '/trace', '/finance'],
  director:  ['/login', '/dashboard', '/ordering', '/kds', '/members', '/supply', '/trace', '/finance', '/settings'],
} as const;
```

## 4. API接口定义（Mock实现）

### 4.1 核心类型定义

```typescript
// 门店
interface Store {
  id: string;
  name: string;
  city: string;
  area: number;       // 面积(㎡)
  staffCount: number; // 员工数
}

// 菜品
interface Dish {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;      // 库存
  cookTime: number;   // 制作时间(分钟)
  image: string;
  description: string;
  isSoldOut?: boolean;
  recommendPairs?: string[]; // 搭配推荐IDs
}

// 订单
interface Order {
  id: string;
  orderNo: string;
  storeId: string;
  tableNo: string;
  items: OrderItem[];
  status: 'pending' | 'cooking' | 'ready' | 'served' | 'completed';
  totalAmount: number;
  memberId?: string;
  createdAt: number;
  shouldServeAt: number; // 应出餐时间
}

interface OrderItem {
  dishId: string;
  dishName: string;
  quantity: number;
  price: number;
  note?: string;
  cookStartTime?: number;
  cookEndTime?: number;
}

// 会员
interface Member {
  id: string;
  name: string;
  phone: string;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalSpent: number;
  orderCount: number;
  lastOrderAt: number;
  points: number;
  coupons: Coupon[];
}

interface Coupon {
  id: string;
  name: string;
  type: 'discount' | 'amount';
  value: number;       // 折扣率或金额
  threshold: number;   // 门槛金额
  expireAt: number;
  isUsed: boolean;
}

// 供应链
interface PurchaseOrder {
  id: string;
  storeId: string;
  items: PurchaseItem[];
  status: 'draft' | 'submitted' | 'producing' | 'shipping' | 'received';
  suggestedAt: number;
  submittedAt?: number;
}

interface PurchaseItem {
  skuId: string;
  skuName: string;
  unit: string;
  suggestedQty: number;   // 建议要货量
  historyAvgQty: number;  // 历史均量
  actualQty: number;      // 实际确认量
}

// 溯源批次
interface TraceBatch {
  id: string;
  batchNo: string;
  ingredientName: string;
  supplierId: string;
  supplierName: string;
  productionDate: string;
  expireDate: string;
  qaReport: string;
  status: 'normal' | 'locked';
  affectedStores: string[];
  traceChain: TraceNode[];
}

interface TraceNode {
  stage: 'supplier' | 'kitchen' | 'logistics' | 'store';
  location: string;
  operator: string;
  timestamp: number;
  temperature?: number;
}
```

### 4.2 主要API接口

| Method | Path | 说明 |
|--------|------|------|
| POST | `/api/auth/login` | 登录鉴权 |
| GET | `/api/stats/overview` | 驾驶舱核心KPI数据 |
| GET | `/api/stats/hot-dishes` | 爆品排行数据 |
| GET | `/api/stats/store-compare` | 多店对比数据 |
| GET | `/api/dishes?storeId=` | 菜单列表（含库存状态） |
| GET | `/api/dishes/:id/recommend` | 菜品搭配推荐 |
| POST | `/api/orders` | 创建订单 |
| GET | `/api/kds/orders?storeId=` | KDS订单队列 |
| PATCH | `/api/kds/orders/:id/serve` | 划菜出餐 |
| GET | `/api/members` | 会员列表 |
| POST | `/api/members/:id/coupons/trigger` | 触发复购券发放 |
| GET | `/api/supply/suggest` | 获取智能要货建议 |
| POST | `/api/supply/purchase-orders` | 提交采购单 |
| GET | `/api/trace/batches` | 溯源批次列表 |
| POST | `/api/trace/batches/:id/lock` | 一键锁定异常批次 |
| GET | `/api/finance/margin` | 毛利核算数据 |

## 5. 前端模块分层架构

```mermaid
flowchart TD
    subgraph "页面层 Pages"
        P1["LoginPage"]
        P2["DashboardPage"]
        P3["OrderingPage"]
        P4["KDSPage"]
        P5["MembersPage"]
        P6["SupplyPage"]
        P7["TracePage"]
        P8["FinancePage"]
    end
    subgraph "组件层 Components"
        C1["数据卡片 DataCard"]
        C2["图表容器 ChartBox"]
        C3["菜品卡片 DishCard"]
        C4["KDS订单卡片 OrderCard"]
        C5["会员卡片 MemberCard"]
        C6["时间轴 Timeline"]
        C7["导航侧边栏 Sidebar"]
        C8["顶部导航 Topbar"]
        C9["权限路由 ProtectedRoute"]
        C10["预警通知 AlertToast"]
    end
    subgraph "逻辑层 Hooks & Store"
        H1["useAuth 用户鉴权"]
        H2["useOrders 订单管理"]
        H3["useDashboard 数据聚合"]
        H4["useRealtime 实时刷新"]
        S1["authStore"]
        S2["cartStore"]
        S3["orderStore"]
    end
    subgraph "基础设施层"
        U1["request HTTP封装"]
        U2["formatters 格式化"]
        U3["constants 常量"]
        U4["mock 数据工厂"]
    end
    P1 & P2 & P3 & P4 & P5 & P6 & P7 & P8 --> C1 & C2 & C3 & C4 & C5 & C6 & C7 & C8 & C9 & C10
    C1 & C2 & C3 & C4 & C5 & C6 --> H1 & H2 & H3 & H4 & S1 & S2 & S3
    H1 & H2 & H3 & H4 --> U1 & U2 & U3 & U4
```

## 6. 数据模型与Mock数据

### 6.1 实体关系图

```mermaid
erDiagram
    STORE ||--o{ ORDER : "接收"
    STORE ||--o{ PURCHASE_ORDER : "发起"
    STORE ||--o{ DISH_STOCK : "持有"
    MEMBER ||--o{ ORDER : "下单"
    MEMBER ||--o{ COUPON : "拥有"
    ORDER ||--|{ ORDER_ITEM : "包含"
    DISH ||--o{ ORDER_ITEM : "映射"
    DISH ||--o{ DISH_STOCK : "库存化"
    CENTRAL_KITCHEN ||--o{ PURCHASE_ORDER : "处理"
    TRACE_BATCH ||--o{ TRACE_NODE : "包含"
    TRACE_BATCH }o--o{ STORE : "影响"

    STORE {
        string id PK
        string name
        string city
        number area
        number staffCount
    }
    DISH {
        string id PK
        string name
        string category
        number price
        number cookTime
    }
    DISH_STOCK {
        string id PK
        string storeId FK
        string dishId FK
        number quantity
    }
    ORDER {
        string id PK
        string storeId FK
        string memberId FK
        string status
        number totalAmount
    }
    MEMBER {
        string id PK
        string name
        string level
        number totalSpent
    }
    COUPON {
        string id PK
        string memberId FK
        string type
        number value
    }
    PURCHASE_ORDER {
        string id PK
        string storeId FK
        string status
    }
    TRACE_BATCH {
        string id PK
        string batchNo
        string status
    }
```

### 6.2 Mock数据生成策略

- **门店数据**：预置12家门店，覆盖一线/新一线城市，面积80-350㎡，员工12-45人
- **菜品数据**：80+SKU，含招牌菜/主食/汤品/饮品/小吃5大类，搭配推荐关联规则
- **订单数据**：动态生成今日50-200单/店，下单时间按午晚高峰正态分布
- **会员数据**：3000+会员，消费频次按幂律分布，20%客户贡献80%营收
- **溯源批次**：30+食材批次，含2个模拟异常批次用于演示一键锁定

## 7. 关键业务算法

### 7.1 KDS智能排序算法

```
PriorityScore = (1 / RemainingTime) × W1
              + IsSameTable × W2
              + DishCookTime × W3
              + OrderVIPLevel × W4

其中：
- W1=0.4 （剩余出餐时间越短，优先级越高）
- W2=0.25（同一桌菜品倾向同步出餐）
- W3=0.2 （制作时间长的优先启动）
- W4=0.15（高级别会员订单优先）
```

### 7.2 智能要货计算模型

```
SuggestedQty = (AvgSales7d × TrendFactor + SafetyStock) × LossCoefficient
             - CurrentStock
             + PendingReceivedQty

其中：
- TrendFactor：基于近14天趋势的修正系数（0.85~1.2）
- SafetyStock：安全库存=日均销量×1.5
- LossCoefficient：品类损耗系数（叶菜1.2，冻品1.05，干货1.02）
```

### 7.3 复购券触发引擎规则

| 触发条件 | 券类型 | 面额 | 门槛 |
|---------|--------|------|------|
| 连续7天未下单+历史订单≥3 | 满减券 | 20元 | 满80元 |
| 连续14天未下单+历史订单≥5 | 折扣券 | 8折 | 满100元 |
| 累计消费满2000元/月 | 无门槛券 | 30元 | 无 |
| 生日前3天+等级≥银卡 | 生日券 | 50元+赠菜 | 满150元 |
