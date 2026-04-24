# 爱宝贝儿后台管理系统 - 后端联调文档

## 1. 项目概述

本文档旨在为前端与后端的联调提供详细的指导，包括前端页面的修改内容、API调用路径、数据结构以及联调注意事项。

## 2. 技术栈

- **前端**：Vue 3 + Composition API + Element Plus + Axios
- **后端**：基于Node.js的RESTful API
- **API前缀**：`/api/admin`
- **基础URL**：`http://localhost:8080`

## 3. 已修改的页面

### 3.1 商品管理模块

#### 3.1.1 ProductList.vue
- **功能**：商品列表展示、搜索筛选、状态管理
- **API调用**：
  - GET `/api/admin/products` - 获取商品列表
  - PUT `/api/admin/products/{id}` - 更新商品状态
  - DELETE `/api/admin/products/{id}` - 删除商品

#### 3.1.2 CategoryList.vue
- **功能**：商品分类管理
- **API调用**：
  - GET `/api/admin/categories` - 获取分类列表
  - POST `/api/admin/categories` - 添加分类
  - PUT `/api/admin/categories/{id}` - 更新分类
  - DELETE `/api/admin/categories/{id}` - 删除分类

#### 3.1.3 HotProducts.vue
- **功能**：热门商品管理
- **API调用**：
  - GET `/api/admin/products` - 获取商品列表
  - PUT `/api/admin/products/{id}` - 更新商品状态
  - DELETE `/api/admin/products/{id}` - 删除商品

#### 3.1.4 SeckillManagement.vue
- **功能**：秒杀商品管理
- **API调用**：
  - GET `/api/admin/products` - 获取商品列表
  - POST `/api/admin/products` - 添加商品
  - PUT `/api/admin/products/{id}` - 更新商品
  - DELETE `/api/admin/products/{id}` - 删除商品

#### 3.1.5 StockManagement.vue
- **功能**：库存管理
- **API调用**：
  - GET `/api/admin/products` - 获取商品列表
  - PUT `/api/admin/products/{id}` - 更新商品库存

### 3.2 会员管理模块

#### 3.2.1 MemberList.vue
- **功能**：会员列表管理
- **API调用**：
  - GET `/api/admin/members` - 获取会员列表
  - PUT `/api/admin/members/{id}` - 更新会员信息

#### 3.2.2 PointExchange.vue
- **功能**：积分兑换管理
- **API调用**：
  - GET `/api/admin/point-exchange/stats` - 获取兑换统计
  - GET `/api/admin/point-exchange/records` - 获取兑换记录
  - GET `/api/admin/gifts` - 获取礼品列表
  - POST `/api/admin/gifts` - 添加礼品
  - PUT `/api/admin/gifts/{id}` - 更新礼品
  - DELETE `/api/admin/gifts/{id}` - 删除礼品
  - PUT `/api/admin/point-exchange/records/{id}/complete` - 完成兑换

#### 3.2.3 PointManagement.vue
- **功能**：积分管理
- **API调用**：
  - GET `/api/admin/points/stats` - 获取积分统计
  - GET `/api/admin/points/settings` - 获取积分设置
  - PUT `/api/admin/points/settings` - 更新积分设置
  - GET `/api/admin/points/records` - 获取积分记录

#### 3.2.4 RechargeManagement.vue
- **功能**：充值管理
- **API调用**：
  - GET `/api/admin/recharge/stats` - 获取充值统计
  - GET `/api/admin/recharge/records` - 获取充值记录
  - PUT `/api/admin/recharge/records/{id}/cancel` - 取消充值

#### 3.2.5 SignInManagement.vue
- **功能**：签到管理
- **API调用**：
  - GET `/api/admin/signin/stats` - 获取签到统计
  - GET `/api/admin/signin/settings` - 获取签到设置
  - PUT `/api/admin/signin/settings` - 更新签到设置
  - GET `/api/admin/signin/records` - 获取签到记录

### 3.3 订单管理模块

#### 3.3.1 OrderList.vue
- **功能**：订单管理、退款管理
- **API调用**：
  - GET `/api/admin/orders` - 获取订单列表
  - PUT `/api/admin/orders/{id}/ship` - 确认自提
  - PUT `/api/admin/orders/{id}/cancel` - 取消订单
  - PUT `/api/admin/orders/{id}/complete` - 确认完成订单

## 4. 数据结构

### 4.1 商品数据结构

```typescript
interface Product {
  id: number;          // 商品ID
  name: string;        // 商品名称
  category: string;     // 商品分类
  image: string;        // 商品图片URL
  images: string;       // 商品图片列表（JSON字符串）
  price: number;        // 商品价格
  originalPrice: number; // 原价
  stock: number;        // 库存
  sales: number;        // 销量
  status: string;       // 状态：'active' 或 'inactive'
  isSeckill: boolean;    // 是否秒杀
  seckillPrice?: number;  // 秒杀价格
  seckillStock?: number;  // 秒杀库存
  spec: string;        // 商品规格
  description: string;   // 商品描述
  detailImages: string;  // 详情图片（JSON字符串）
  packages: string;      // 商品套餐（JSON字符串）
  createTime: string;    // 创建时间
  updateTime: string;    // 更新时间
}
```

### 4.2 分类数据结构

```typescript
interface Category {
  id: number;          // 分类ID
  name: string;        // 分类名称
  value: string;       // 分类值
  sort: number;        // 排序
  createTime: string;    // 创建时间
}
```

### 4.3 会员数据结构

```typescript
interface Member {
  id: number;          // 会员ID
  username: string;     // 用户名
  nickname: string;     // 昵称
  phone: string;        // 手机号
  vipLevel: string;     // VIP等级
  points: number;       // 积分
  balance: number;      // 余额
  status: string;       // 状态：'active' 或 'inactive'
  createTime: string;    // 创建时间
  lastLoginTime: string; // 最后登录时间
  avatar: string;       // 头像
}
```

### 4.4 订单数据结构

```typescript
interface Order {
  id: number;          // 订单ID
  orderNo: string;      // 订单号
  userName: string;     // 用户姓名
  userPhone: string;    // 用户手机号
  products: Array<{
    id: number;
    name: string;
    quantity: number;
    price?: number;
  }>;                  // 商品列表
  totalAmount: number;   // 订单总金额
  discount: number;      // 优惠金额
  status: string;       // 订单状态：'pending', 'unshipped', 'shipped', 'completed', 'cancelled', 'refunding', 'refunded'
  refundInfo?: {
    refundReason: string;
    refundAmount: number;
    refundTime: string;
    refundStatus: string;
    refundNotes: string;
  };                    // 退款信息（可选）
  pickupInfo?: {
    pickupMethod: string;
    pickupLocation: string;
    pickupTime: string;
    remarks: string;
  };                    // 自提信息（可选）
  createdAt: string;     // 创建时间
  updatedAt: string;     // 更新时间
}
```

## 5. 联调注意事项

### 5.1 API调用格式

- **请求方法**：遵循RESTful规范，GET/POST/PUT/DELETE
- **请求参数**：查询参数使用URL查询字符串，请求体使用JSON格式
- **响应格式**：统一为JSON格式，包含code、message、data字段
  ```json
  {
    "code": 200,
    "message": "操作成功",
    "data": {
      "list": [],
      "total": 100,
      "page": 1,
      "pageSize": 20
    }
  }
  ```

### 5.2 错误处理

- **前端**：统一处理API错误，显示友好的错误提示
- **后端**：返回标准的错误码和错误信息
  | 错误码 | 描述 |
  | --- | --- |
  | 200 | 成功 |
  | 400 | 请求参数错误 |
  | 401 | 未授权 |
  | 403 | 禁止访问 |
  | 404 | 资源不存在 |
  | 500 | 服务器内部错误 |

### 5.3 认证信息

- **登录账号**：admin
- **登录密码**：admin123
- **认证方式**：预留JWT但使用模拟token
- **请求头**：不需要Authorization头（模拟token，方便调试）

### 5.4 测试数据

- **分类数据**：9个分类（全部、奶粉、尿裤、服装、玩具、喂养、护理、营养、出行）
- **商品数据**：16个商品，覆盖所有分类

## 6. 调试建议

1. **使用Postman**：先通过Postman测试API接口是否正常
2. **开启前端调试**：使用浏览器开发者工具查看网络请求
3. **查看后端日志**：了解API调用情况和错误信息
4. **数据一致性**：确保前端发送的数据格式与后端要求一致
5. **错误处理**：测试各种错误场景，确保前端能正确处理

## 7. 联系方式

如有任何问题，请联系后端开发人员：
- **姓名**：XXX
- **邮箱**：XXX@example.com
- **电话**：XXX-XXXX-XXXX

---

**文档版本**：v1.0.0
**更新时间**：2026-01-30
**编写人**：前端开发团队