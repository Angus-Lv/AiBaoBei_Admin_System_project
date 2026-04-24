import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
// src/main.ts
import axios from 'axios'

// 配置API基础URL
axios.defaults.baseURL = 'http://localhost:8080' // 根据后端实际地址修改
axios.defaults.headers.common['Content-Type'] = 'application/json'

// 配置请求拦截器（可选，用于添加认证token）
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
// 路由配置
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('./views/Home.vue'),
      meta: { title: '首页仪表盘' }
    },
    {
      path: '/products/list',
      name: 'productList',
      component: () => import('./views/products/ProductList.vue'),
      meta: { title: '商品列表' }
    },
    {
      path: '/products/category',
      name: 'categoryList',
      component: () => import('./views/products/CategoryList.vue'),
      meta: { title: '商品分类' }
    },
    {
      path: '/products/stock',
      name: 'stockManagement',
      component: () => import('./views/products/StockManagement.vue'),
      meta: { title: '库存管理' }
    },
    {
      path: '/products/seckill',
      name: 'seckillManagement',
      component: () => import('./views/products/SeckillManagement.vue'),
      meta: { title: '秒杀管理' }
    },
    {
      path: '/products/hot-products',
      name: 'hotProducts',
      component: () => import('./views/products/HotProducts.vue'),
      meta: { title: '爆款推荐' }
    },

    {
      path: '/orders/list',
      name: 'orderList',
      component: () => import('./views/orders/OrderList.vue'),
      meta: { title: '订单列表' }
    },
    {
      path: '/orders/refund',
      name: 'refundManagement',
      component: () => import('./views/orders/RefundManagement.vue'),
      meta: { title: '退款管理' }
    },
    {
      path: '/orders/statistics',
      name: 'orderStatistics',
      component: () => import('./views/orders/OrderStatistics.vue'),
      meta: { title: '订单统计' }
    },
    {
      path: '/services/list',
      name: 'serviceList',
      component: () => import('./views/services/ServiceList.vue'),
      meta: { title: '服务列表' }
    },
    {
      path: '/services/type',
      name: 'serviceType',
      component: () => import('./views/services/ServiceType.vue'),
      meta: { title: '服务类型' }
    },
    {
      path: '/services/booking',
      name: 'serviceBooking',
      component: () => import('./views/services/ServiceBooking.vue'),
      meta: { title: '预约管理' }
    },

    {
      path: '/marketing/points-gifts',
      name: 'pointsGifts',
      component: () => import('./views/marketing/PointsGifts.vue'),
      meta: { title: '积分礼品' }
    },

    {
      path: '/system/user-setting',
      name: 'userSetting',
      component: () => import('./views/system/UserSetting.vue'),
      meta: { title: '用户设置' }
    },
    {
      path: '/system/basic-setting',
      name: 'basicSetting',
      component: () => import('./views/system/BasicSetting.vue'),
      meta: { title: '基本设置' }
    },
    {
      path: '/system/logs',
      name: 'logs',
      component: () => import('./views/system/Logs.vue'),
      meta: { title: '操作日志' }
    },
    {
      path: '/personal/info',
      name: 'personalInfo',
      component: () => import('./views/personal/PersonalInfo.vue'),
      meta: { title: '个人信息' }
    },
    {
      path: '/personal/favorites',
      name: 'personalFavorites',
      component: () => import('./views/personal/PersonalFavorites.vue'),
      meta: { title: '我的收藏' }
    },

    // 用户管理
    {
      path: '/system/user-management',
      name: 'userManagement',
      component: () => import('./views/system/UserManagement.vue'),
      meta: { title: '用户管理' }
    },

    // 会员管理
    {
      path: '/members/list',
      name: 'memberList',
      component: () => import('./views/members/MemberList.vue'),
      meta: { title: '会员列表' }
    },
    {
      path: '/members/recharge',
      name: 'rechargeManagement',
      component: () => import('./views/members/RechargeManagement.vue'),
      meta: { title: '充值管理' }
    },
    {
      path: '/members/signin',
      name: 'signinManagement',
      component: () => import('./views/members/SignInManagement.vue'),
      meta: { title: '签到管理' }
    },
    {
      path: '/members/point',
      name: 'pointManagement',
      component: () => import('./views/members/PointManagement.vue'),
      meta: { title: '积分管理' }
    },
    {
      path: '/members/point-exchange',
      name: 'pointExchange',
      component: () => import('./views/members/PointExchange.vue'),
      meta: { title: '积分兑换' }
    }
  ]
})

// Pinia状态管理
const pinia = createPinia()

const app = createApp(App)
app.use(ElementPlus, {
  locale: zhCn
})
app.use(router)
app.use(pinia)
app.mount('#app')
