<template>
  <div class="app-container">
    <!-- 侧边栏 -->
    <el-aside
      :width="sidebarCollapsed ? '64px' : '200px'"
      class="sidebar"
      :style="{ width: sidebarCollapsed ? '64px' : '200px' }"
    >
      <div class="sidebar-header">
        <div class="logo" :class="{ 'collapsed': sidebarCollapsed }">
          <h1>爱宝贝儿</h1>
          <p v-if="!sidebarCollapsed">后台管理系统</p>
        </div>
        <el-button
          class="collapse-btn"
          type="text"
          @click="toggleSidebar"
          :icon="sidebarCollapsed ? 'ArrowRight' : 'ArrowLeft'"
        />
      </div>
      <el-menu
        :default-active="activeMenu"
        class="sidebar-menu"
        @select="handleMenuSelect"
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409EFF"
        :collapse-transition="false"
        :sub-menu-close-delay="0"
        :sub-menu-open-delay="0"
        :collapse="sidebarCollapsed"
      >
        <el-menu-item index="dashboard">
          <el-icon><House /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-sub-menu index="products">
          <template #title>
            <el-icon><Goods /></el-icon>
            <span>商品管理</span>
          </template>
          <el-menu-item index="product-list">商品列表</el-menu-item>
          <el-menu-item index="categories">分类管理</el-menu-item>
          <el-menu-item index="product-seckill">秒杀管理</el-menu-item>
          <el-menu-item index="product-hot">爆款推荐</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="orders">
          <template #title>
            <el-icon><ShoppingCart /></el-icon>
            <span>订单管理</span>
          </template>
          <el-menu-item index="order-list">订单列表</el-menu-item>
          <el-menu-item index="order-refund">退款管理</el-menu-item>
          <el-menu-item index="order-stats">订单统计</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="services">
          <template #title>
            <el-icon><Ticket /></el-icon>
            <span>服务管理</span>
          </template>
          <el-menu-item index="service-list">服务列表</el-menu-item>
          <el-menu-item index="service-type">服务类型</el-menu-item>
          <el-menu-item index="service-booking">预约管理</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="marketing">
          <template #title>
            <el-icon><Present /></el-icon>
            <span>营销管理</span>
          </template>
          <el-menu-item index="points-gifts">积分礼品</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="members">
          <template #title>
            <el-icon><User /></el-icon>
            <span>会员管理</span>
          </template>
          <el-menu-item index="member-list">会员列表</el-menu-item>
          <el-menu-item index="member-recharge">充值管理</el-menu-item>
          <el-menu-item index="member-signin">签到管理</el-menu-item>
          <el-menu-item index="member-point">积分管理</el-menu-item>
          <el-menu-item index="member-exchange">积分兑换</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统设置</span>
          </template>
          <el-menu-item index="user-management">用户管理</el-menu-item>
          <el-menu-item index="user-setting">用户设置</el-menu-item>
          <el-menu-item index="basic-setting">基本设置</el-menu-item>
          <el-menu-item index="logs">操作日志</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="personal">
          <template #title>
            <el-icon><UserFilled /></el-icon>
            <span>个人中心</span>
          </template>
          <el-menu-item index="personal-info">个人信息</el-menu-item>
          <el-menu-item index="personal-favorites">我的收藏</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航栏 -->
      <div class="top-nav">
        <div class="nav-left">
          <h2>{{ currentTitle }}</h2>
        </div>
        <div class="nav-right">
          <div class="user-info">
            <span class="user-name">{{ userName }}</span>
            <el-dropdown>
              <el-button type="text" class="user-avatar">
                <el-icon><UserFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人信息</el-dropdown-item>
                  <el-dropdown-item>修改密码</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="content-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  House,
  Goods,
  ShoppingCart,
  User,
  Ticket,
  Present,
  Setting,
  ShoppingBag,
  UserFilled,
  Service,
  DataAnalysis,
  PieChart,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RefreshLeft,
  TrendCharts
} from '@element-plus/icons-vue'

// 响应式数据
const activeMenu = ref('dashboard')
const userName = ref('管理员')
const sidebarCollapsed = ref(false)
const router = useRouter()
const route = useRoute()

// 计算属性：当前页面标题
const currentTitle = computed(() => {
  const titleMap = {
    '/': '仪表盘',
    '/products/list': '商品列表',
    '/products/category': '商品分类',
    '/products/stock': '库存管理',
    '/products/seckill': '秒杀管理',
    '/products/hot-products': '爆款推荐',
    '/orders/list': '订单列表',
    '/orders/refund': '退款管理',
    '/orders/statistics': '订单统计',
    '/services/list': '服务列表',
    '/services/type': '服务类型',
    '/services/booking': '预约管理',
    '/marketing/points-gifts': '积分礼品',
    '/members/list': '会员列表',
    '/members/recharge': '充值管理',
    '/members/signin': '签到管理',
    '/members/point': '积分管理',
    '/members/point-exchange': '积分兑换',
    '/system/user-management': '用户管理',
    '/system/user-setting': '用户设置',
    '/system/basic-setting': '基本设置',
    '/system/logs': '操作日志',
    '/personal/info': '个人信息',
    '/personal/favorites': '我的收藏'
  }
  return titleMap[route.path] || '仪表盘'
})

// 生命周期
onMounted(() => {
  // 初始化数据
  console.log('应用初始化')
})

// 监听路由变化
watch(() => route.path, (newPath) => {
  // 根据路由路径更新激活的菜单项
  const pathMap = {
    '/': 'dashboard',
    '/products/list': 'product-list',
    '/products/category': 'categories',
    '/products/stock': 'categories',
    '/products/seckill': 'product-seckill',
    '/products/hot-products': 'product-hot',
    '/orders/list': 'order-list',
    '/orders/refund': 'order-refund',
    '/orders/statistics': 'order-stats',
    '/services/list': 'service-list',
    '/services/type': 'service-type',
    '/services/booking': 'service-booking',
    '/marketing/points-gifts': 'points-gifts',
    '/members/list': 'member-list',
    '/members/recharge': 'member-recharge',
    '/members/signin': 'member-signin',
    '/members/point': 'member-point',
    '/members/point-exchange': 'member-exchange',
    '/system/user-management': 'user-management',
    '/system/user-setting': 'user-setting',
    '/system/basic-setting': 'basic-setting',
    '/system/logs': 'logs',
    '/personal/info': 'personal-info',
    '/personal/favorites': 'personal-favorites'
  }
  activeMenu.value = pathMap[newPath] || 'dashboard'
})

// 方法
const handleMenuSelect = (key, keyPath) => {
  // 确保key是字符串
  const menuKey = typeof key === 'string' ? key : String(key)
  activeMenu.value = menuKey
  // 路由跳转逻辑
  const routeMap = {
    'dashboard': '/',
    'product-list': '/products/list',
    'categories': '/products/category',
    'product-seckill': '/products/seckill',
    'product-hot': '/products/hot-products',
    'product-add': '/products/list',
    'product-packages': '/products/list',
    'order-list': '/orders/list',
    'order-refund': '/orders/refund',
    'order-stats': '/orders/statistics',
    'service-list': '/services/list',
    'service-type': '/services/type',
    'service-booking': '/services/booking',
    'points-gifts': '/marketing/points-gifts',
    'member-list': '/members/list',
    'member-recharge': '/members/recharge',
    'member-signin': '/members/signin',
    'member-point': '/members/point',
    'member-exchange': '/members/point-exchange',
    'user-management': '/system/user-management',
    'user-setting': '/system/user-setting',
    'basic-setting': '/system/basic-setting',
    'logs': '/system/logs',
    'personal-info': '/personal/info',
    'personal-favorites': '/personal/favorites'
  }
  
  if (routeMap[menuKey]) {
    router.push(routeMap[menuKey])
  }
}

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const handleLogout = () => {
  // 退出登录逻辑
  console.log('退出登录')
}
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  background-color: #f5f5f5;
}

/* 应用容器 */
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  overflow: hidden;
}

/* 侧边栏 */
.sidebar {
  width: 200px;
  height: 100%;
  background-color: #001529;
  color: white;
  transition: all 0.3s ease;
  flex-shrink: 0;
  will-change: width;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #002140;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  text-align: center;
  transition: all 0.3s ease;
}

.logo.collapsed {
  text-align: center;
}

.logo h1 {
  font-size: 18px;
  font-weight: bold;
  margin: 0 0 5px 0;
  color: white;
}

.logo p {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.logo.collapsed h1 {
  font-size: 16px;
}

.logo.collapsed p {
  display: none;
}

.collapse-btn {
  color: white;
  font-size: 16px;
}

.sidebar-menu {
  margin-top: 20px;
}

.sidebar-menu .el-menu-item {
  height: 48px;
  line-height: 48px;
  margin: 0 10px;
  border-radius: 4px;
  transition: all 0.3s ease;
  will-change: transform;
}

.sidebar-menu .el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
}

.sidebar-menu .el-menu-item.is-active {
  background-color: rgba(64, 158, 255, 0.2);
  transform: translateX(4px);
}

.sidebar-menu .el-sub-menu__title {
  height: 48px;
  line-height: 48px;
  margin: 0 10px;
  border-radius: 4px;
  transition: all 0.3s ease;
  will-change: transform;
}

.sidebar-menu .el-sub-menu__title:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateX(2px);
}

.sidebar-menu .el-sub-menu__title.is-active {
  background-color: rgba(64, 158, 255, 0.2);
  transform: translateX(4px);
}

.sidebar-menu .el-sub-menu .el-menu {
  background-color: #001529;
}

.sidebar-menu .el-sub-menu .el-menu-item {
  margin: 0 20px;
  padding-left: 20px;
}

/* 主内容区 */
.main-content {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: #f5f5f5;
}

/* 顶部导航栏 */
.top-nav {
  height: 60px;
  background-color: white;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

.nav-left h2 {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.user-avatar {
  font-size: 20px;
}

/* 内容区域 */
.content-wrapper {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

/* 路由过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
