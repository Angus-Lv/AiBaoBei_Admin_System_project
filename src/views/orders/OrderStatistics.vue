<template>
  <div class="order-statistics-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>订单统计</h2>
            <span class="header-subtitle">数据统计与分析</span>
          </div>
          <el-button type="primary" @click="handleRefresh" :icon="Refresh">
            刷新
          </el-button>
        </div>
      </template>
      
      <!-- 时间范围选择 -->
      <div class="time-range-section">
        <el-radio-group v-model="timeRange" @change="handleTimeRangeChange">
          <el-radio-button label="today">今日</el-radio-button>
          <el-radio-button label="week">本周</el-radio-button>
          <el-radio-button label="month">本月</el-radio-button>
          <el-radio-button label="custom">自定义</el-radio-button>
        </el-radio-group>
        <el-date-picker
          v-model="customDateRange"
          v-if="timeRange === 'custom'"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 300px; margin-left: 16px"
          unlink-panels
          @change="handleCustomDateChange"
        />
      </div>
      
      <!-- 统计卡片 -->
      <div class="statistics-cards">
        <div class="stat-card">
          <div class="stat-icon order-icon">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总订单数</div>
            <div class="stat-value">{{ statistics.totalOrders }}</div>
            <div v-if="getTrendValue(statistics.orderTrend) !== null" class="stat-trend" :class="{ up: getTrendValue(statistics.orderTrend) >= 0, down: getTrendValue(statistics.orderTrend) < 0 }">
              <el-icon v-if="getTrendValue(statistics.orderTrend) >= 0"><Top /></el-icon>
              <el-icon v-else><Bottom /></el-icon>
              {{ Math.abs(getTrendValue(statistics.orderTrend)) }}%
            </div>
            <div v-else class="stat-trend">--</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon amount-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总销售额</div>
            <div class="stat-value">¥{{ statistics.totalAmount }}</div>
            <div v-if="getTrendValue(statistics.amountTrend) !== null" class="stat-trend" :class="{ up: getTrendValue(statistics.amountTrend) >= 0, down: getTrendValue(statistics.amountTrend) < 0 }">
              <el-icon v-if="getTrendValue(statistics.amountTrend) >= 0"><Top /></el-icon>
              <el-icon v-else><Bottom /></el-icon>
              {{ Math.abs(getTrendValue(statistics.amountTrend)) }}%
            </div>
            <div v-else class="stat-trend">--</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon completed-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">已完成订单</div>
            <div class="stat-value">{{ statistics.completedOrders }}</div>
            <div class="stat-rate">
              完成率 {{ statistics.completionRate }}%
            </div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon refund-icon">
            <el-icon><RefreshLeft /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">退款订单</div>
            <div class="stat-value">{{ statistics.refundOrders }}</div>
            <div class="stat-rate">
              退款率 {{ statistics.refundRate }}%
            </div>
          </div>
        </div>
      </div>
      
      <!-- 图表区域 -->
      <div class="charts-section">
        <el-row :gutter="24">
          <el-col :span="16">
            <div class="chart-card">
              <div class="chart-header">
                <h3>订单趋势</h3>
                <el-radio-group v-model="chartType" size="small">
                  <el-radio-button label="amount">销售额</el-radio-button>
                  <el-radio-button label="count">订单数</el-radio-button>
                </el-radio-group>
              </div>
              <div ref="trendChartRef" class="trend-chart"></div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="chart-card">
              <div class="chart-header">
                <h3>订单状态分布</h3>
              </div>
              <div ref="statusChartRef" class="status-chart"></div>
            </div>
          </el-col>
        </el-row>
      </div>
      
      <!-- 订单列表 -->
      <div class="recent-orders-section">
        <div class="section-header">
          <h3>最近订单</h3>
          <el-button type="primary" link @click="handleViewAllOrders">
            查看全部
          </el-button>
        </div>
        <el-table
          v-loading="loading"
          :data="recentOrders"
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '12px 0' }"
          stripe
        >
          <el-table-column type="index" label="#" width="60" align="center" />
          <el-table-column prop="orderNo" label="订单号" min-width="180">
            <template #default="scope">
              <el-tag type="info" effect="plain" size="small">
                {{ scope.row.orderNo }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="userName" label="用户" width="120" />
          <el-table-column label="商品信息" min-width="200">
            <template #default="scope">
              <div class="product-info">
                <div v-for="(item, index) in scope.row.products" :key="index" class="product-item">
                  <span class="product-name">{{ item.name }}</span>
                  <el-tag size="small" type="info" plain class="product-quantity">
                    ×{{ item.quantity }}
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="totalAmount" label="订单金额" width="120" align="right">
            <template #default="scope">
              <div class="order-price">¥{{ scope.row.totalAmount }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="订单状态" width="110" align="center">
            <template #default="scope">
              <el-tag
                :type="statusTypeMap[scope.row.status]"
                size="default"
                effect="dark"
              >
                {{ statusMap[scope.row.status] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="下单时间" width="170" align="center">
            <template #default="scope">
              {{ formatDate(scope.row.createTime) }}
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  Refresh,
  ShoppingCart,
  Money,
  CircleCheck,
  RefreshLeft,
  Top,
  Bottom
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

/**
 * 订单统计页面组件
 * 功能：订单数据统计与分析、趋势图表、状态分布、最近订单展示
 */

// 路由
const router = useRouter()
const route = useRoute()

// 响应式数据
const timeRange = ref('today') // 时间范围：today, week, month, custom
const customDateRange = ref([]) // 自定义日期范围
const chartType = ref('amount') // 图表类型：amount(销售额), count(订单数)
const loading = ref(false) // 加载状态
const trendChartRef = ref(null) // 趋势图表容器引用
const statusChartRef = ref(null) // 状态分布图表容器引用

// 状态映射
const statusMap = {
  'pending': '待付款',
  'unshipped': '待自提',
  'shipped': '待确认自提',
  'completed': '已完成',
  'cancelled': '已取消',
  'refunding': '退款中',
  'refunded': '已退款'
}

const statusTypeMap = {
  'pending': 'info',
  'unshipped': 'success',
  'shipped': 'warning',
  'completed': 'success',
  'cancelled': 'danger',
  'refunding': 'warning',
  'refunded': 'danger'
}

/**
 * 后端需要实现的统计数据结构
 * {
 *   totalOrders: number;      // 总订单数
 *   totalAmount: number;      // 总销售额
 *   completedOrders: number;   // 已完成订单数
 *   refundOrders: number;      // 退款订单数
 *   orderTrend: number;        // 订单趋势（百分比）
 *   amountTrend: number;       // 销售额趋势（百分比）
 *   completionRate: number;     // 订单完成率（百分比）
 *   refundRate: number;        // 退款率（百分比）
 * }
 */

// 统计数据
const statistics = ref({
  totalOrders: 0,
  totalAmount: 0,
  completedOrders: 0,
  refundOrders: 0,
  orderTrend: 0,
  amountTrend: 0,
  completionRate: 0,
  refundRate: 0
})

// 订单状态分布数据
const statusDistribution = ref([])

/**
 * 后端需要实现的订单数据结构（用于最近订单）
 * {
 *   id: number;          // 订单ID
 *   orderNo: string;      // 订单号
 *   userName: string;     // 用户姓名
 *   products: Array;      // 商品列表
 *   totalAmount: number;   // 订单总金额
 *   status: string;       // 订单状态
 *   createdAt: Date;      // 创建时间
 * }
 */

// 最近订单数据（从后端获取）
const recentOrders = ref([])

// 监听路由变化，确保页面在路由切换后能正常加载
watch(() => route.path, () => {
  nextTick(() => {
    initCharts()
  })
})

// 监听图表类型变化，切换图表数据
watch(chartType, () => {
  nextTick(() => {
    initTrendChart()
  })
})

// 生命周期
onMounted(async () => {
  await updateStatistics()
  initCharts()
})

// 组件卸载前清理资源
onBeforeUnmount(() => {
  // 清理图表容器，防止内存泄漏
  if (trendChartRef.value) {
    while (trendChartRef.value.firstChild) {
      trendChartRef.value.removeChild(trendChartRef.value.firstChild)
    }
  }
  if (statusChartRef.value) {
    while (statusChartRef.value.firstChild) {
      statusChartRef.value.removeChild(statusChartRef.value.firstChild)
    }
  }
  console.log('订单统计组件卸载')
})

/**
 * 时间范围变化处理
 * 功能：当时间范围改变时更新统计数据和图表
 */
const handleTimeRangeChange = async () => {
  if (timeRange.value === 'custom') {
    if (!customDateRange.value || customDateRange.value.length < 2) {
      return
    }
  }
  await updateStatistics()
  updateCharts()
}

/**
 * 自定义日期变化处理
 * 功能：当自定义日期范围改变时更新统计数据和图表
 */
const handleCustomDateChange = async () => {
  await updateStatistics()
  updateCharts()
}

/**
 * 刷新数据
 * 功能：重置时间范围并刷新统计数据
 */
const handleRefresh = async () => {
  timeRange.value = 'today'
  customDateRange.value = []
  await updateStatistics()
  updateCharts()
  ElMessage.success('数据已刷新')
}

/**
 * 查看全部订单
 * 功能：跳转到订单列表页面
 */
const handleViewAllOrders = () => {
  router.push('/orders/list')
}

/**
 * 更新统计数据
 * 功能：根据选择的时间范围获取统计数据
 */
const updateStatistics = async () => {
  loading.value = true
  try {
    // 构建时间范围参数
    const params = {
      timeRange: timeRange.value
    }
    
    // 如果是自定义时间范围，添加日期参数
    if (timeRange.value === 'custom' && customDateRange.value && customDateRange.value.length === 2) {
      // 将Date对象转换为YYYY-MM-DD格式的字符串
      const startDate = customDateRange.value[0]
      const endDate = customDateRange.value[1]
      params.startDate = formatDateStr(startDate)
      params.endDate = formatDateStr(endDate)
    }
    
    // 获取订单统计数据（根据时间范围）
    const statisticsResponse = await axios.get('/api/admin/orders/statistics', { params })
    const statisticsData = statisticsResponse.data.data
    
    // 调试日志：检查后端返回的数据
    console.log('订单统计数据:', statisticsData)
    
    // 更新统计数据（直接使用后端返回的计算结果）
    statistics.value = {
      ...statistics.value,
      totalOrders: statisticsData.totalOrders || 0,
      totalAmount: statisticsData.totalAmount || 0,
      completedOrders: statisticsData.completedOrders || 0,
      refundOrders: statisticsData.refundOrders || 0,
      amountTrend: statisticsData.amountTrend || [],
      orderTrend: statisticsData.orderTrend || [],
      completionRate: statisticsData.completionRate || 0,
      refundRate: statisticsData.refundRate || 0
    }
    
    // 获取订单状态分布（根据时间范围）
    if (statisticsData.orderStatusDistribution) {
      statusDistribution.value = statisticsData.orderStatusDistribution
    } else {
      const statusDistributionResponse = await axios.get('/api/admin/orders/status-distribution', { params })
      statusDistribution.value = statusDistributionResponse.data.data || []
    }
    
    // 获取最近订单数据
    if (statisticsData.recentOrders) {
      recentOrders.value = statisticsData.recentOrders
    } else {
      const salesResponse = await axios.get('/api/admin/statistics/sales', { params })
      recentOrders.value = salesResponse.data.data.recentOrders || []
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 初始化图表
 * 功能：初始化所有图表
 */
const initCharts = () => {
  nextTick(() => {
    initTrendChart()
    initStatusChart()
  })
}

/**
 * 初始化趋势图表
 * 功能：绘制订单趋势图表
 */
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  // 清除旧的canvas元素
  while (trendChartRef.value.firstChild) {
    trendChartRef.value.removeChild(trendChartRef.value.firstChild)
  }
  
  // 这里使用简单的HTML Canvas绘制图表
  // 实际项目中可以使用ECharts、Chart.js等图表库
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 300
  trendChartRef.value.appendChild(canvas)
  
  // 确保canvas元素已正确添加到DOM中
  if (!canvas.parentElement) return
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  // 绘制背景
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 600, 300)
  
  // 绘制网格
  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  for (let i = 0; i <= 5; i++) {
    const y = 50 + i * 50
    ctx.beginPath()
    ctx.moveTo(60, y)
    ctx.lineTo(580, y)
    ctx.stroke()
  }
  
  // 绘制数据线（从后端获取数据后更新）
  const data = chartType.value === 'amount' 
    ? (statistics.value.amountTrend || [0]) 
    : (statistics.value.orderTrend || [0])
  const maxValue = Math.max(...data) || 1
  const minValue = Math.min(...data) || 0
  const stepX = data.length > 1 ? 520 / (data.length - 1) : 520
  
  ctx.strokeStyle = '#FF69B4'
  ctx.lineWidth = 3
  ctx.beginPath()
  data.forEach((value, index) => {
    const x = 60 + index * stepX
    const y = 280 - ((value - minValue) / (maxValue - minValue)) * 200
    if (index === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  })
  ctx.stroke()
  
  // 绘制数据点
  ctx.fillStyle = '#FF69B4'
  data.forEach((value, index) => {
    const x = 60 + index * stepX
    const y = 280 - ((value - minValue) / (maxValue - minValue)) * 200
    ctx.beginPath()
    ctx.arc(x, y, 5, 0, Math.PI * 2)
    ctx.fill()
  })
  
  // 绘制标签
  ctx.fillStyle = '#606266'
  ctx.font = '12px Arial'
  ctx.textAlign = 'center'
  data.forEach((value, index) => {
    const x = 60 + index * stepX
    ctx.fillText(value, x, 295)
  })
}

/**
 * 初始化状态分布图表
 * 功能：绘制订单状态分布饼图
 */
const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  // 清除旧的canvas元素
  while (statusChartRef.value.firstChild) {
    statusChartRef.value.removeChild(statusChartRef.value.firstChild)
  }
  
  // 这里使用简单的HTML Canvas绘制饼图
  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 300
  statusChartRef.value.appendChild(canvas)
  
  // 确保canvas元素已正确添加到DOM中
  if (!canvas.parentElement) return
  
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  
  // 绘制背景
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 300, 300)
  
  // 从后端获取数据后更新
  const statusMap = {
    'pending': '待付款',
    'unshipped': '待自提',
    'shipped': '待确认自提',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunding': '退款中',
    'refunded': '已退款'
  }
  
  const colorMap = {
    'pending': '#909399',
    'unshipped': '#409EFF',
    'shipped': '#E6A23C',
    'completed': '#67C23A',
    'cancelled': '#F56C6C',
    'refunding': '#E6A23C',
    'refunded': '#F56C6C'
  }
  
  // 过滤掉count为0的状态
  const data = statusDistribution.value
    .filter(item => (item.count || 0) > 0)
    .map(item => ({
      label: statusMap[item.status] || item.status,
      value: item.count || 0,
      color: colorMap[item.status] || '#909399'
    }))
  
  const total = data.reduce((sum, item) => sum + item.value, 0)
  
  if (total === 0) {
    // 没有数据时显示提示
    ctx.fillStyle = '#606266'
    ctx.font = '14px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('暂无数据', 150, 150)
    return
  }
  
  let startAngle = -Math.PI / 2
  
  data.forEach(item => {
    const sliceAngle = (item.value / total) * 2 * Math.PI
    const endAngle = startAngle + sliceAngle
    
    // 绘制扇形
    ctx.beginPath()
    ctx.moveTo(150, 150)
    ctx.arc(150, 150, 100, startAngle, endAngle)
    ctx.closePath()
    ctx.fillStyle = item.color
    ctx.fill()
    
    // 绘制标签
    const midAngle = startAngle + sliceAngle / 2
    const labelX = 150 + Math.cos(midAngle) * 130
    const labelY = 150 + Math.sin(midAngle) * 130
    ctx.fillStyle = '#303133'
    ctx.font = '12px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`${item.label} ${item.value}`, labelX, labelY)
    
    startAngle = endAngle
  })
}

/**
 * 更新图表
 * 功能：清除旧图表并重新绘制
 */
const updateCharts = () => {
  nextTick(() => {
    // 清除旧图表并重新绘制
    if (trendChartRef.value) {
      while (trendChartRef.value.firstChild) {
        trendChartRef.value.removeChild(trendChartRef.value.firstChild)
      }
      initTrendChart()
    }
    if (statusChartRef.value) {
      while (statusChartRef.value.firstChild) {
        statusChartRef.value.removeChild(statusChartRef.value.firstChild)
      }
      initStatusChart()
    }
  })
}

/**
 * 格式化日期
 * 功能：将日期对象格式化为字符串
 * @param {Date} date - 日期对象
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * 格式化日期为YYYY-MM-DD格式
 * 功能：将Date对象转换为YYYY-MM-DD格式的字符串
 * @param {Date} date - Date对象
 * @returns {string} YYYY-MM-DD格式的日期字符串
 */
const formatDateStr = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * 获取趋势值
 * 功能：处理趋势数据，支持数字和数组两种格式
 * @param {number|number[]} trend - 趋势数据（单个数字或每日数据数组）
 * @returns {number|null} 趋势百分比，无效时返回null
 */
const getTrendValue = (trend) => {
  if (!trend) return null
  if (Array.isArray(trend)) {
    if (trend.length === 0) return null
    const validValues = trend.filter(v => typeof v === 'number' && isFinite(v))
    if (validValues.length === 0) return null
    const sum = validValues.reduce((a, b) => a + b, 0)
    return sum / validValues.length
  }
  if (typeof trend === 'number' && isFinite(trend)) {
    return trend
  }
  return null
}
</script>

<style scoped>
.order-statistics-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: baseline;
}

.header-left h2 {
  margin: 0;
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.header-subtitle {
  margin-left: 12px;
  font-size: 14px;
  color: #606266;
}

/* 时间范围选择 */
.time-range-section {
  margin-bottom: 24px;
  padding: 16px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

/* 统计卡片 */
.statistics-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.order-icon {
  background-color: #E6F7FF;
  color: #409EFF;
}

.amount-icon {
  background-color: #F0F9FF;
  color: #67C23A;
}

.completed-icon {
  background-color: #FDF6EC;
  color: #E6A23C;
}

.refund-icon {
  background-color: #FEF0F0;
  color: #F56C6C;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-trend.up {
  color: #67C23A;
}

.stat-trend.down {
  color: #F56C6C;
}

.stat-rate {
  font-size: 12px;
  color: #909399;
}

/* 图表区域 */
.charts-section {
  margin-bottom: 24px;
}

.chart-card {
  background-color: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.trend-chart,
.status-chart {
  width: 100%;
  min-height: 300px;
}

/* 最近订单 */
.recent-orders-section {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.product-name {
  font-size: 14px;
  color: #303133;
}

.product-quantity {
  font-size: 12px;
}

.order-price {
  font-size: 16px;
  font-weight: bold;
  color: #f56c6c;
}
</style>
