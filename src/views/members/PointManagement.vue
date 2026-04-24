<template>
  <div class="point-management-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>积分管理</h2>
      <p>管理会员的积分设置和积分记录，包括设置积分规则、查看积分历史、统计分析等操作</p>
    </div>

    <!-- 积分设置卡片 -->
    <el-card class="setting-card">
      <h3>积分规则设置</h3>
      <div class="setting-content">
        <el-form :model="pointSettings" label-width="150px" class="setting-form">
          <el-form-item label="消费1元获得积分" prop="pointsPerYuan">
            <el-input-number v-model="pointSettings.pointsPerYuan" :min="0" :step="0.1" :precision="1" placeholder="请输入消费1元获得的积分" />
          </el-form-item>
          <el-form-item label="每日签到积分" prop="signinPoints">
            <el-input-number v-model="pointSettings.signinPoints" :min="0" :step="1" placeholder="请输入每日签到获得的积分" />
          </el-form-item>
          <el-form-item label="首次注册积分" prop="registerPoints">
            <el-input-number v-model="pointSettings.registerPoints" :min="0" :step="10" placeholder="请输入首次注册获得的积分" />
          </el-form-item>
          <el-form-item label="积分有效期(天)" prop="pointExpiryDays">
            <el-input-number v-model="pointSettings.pointExpiryDays" :min="0" :step="30" placeholder="请输入积分有效期，0表示永久有效" />
          </el-form-item>
          <el-form-item label="是否开启积分" prop="enablePoints">
            <el-switch v-model="pointSettings.enablePoints" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSaveSettings">保存设置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalPointsIssued }}</h3>
          <p>总发放积分</p>
        </div>
        <el-icon class="stat-icon"><Star /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalPointsUsed }}</h3>
          <p>总使用积分</p>
        </div>
        <el-icon class="stat-icon"><ShoppingBag /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalPointsBalance }}</h3>
          <p>总剩余积分</p>
        </div>
        <el-icon class="stat-icon"><Wallet /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ todayPointsIssued }}</h3>
          <p>今日发放积分</p>
        </div>
        <el-icon class="stat-icon"><Timer /></el-icon>
      </el-card>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索会员名称或操作类型"
          prefix-icon="Search"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
      <div class="filter-box">
        <el-select
          v-model="filterType"
          placeholder="筛选操作类型"
          clearable
          @change="handleSearch"
        >
          <el-option label="签到获得" value="signin" />
          <el-option label="消费获得" value="consume" />
          <el-option label="兑换使用" value="exchange" />
          <el-option label="管理员调整" value="admin" />
          <el-option label="其他" value="other" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleSearch"
        />
      </div>
    </div>

    <!-- 积分记录表格 -->
    <div class="point-table">
      <el-table
        v-loading="loading"
        :data="paginatedPointRecords"
        style="width: 100%"
        border
        stripe
        highlight-current-row
      >
        <el-table-column prop="id" label="记录ID" width="100" />
        <el-table-column label="会员信息" min-width="150">
          <template #default="scope">
            <div>{{ scope.row.memberNickname }}</div>
            <div class="member-phone">{{ scope.row.memberPhone }}</div>
          </template>
        </el-table-column>
        <el-table-column label="积分变动" width="120">
          <template #default="scope">
            <span :class="scope.row.type === 'increase' ? 'points-increase' : 'points-decrease'">
              {{ scope.row.type === 'increase' ? '+' : '-' }}{{ scope.row.points }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="操作类型" width="120">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.typeDetail)">
              {{ getTypeText(scope.row.typeDetail) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="剩余积分" width="100">
          <template #default="scope">
            {{ scope.row.balance }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" min-width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewPoint(scope.row)">
              <el-icon><View /></el-icon>
              查看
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

    <!-- 积分详情弹窗 -->
    <el-dialog
      v-model="pointDetailVisible"
      title="积分详情"
      width="600px"
    >
      <div class="point-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="记录ID">{{ currentPoint.id }}</el-descriptions-item>
          <el-descriptions-item label="会员信息">
            <div>{{ currentPoint.memberNickname }}</div>
            <div>{{ currentPoint.memberPhone }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="积分变动">
            <span :class="currentPoint.type === 'increase' ? 'points-increase' : 'points-decrease'">
              {{ currentPoint.type === 'increase' ? '+' : '-' }}{{ currentPoint.points }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="操作类型">{{ getTypeText(currentPoint.typeDetail) }}</el-descriptions-item>
          <el-descriptions-item label="剩余积分">{{ currentPoint.balance }}</el-descriptions-item>
          <el-descriptions-item label="操作时间">{{ formatDate(currentPoint.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="操作IP">{{ currentPoint.ip || '未知' }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ currentPoint.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 积分统计图表 -->
    <div class="chart-section">
      <h3>积分统计分析</h3>
      <el-card class="chart-card">
        <div class="chart-content">
          <div class="chart-item">
            <h4>最近7天积分发放趋势</h4>
            <div class="chart-placeholder">
              <el-icon><DataAnalysis /></el-icon>
              <p>积分发放趋势图表</p>
            </div>
          </div>
          <div class="chart-item">
            <h4>积分来源分布</h4>
            <div class="chart-placeholder">
              <el-icon><PieChart /></el-icon>
              <p>积分来源饼图</p>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Star,
  ShoppingBag,
  Wallet,
  Timer,
  View,
  DataAnalysis,
  PieChart
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const pointSettings = ref({
  pointsPerYuan: 1,
  signinPoints: 10,
  registerPoints: 100,
  pointExpiryDays: 365,
  enablePoints: true
})

const searchQuery = ref('')
const filterType = ref('')
const dateRange = ref([] as any[])
const currentPage = ref(1)
const pageSize = ref(10)
const pointDetailVisible = ref(false)
const loading = ref(false)
const total = ref(0)

// 当前查看的积分记录
const currentPoint = ref({
  id: '',
  memberId: '',
  memberNickname: '',
  memberPhone: '',
  points: 0,
  type: 'increase', // increase 或 decrease
  typeDetail: '',
  balance: 0,
  createTime: '',
  ip: '',
  remark: ''
})

// 积分记录数据
const pointRecords = ref<Array<{
  id: string;
  memberId: string;
  memberNickname: string;
  memberPhone: string;
  points: number;
  type: string;
  typeDetail: string;
  balance: number;
  createTime: string;
  ip: string;
  remark: string;
}>>([])

// 计算属性：分页后的积分记录（后端已分页）
const paginatedPointRecords = computed(() => {
  return pointRecords.value
})

// 积分统计数据
const totalPointsIssued = ref(0)
const totalPointsUsed = ref(0)
const totalPointsBalance = ref(0)
const todayPointsIssued = ref(0)

// 获取积分统计数据
const getPointStats = async () => {
  try {
    const response = await axios.get('/api/admin/points/stats')
    totalPointsIssued.value = response.data.data.totalPointsIssued
    totalPointsUsed.value = response.data.data.totalPointsUsed
    totalPointsBalance.value = response.data.data.totalPointsBalance
    todayPointsIssued.value = response.data.data.todayPointsIssued
  } catch (error) {
    console.error('获取积分统计数据失败:', error)
  }
}

// 获取积分设置
const getPointSettings = async () => {
  try {
    const response = await axios.get('/api/admin/points/settings')
    pointSettings.value = response.data.data
  } catch (error) {
    console.error('获取积分设置失败:', error)
  }
}

// 生命周期
onMounted(() => {
  getPointSettings()
  getPointStats()
  handleSearch()
  console.log('积分管理页面初始化')
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const getTypeText = (typeDetail: string) => {
  const typeMap: Record<string, string> = {
    'register': '注册获得',
    'signin': '签到获得',
    'consume': '消费获得',
    'exchange': '兑换使用',
    'admin': '管理员调整',
    'other': '其他'
  }
  return typeMap[typeDetail] || typeDetail
}

const getTypeTagType = (typeDetail: string) => {
  const typeMap: Record<string, string> = {
    'register': 'success',
    'signin': 'info',
    'consume': 'primary',
    'exchange': 'warning',
    'admin': 'danger',
    'other': 'default'
  }
  return typeMap[typeDetail] || 'default'
}

const handleSaveSettings = async () => {
  try {
    await axios.put('/api/admin/points/settings', pointSettings.value)
    ElMessage.success('保存积分设置成功')
  } catch (error) {
    ElMessage.error('保存积分设置失败')
    console.error('保存积分设置失败:', error)
  }
}

const handleSearch = async () => {
  loading.value = true
  try {
    const params: any = {
      keyword: searchQuery.value,
      type: filterType.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await axios.get('/api/admin/points/records', { params })
    pointRecords.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取积分记录失败')
    console.error('获取积分记录失败:', error)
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

const handleViewPoint = (point: typeof pointRecords.value[0]) => {
  Object.assign(currentPoint.value, point)
  pointDetailVisible.value = true
}
</script>

<style scoped>
.point-management-container {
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

.setting-card {
  margin-bottom: 30px;
  border-radius: 8px;
  overflow: hidden;
}

.setting-card h3 {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.setting-form {
  max-width: 600px;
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

.point-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 30px;
}

.point-table .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.point-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.member-phone {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.points-increase {
  color: #67C23A;
  font-weight: bold;
}

.points-decrease {
  color: #F56C6C;
  font-weight: bold;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  margin-bottom: 30px;
}

.point-detail {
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
  .point-management-container {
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

  .setting-form {
    max-width: 100%;
  }

  .chart-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .point-table {
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>