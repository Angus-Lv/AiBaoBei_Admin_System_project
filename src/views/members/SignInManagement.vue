<template>
  <div class="signin-management-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>签到管理</h2>
      <p>管理会员的签到设置和签到记录，包括设置签到规则、查看签到历史、统计分析等操作</p>
    </div>

    <!-- 签到设置卡片 -->
    <el-card class="setting-card">
      <h3>签到规则设置</h3>
      <div class="setting-content">
        <el-form :model="signinSettings" label-width="120px" class="setting-form">
          <el-form-item label="每日签到积分" prop="dailyPoints">
            <el-input-number v-model="signinSettings.dailyPoints" :min="1" :step="1" placeholder="请输入每日签到积分" />
          </el-form-item>
          <el-form-item label="连续签到奖励" prop="consecutiveReward">
            <el-input-number v-model="signinSettings.consecutiveReward" :min="0" :step="5" placeholder="请输入连续签到奖励积分" />
          </el-form-item>
          <el-form-item label="连续签到天数" prop="consecutiveDays">
            <el-input-number v-model="signinSettings.consecutiveDays" :min="3" :step="1" placeholder="请输入连续签到天数" />
          </el-form-item>
          <el-form-item label="签到时间范围" prop="signinTimeRange">
            <el-time-picker
              v-model="signinSettings.signinTimeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="HH:mm"
              value-format="HH:mm"
            />
          </el-form-item>
          <el-form-item label="是否开启签到" prop="enableSignin">
            <el-switch v-model="signinSettings.enableSignin" />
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
          <h3>{{ totalSigninCount }}</h3>
          <p>总签到次数</p>
        </div>
        <el-icon class="stat-icon"><Document /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ todaySigninCount }}</h3>
          <p>今日签到人数</p>
        </div>
        <el-icon class="stat-icon"><User /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ signinRate.toFixed(1) }}%</h3>
          <p>今日签到率</p>
        </div>
        <el-icon class="stat-icon"><TrendCharts /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ maxConsecutiveDays }}</h3>
          <p>最长连续签到</p>
        </div>
        <el-icon class="stat-icon"><Timer /></el-icon>
      </el-card>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索会员名称或手机号"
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
      </div>
    </div>

    <!-- 签到记录表格 -->
    <div class="signin-table">
      <el-table
        v-loading="loading"
        :data="paginatedSigninRecords"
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
        <el-table-column prop="points" label="获得积分" width="100">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.points }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="consecutiveDays" label="连续签到" width="120">
          <template #default="scope">
            <span>{{ scope.row.consecutiveDays }}天</span>
          </template>
        </el-table-column>
        <el-table-column prop="signinDate" label="签到日期" min-width="150">
          <template #default="scope">
            {{ formatDate(scope.row.signinDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="signinTime" label="签到时间" min-width="100">
          <template #default="scope">
            {{ scope.row.signinTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewSignin(scope.row)">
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

    <!-- 签到详情弹窗 -->
    <el-dialog
      v-model="signinDetailVisible"
      title="签到详情"
      width="500px"
    >
      <div class="signin-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="记录ID">{{ currentSignin.id }}</el-descriptions-item>
          <el-descriptions-item label="会员信息">
            <div>{{ currentSignin.memberNickname }}</div>
            <div>{{ currentSignin.memberPhone }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="获得积分">{{ currentSignin.points }}</el-descriptions-item>
          <el-descriptions-item label="连续签到">{{ currentSignin.consecutiveDays }}天</el-descriptions-item>
          <el-descriptions-item label="签到日期">{{ formatDate(currentSignin.signinDate) }}</el-descriptions-item>
          <el-descriptions-item label="签到时间">{{ currentSignin.signinTime }}</el-descriptions-item>
          <el-descriptions-item label="签到IP">{{ currentSignin.signinIp || '未知' }}</el-descriptions-item>
          <el-descriptions-item label="签到设备">{{ currentSignin.device || '未知' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 签到统计图表 -->
    <div class="chart-section">
      <h3>签到统计分析</h3>
      <el-card class="chart-card">
        <div class="chart-content">
          <div class="chart-item">
            <h4>最近7天签到趋势</h4>
            <div class="chart-placeholder">
              <el-icon><DataAnalysis /></el-icon>
              <p>签到趋势图表</p>
            </div>
          </div>
          <div class="chart-item">
            <h4>签到时间分布</h4>
            <div class="chart-placeholder">
              <el-icon><PieChart /></el-icon>
              <p>签到时间分布图</p>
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
  Document,
  User,
  TrendCharts,
  Timer,
  View,
  DataAnalysis,
  PieChart
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const signinSettings = ref({
  dailyPoints: 10,
  consecutiveReward: 50,
  consecutiveDays: 7,
  signinTimeRange: ['00:00', '23:59'],
  enableSignin: true
})

const searchQuery = ref('')
const dateRange = ref([] as any[])
const currentPage = ref(1)
const pageSize = ref(10)
const signinDetailVisible = ref(false)
const loading = ref(false)
const total = ref(0)

// 当前查看的签到记录
const currentSignin = ref({
  id: '',
  memberId: '',
  memberNickname: '',
  memberPhone: '',
  points: 0,
  consecutiveDays: 0,
  signinDate: '',
  signinTime: '',
  signinIp: '',
  device: ''
})

// 签到记录数据
const signinRecords = ref<Array<{
  id: string;
  memberId: string;
  memberNickname: string;
  memberPhone: string;
  points: number;
  consecutiveDays: number;
  signinDate: string;
  signinTime: string;
  signinIp: string;
  device: string;
}>>([])

// 计算属性：分页后的签到记录（后端已分页）
const paginatedSigninRecords = computed(() => {
  return signinRecords.value
})

// 签到统计数据
const totalSigninCount = ref(0)
const todaySigninCount = ref(0)
const signinRate = ref(0)
const maxConsecutiveDays = ref(0)

// 获取签到统计数据
const getSigninStats = async () => {
  try {
    const response = await axios.get('/api/admin/signin/stats')
    totalSigninCount.value = response.data.data.totalSigninCount
    todaySigninCount.value = response.data.data.todaySigninCount
    signinRate.value = response.data.data.signinRate
    maxConsecutiveDays.value = response.data.data.maxConsecutiveDays
  } catch (error) {
    console.error('获取签到统计数据失败:', error)
  }
}

// 获取签到设置
const getSigninSettings = async () => {
  try {
    const response = await axios.get('/api/admin/signin/settings')
    signinSettings.value = response.data.data
  } catch (error) {
    console.error('获取签到设置失败:', error)
  }
}

// 生命周期
onMounted(() => {
  getSigninSettings()
  getSigninStats()
  handleSearch()
  console.log('签到管理页面初始化')
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const handleSaveSettings = async () => {
  try {
    await axios.put('/api/admin/signin/settings', signinSettings.value)
    ElMessage.success('保存签到设置成功')
  } catch (error) {
    ElMessage.error('保存签到设置失败')
    console.error('保存签到设置失败:', error)
  }
}

const handleSearch = async () => {
  loading.value = true
  try {
    const params: any = {
      keyword: searchQuery.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await axios.get('/api/admin/signin/records', { params })
    signinRecords.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取签到记录失败')
    console.error('获取签到记录失败:', error)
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

const handleViewSignin = (signin: typeof signinRecords.value[0]) => {
  Object.assign(currentSignin.value, signin)
  signinDetailVisible.value = true
}
</script>

<style scoped>
.signin-management-container {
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

.signin-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 30px;
}

.signin-table .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.signin-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.member-phone {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  margin-bottom: 30px;
}

.signin-detail {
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
  .signin-management-container {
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

  .signin-table {
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>