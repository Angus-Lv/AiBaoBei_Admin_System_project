<template>
  <div class="recharge-management-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>充值管理</h2>
      <p>管理会员的充值记录，包括查看详情、搜索筛选、统计分析等操作</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>¥{{ totalRechargeAmount.toFixed(2) }}</h3>
          <p>总充值金额</p>
        </div>
        <el-icon class="stat-icon"><Money /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalRechargeCount }}</h3>
          <p>总充值笔数</p>
        </div>
        <el-icon class="stat-icon"><Document /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>¥{{ todayRechargeAmount.toFixed(2) }}</h3>
          <p>今日充值</p>
        </div>
        <el-icon class="stat-icon"><Timer /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ todayRechargeCount }}</h3>
          <p>今日笔数</p>
        </div>
        <el-icon class="stat-icon"><AlarmClock /></el-icon>
      </el-card>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索会员名称或订单号"
          prefix-icon="Search"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
      <div class="filter-box">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleSearch"
        />
        <el-select
          v-model="filterStatus"
          placeholder="筛选状态"
          clearable
          @change="handleSearch"
        >
          <el-option label="成功" value="success" />
          <el-option label="失败" value="failed" />
          <el-option label="处理中" value="processing" />
        </el-select>
      </div>
    </div>

    <!-- 充值记录表格 -->
    <div class="recharge-table">
      <el-table
        v-loading="loading"
        :data="paginatedRecharges"
        style="width: 100%"
        border
        stripe
        highlight-current-row
      >
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column label="会员信息" min-width="150">
          <template #default="scope">
            <div>
              <div>{{ scope.row.memberNickname }}</div>
              <div class="member-phone">{{ scope.row.memberPhone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="充值金额" width="120">
          <template #default="scope">
            <span class="amount-text">¥{{ scope.row.amount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentMethod" label="支付方式" width="120">
          <template #default="scope">
            <el-tag :type="getPaymentMethodType(scope.row.paymentMethod)">
              {{ scope.row.paymentMethod }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="充值时间" min-width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewRecharge(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button
              v-if="scope.row.status === 'processing'"
              type="warning"
              size="small"
              @click="handleCancelRecharge(scope.row)"
            >
              <el-icon><Close /></el-icon>
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 充值详情弹窗 -->
    <el-dialog
      v-model="rechargeDetailVisible"
      title="充值详情"
      width="600px"
    >
      <div class="recharge-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ currentRecharge.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="会员信息">
            <div>{{ currentRecharge.memberNickname }}</div>
            <div>{{ currentRecharge.memberPhone }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="充值金额">¥{{ currentRecharge.amount.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="支付方式">{{ currentRecharge.paymentMethod }}</el-descriptions-item>
          <el-descriptions-item label="交易流水号">{{ currentRecharge.transactionId || '无' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentRecharge.status)">
              {{ getStatusText(currentRecharge.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="充值时间">{{ formatDate(currentRecharge.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="完成时间">{{ currentRecharge.completeTime ? formatDate(currentRecharge.completeTime) : '未完成' }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ currentRecharge.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 充值统计图表 -->
    <div class="chart-section">
      <h3>充值统计分析</h3>
      <el-card class="chart-card">
        <div class="chart-content">
          <div class="chart-item">
            <h4>最近7天充值趋势</h4>
            <div class="chart-placeholder">
              <el-icon><DataAnalysis /></el-icon>
              <p>充值趋势图表</p>
            </div>
          </div>
          <div class="chart-item">
            <h4>支付方式分布</h4>
            <div class="chart-placeholder">
              <el-icon><PieChart /></el-icon>
              <p>支付方式饼图</p>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Money,
  Document,
  Timer,
  AlarmClock,
  View,
  Close,
  DataAnalysis,
  PieChart
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const searchQuery = ref('')
const dateRange = ref([] as any[])
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const rechargeDetailVisible = ref(false)
const loading = ref(false)
const total = ref(0)

// 当前查看的充值记录
const currentRecharge = ref({
  orderNo: '',
  memberId: '',
  memberNickname: '',
  memberPhone: '',
  amount: 0,
  paymentMethod: '',
  transactionId: '',
  status: '',
  createTime: '',
  completeTime: '',
  remark: ''
})

// 充值记录数据
const recharges = ref<Array<{
  id: string;
  orderNo: string;
  memberId: string;
  memberNickname: string;
  memberPhone: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: string;
  createTime: string;
  completeTime: string;
  remark: string;
}>>([])

// 计算属性：分页后的充值记录（后端已分页）
const paginatedRecharges = computed(() => {
  return recharges.value
})

// 充值统计数据
const totalRechargeAmount = ref(0)
const totalRechargeCount = ref(0)
const todayRechargeAmount = ref(0)
const todayRechargeCount = ref(0)

// 获取充值统计数据
const getRechargeStats = async () => {
  try {
    const response = await axios.get('/api/admin/recharge/stats')
    totalRechargeAmount.value = response.data.data.totalRechargeAmount
    totalRechargeCount.value = response.data.data.totalRechargeCount
    todayRechargeAmount.value = response.data.data.todayRechargeAmount
    todayRechargeCount.value = response.data.data.todayRechargeCount
  } catch (error) {
    console.error('获取充值统计数据失败:', error)
  }
}

// 生命周期
onMounted(() => {
  getRechargeStats()
  handleSearch()
  console.log('充值管理页面初始化')
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const getPaymentMethodType = (method: string) => {
  const typeMap: Record<string, string> = {
    '微信支付': 'success',
    '支付宝': 'primary',
    '银行卡': 'info',
    '其他': 'default'
  }
  return typeMap[method] || 'default'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'success': 'success',
    'failed': 'danger',
    'processing': 'warning'
  }
  return typeMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'success': '成功',
    'failed': '失败',
    'processing': '处理中'
  }
  return textMap[status] || status
}

const handleSearch = async () => {
  loading.value = true
  try {
    const params: any = {
      keyword: searchQuery.value,
      status: filterStatus.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await axios.get('/api/admin/recharge/records', { params })
    recharges.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取充值记录失败')
    console.error('获取充值记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  handleSearch()
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
  handleSearch()
}

const handleViewRecharge = (recharge: typeof recharges.value[0]) => {
  Object.assign(currentRecharge.value, recharge)
  rechargeDetailVisible.value = true
}

const handleCancelRecharge = (recharge: typeof recharges.value[0]) => {
  ElMessageBox.confirm(
    '确定要取消这个充值订单吗？',
    '取消确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.put(`/api/admin/recharge/records/${recharge.id}/cancel`)
      const index = recharges.value.findIndex(r => r.id === recharge.id)
      if (index !== -1) {
        const targetRecharge = recharges.value[index]
        if (targetRecharge) {
          targetRecharge.status = 'failed'
          targetRecharge.remark = '用户取消'
        }
      }
      await getRechargeStats() // 更新统计数据
      ElMessage.success('取消充值成功')
    } catch (error) {
      ElMessage.error('取消充值失败')
      console.error('取消充值失败:', error)
    }
  }).catch(() => {
    // 取消操作
  })
}
</script>

<style scoped>
.recharge-management-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
  text-align: center;
}

.page-header h2 {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 14px;
  color: #666;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  transition: all 0.3s ease;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
}

.stat-content {
  text-align: center;
  padding: 20px;
}

.stat-content h3 {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin: 0 0 10px 0;
}

.stat-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.stat-icon {
  position: absolute;
  top: 20px;
  right: 20px;
  font-size: 32px;
  color: rgba(64, 158, 255, 0.2);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
}

.search-box {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-box .el-input {
  width: 300px;
}

.filter-box {
  display: flex;
  gap: 10px;
  align-items: center;
}

.recharge-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 30px;
}

.recharge-table .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.recharge-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.member-phone {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.amount-text {
  font-weight: bold;
  color: #F56C6C;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  margin-bottom: 30px;
}

.recharge-detail {
  padding: 20px 0;
}

.chart-section {
  margin-top: 40px;
}

.chart-section h3 {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

.chart-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  padding: 20px;
}

.chart-item h4 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
}

.chart-placeholder {
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f9f9f9;
  border-radius: 8px;
  border: 1px dashed #e8e8e8;
}

.chart-placeholder el-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 10px;
}

.chart-placeholder p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recharge-management-container {
    padding: 10px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .search-box {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box .el-input {
    width: 100%;
  }

  .filter-box {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .chart-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .recharge-table {
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>