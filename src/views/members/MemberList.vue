<template>
  <div class="member-list-container">
    <div class="page-header">
      <h2>会员列表</h2>
      <p>管理系统中的所有会员，包括查看详情、编辑信息、禁用/启用会员、晋级历史等操作</p>
    </div>

    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ memberStats.total }}</h3>
          <p>总会员数</p>
        </div>
        <el-icon class="stat-icon"><User /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ memberStats.active }}</h3>
          <p>活跃会员</p>
        </div>
        <el-icon class="stat-icon"><Check /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ memberStats.newToday }}</h3>
          <p>今日新增</p>
        </div>
        <el-icon class="stat-icon"><Plus /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ memberStats.vip }}</h3>
          <p>VIP会员</p>
        </div>
        <el-icon class="stat-icon"><Trophy /></el-icon>
      </el-card>
    </div>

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
        <el-select
          v-model="filterStatus"
          placeholder="筛选状态"
          clearable
          @change="handleSearch"
        >
          <el-option label="活跃" value="active" />
          <el-option label="禁用" value="inactive" />
        </el-select>
        <el-select
          v-model="filterVip"
          placeholder="筛选VIP等级"
          clearable
          @change="handleSearch"
        >
          <el-option label="VIP1" value="VIP1" />
          <el-option label="VIP2" value="VIP2" />
          <el-option label="VIP3" value="VIP3" />
          <el-option label="VIP4" value="VIP4" />
          <el-option label="VIP5" value="VIP5" />
        </el-select>
      </div>
    </div>

    <div class="member-table">
      <el-table
        v-loading="loading"
        :data="paginatedMembers"
        style="width: 100%"
        border
        stripe
        highlight-current-row
      >
        <el-table-column prop="id" label="会员ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="100" />
        <el-table-column prop="nickname" label="昵称" min-width="100" />
        <el-table-column prop="phone" label="手机号" min-width="120" />
        <el-table-column label="会员等级" min-width="100">
          <template #default="scope">
            <el-tag :type="getVipLevelType(scope.row.vipLevel)" effect="dark">
              {{ scope.row.vipLevel || '普通会员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="80" />
        <el-table-column label="累计消费" width="110">
          <template #default="scope">
            ¥{{ (scope.row.totalConsumption || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="余额" width="100">
          <template #default="scope">
            ¥{{ (scope.row.balance || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '活跃' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" min-width="160">
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewMember(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="warning" size="small" @click="handleEditMember(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="success" size="small" @click="handleUpgradeMember(scope.row)">
              <el-icon><Top /></el-icon>
              晋级
            </el-button>
            <el-button
              :type="scope.row.status === 'active' ? 'danger' : 'success'"
              size="small"
              @click="handleToggleStatus(scope.row)"
            >
              <el-icon><component :is="scope.row.status === 'active' ? 'Close' : 'Check'" /></el-icon>
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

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

    <el-dialog
      v-model="memberDetailVisible"
      title="会员详情"
      width="900px"
    >
      <el-tabs v-model="detailActiveTab">
        <el-tab-pane label="基本信息" name="info">
          <div class="member-detail">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="会员ID">{{ currentMember.id }}</el-descriptions-item>
              <el-descriptions-item label="用户名">{{ currentMember.username }}</el-descriptions-item>
              <el-descriptions-item label="昵称">{{ currentMember.nickname }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ currentMember.phone }}</el-descriptions-item>
              <el-descriptions-item label="会员等级">
                <el-tag :type="getVipLevelType(currentMember.vipLevel)" effect="dark">
                  {{ currentMember.vipLevel || '普通会员' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="下一等级">
                {{ currentMember.nextLevel || '最高等级' }}
              </el-descriptions-item>
              <el-descriptions-item label="积分">{{ currentMember.points }}</el-descriptions-item>
              <el-descriptions-item label="累计消费">¥{{ (currentMember.totalConsumption || 0).toFixed(2) }}</el-descriptions-item>
              <el-descriptions-item label="余额">¥{{ (currentMember.balance || 0).toFixed(2) }}</el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="currentMember.status === 'active' ? 'success' : 'danger'">
                  {{ currentMember.status === 'active' ? '活跃' : '禁用' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="注册时间">{{ formatDate(currentMember.createdAt || currentMember.createTime) }}</el-descriptions-item>
              <el-descriptions-item label="上次升级">{{ formatDate(currentMember.levelUpTime) }}</el-descriptions-item>
              <el-descriptions-item label="头像" span="2">
                <el-avatar :size="100" :src="currentMember.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20design&image_size=square'" />
              </el-descriptions-item>
            </el-descriptions>

            <div v-if="levelProgress && levelProgress.currentProgress > 0" class="level-progress-section">
              <h4>等级晋升进度</h4>
              <div class="progress-bar-wrapper">
                <div class="progress-header">
                  <span>{{ currentMember.vipLevel || '普通会员' }}</span>
                  <span>→</span>
                  <span>{{ levelProgress.nextLevel?.levelName || '最高等级' }}</span>
                </div>
                <el-progress
                  :percentage="Math.min(levelProgress.currentProgress || 0, 100)"
                  :color="progressColor"
                  :stroke-width="20"
                >
                  <span class="progress-text">{{ (levelProgress.currentProgress || 0).toFixed(1) }}%</span>
                </el-progress>
                <div class="progress-detail">
                  <span>消费进度：{{ (levelProgress.consumptionProgress || 0).toFixed(1) }}%（还需 ¥{{ (levelProgress.needConsumption || 0).toFixed(2) }}）</span>
                  <span>积分进度：{{ (levelProgress.pointsProgress || 0).toFixed(1) }}%（还需 {{ levelProgress.needPoints || 0 }} 分）</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="晋级历史" name="history">
          <el-table
            v-loading="historyLoading"
            :data="levelUpHistory"
            style="width: 100%"
            border
            stripe
          >
            <el-table-column label="序号" width="60" type="index" />
            <el-table-column prop="fromLevel" label="原等级" width="120" />
            <el-table-column prop="toLevel" label="新等级" width="120">
              <template #default="scope">
                <el-tag :type="getVipLevelType(scope.row.toLevel)" effect="dark">
                  {{ scope.row.toLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="触发方式" width="120">
              <template #default="scope">
                {{ getTriggerTypeDesc(scope.row.triggerType) }}
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="晋级时间" min-width="160">
              <template #default="scope">
                {{ formatDate(scope.row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!historyLoading && levelUpHistory.length === 0" description="暂无晋级记录" />
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <el-dialog
      v-model="memberEditVisible"
      title="编辑会员"
      width="600px"
    >
      <el-form :model="editForm" label-width="100px" class="edit-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="editForm.username" placeholder="请输入用户名" disabled />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="editForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="会员等级" prop="vipLevel">
          <el-select v-model="editForm.vipLevel" placeholder="请选择会员等级">
            <el-option label="普通会员" value="" />
            <el-option label="VIP1" value="VIP1" />
            <el-option label="VIP2" value="VIP2" />
            <el-option label="VIP3" value="VIP3" />
            <el-option label="VIP4" value="VIP4" />
            <el-option label="VIP5" value="VIP5" />
          </el-select>
        </el-form-item>
        <el-form-item label="积分" prop="points">
          <el-input-number v-model="editForm.points" :min="0" :step="10" placeholder="请输入积分" />
        </el-form-item>
        <el-form-item label="余额" prop="balance">
          <el-input-number v-model="editForm.balance" :min="0" :step="10" :precision="2" placeholder="请输入余额" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="editForm.status" placeholder="请选择状态">
            <el-option label="活跃" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="memberEditVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveEdit">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  User,
  Check,
  Plus,
  Trophy,
  View,
  Edit,
  Top,
  Close
} from '@element-plus/icons-vue'
import axios from 'axios'

const searchQuery = ref('')
const filterStatus = ref('')
const filterVip = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const memberDetailVisible = ref(false)
const memberEditVisible = ref(false)
const loading = ref(false)
const historyLoading = ref(false)
const total = ref(0)
const detailActiveTab = ref('info')

const memberStats = ref({
  total: 0,
  active: 0,
  newToday: 0,
  vip: 0
})

const currentMember = ref({
  id: '',
  username: '',
  nickname: '',
  phone: '',
  vipLevel: '',
  nextLevel: '',
  points: 0,
  totalConsumption: 0,
  balance: 0,
  status: 'active',
  createTime: '',
  createdAt: '',
  lastLoginTime: '',
  levelUpTime: '',
  avatar: ''
})

const editForm = ref({
  username: '',
  nickname: '',
  phone: '',
  vipLevel: '',
  points: 0,
  balance: 0,
  status: 'active'
})

const members = ref<Array<{
  id: string
  username: string
  nickname: string
  phone: string
  vipLevel: string
  nextLevel: string
  points: number
  totalConsumption: number
  balance: number
  status: string
  createTime: string
  createdAt: string
  lastLoginTime: string
  levelUpTime: string
  avatar: string
}>>([])

const levelProgress = ref<any>(null)
const levelUpHistory = ref<any[]>([])

const paginatedMembers = computed(() => members.value)

const progressColor = computed(() => {
  const pct = levelProgress.value?.currentProgress || 0
  if (pct >= 80) return '#67C23A'
  if (pct >= 50) return '#409EFF'
  return '#E6A23C'
})

const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const getVipLevelType = (vipLevel: string) => {
  const typeMap: Record<string, string> = {
    'VIP1': 'info',
    'VIP2': 'primary',
    'VIP3': 'success',
    'VIP4': 'warning',
    'VIP5': 'danger'
  }
  return typeMap[vipLevel] || 'default'
}

const getTriggerTypeDesc = (type: string) => {
  const map: Record<string, string> = {
    'ORDER_COMPLETE': '订单完成',
    'POINTS_CHANGE': '积分变动',
    'SCHEDULED': '定时任务',
    'MANUAL': '手动晋级'
  }
  return map[type] || type
}

const handleSearch = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/members/list', {
      params: {
        keyword: searchQuery.value,
        status: filterStatus.value,
        vipLevel: filterVip.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    members.value = response.data.data.list || []
    total.value = response.data.data.total || 0

    if (response.data.data.totalMembers !== undefined) {
      memberStats.value.total = response.data.data.totalMembers || 0
    }
    if (response.data.data.activeMembers !== undefined) {
      memberStats.value.active = response.data.data.activeMembers || 0
    }
    if (response.data.data.newToday !== undefined) {
      memberStats.value.newToday = response.data.data.newToday || 0
    }
    if (response.data.data.vipCount !== undefined) {
      memberStats.value.vip = response.data.data.vipCount || 0
    }
  } catch (error) {
    ElMessage.error('获取会员列表失败')
    console.error('获取会员列表失败:', error)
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

const fetchLevelInfo = async (memberId: string) => {
  try {
    const response = await axios.get(`/api/admin/members/${memberId}/level`)
    if (response.data.code === 200) {
      levelProgress.value = response.data.data.progress
      if (response.data.data.currentLevel) {
        currentMember.value.vipLevel = response.data.data.currentLevel.levelCode
      }
      if (response.data.data.nextLevel) {
        currentMember.value.nextLevel = response.data.data.nextLevel.levelCode || response.data.data.nextLevel.levelName
      }
      if (response.data.data.currentStats) {
        currentMember.value.totalConsumption = response.data.data.currentStats.totalConsumption || 0
        currentMember.value.points = response.data.data.currentStats.totalPoints || 0
        currentMember.value.levelUpTime = response.data.data.currentStats.levelUpTime || ''
      }
    }
  } catch (error) {
    console.error('获取等级信息失败:', error)
    levelProgress.value = null
  }
}

const fetchLevelHistory = async (memberId: string) => {
  historyLoading.value = true
  try {
    const response = await axios.get(`/api/admin/members/${memberId}/level/history`, {
      params: { page: 1, pageSize: 50 }
    })
    if (response.data.code === 200) {
      levelUpHistory.value = response.data.data.list || []
    }
  } catch (error) {
    console.error('获取晋级历史失败:', error)
    levelUpHistory.value = []
  } finally {
    historyLoading.value = false
  }
}

const handleViewMember = async (member: typeof members.value[0]) => {
  Object.assign(currentMember.value, member)
  detailActiveTab.value = 'info'
  memberDetailVisible.value = true
  fetchLevelInfo(member.id)
  fetchLevelHistory(member.id)
}

const handleEditMember = (member: typeof members.value[0]) => {
  Object.assign(editForm.value, {
    username: member.username,
    nickname: member.nickname,
    phone: member.phone,
    vipLevel: member.vipLevel,
    points: member.points,
    balance: member.balance,
    status: member.status
  })
  Object.assign(currentMember.value, member)
  memberEditVisible.value = true
}

const handleUpgradeMember = async (member: typeof members.value[0]) => {
  try {
    await ElMessageBox.confirm(
      `确定要手动触发会员「${member.nickname || member.username}」的晋级检查吗？`,
      '晋级确认',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }
    )
    const response = await axios.post(`/api/admin/members/${member.id}/level/upgrade`)
    if (response.data.code === 200) {
      if (response.data.data.upgraded) {
        ElMessage.success(`会员已从「${response.data.data.fromLevel}」升级到「${response.data.data.toLevel}」！`)
      } else {
        ElMessage.info('该会员暂不满足升级条件')
      }
      handleSearch()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('晋级操作失败')
      console.error('晋级操作失败:', error)
    }
  }
}

const handleToggleStatus = (member: typeof members.value[0]) => {
  const newStatus = member.status === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '禁用'

  ElMessageBox.confirm(
    `确定要${actionText}这个会员吗？`,
    `${actionText}确认`,
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: newStatus === 'active' ? 'success' : 'warning'
    }
  ).then(async () => {
    try {
      await axios.put(`/api/admin/members/${member.id}`, { status: newStatus })
      const index = members.value.findIndex(m => m.id === member.id)
      if (index !== -1) {
        const memberToUpdate = members.value[index]
        if (memberToUpdate) memberToUpdate.status = newStatus
      }
      ElMessage.success(`${actionText}会员成功`)
    } catch (error) {
      ElMessage.error(`${actionText}会员失败`)
      console.error(`${actionText}会员失败:`, error)
    }
  }).catch(() => {})
}

const handleSaveEdit = async () => {
  try {
    await axios.put(`/api/admin/members/${currentMember.value.id}`, editForm.value)
    const index = members.value.findIndex(m => m.id === currentMember.value.id)
    if (index !== -1) {
      const existingMember = members.value[index]
      if (existingMember) {
        members.value[index] = {
          id: existingMember.id,
          createTime: existingMember.createTime,
          createdAt: existingMember.createdAt,
          lastLoginTime: existingMember.lastLoginTime,
          levelUpTime: existingMember.levelUpTime,
          avatar: existingMember.avatar,
          username: editForm.value.username,
          nickname: editForm.value.nickname,
          phone: editForm.value.phone,
          vipLevel: editForm.value.vipLevel,
          nextLevel: existingMember.nextLevel,
          points: editForm.value.points,
          totalConsumption: existingMember.totalConsumption,
          balance: editForm.value.balance,
          status: editForm.value.status
        }
      }
    }
    memberEditVisible.value = false
    ElMessage.success('编辑会员成功')
  } catch (error) {
    ElMessage.error('编辑会员失败')
    console.error('编辑会员失败:', error)
  }
}

onMounted(() => {
  handleSearch()
  console.log('会员列表页面初始化')
})
</script>

<style scoped>
.member-list-container {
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

.member-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 30px;
}

.member-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.member-detail {
  padding: 20px 0;
}

.level-progress-section {
  margin-top: 24px;
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
}

.level-progress-section h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.progress-bar-wrapper {
  text-align: center;
}

.progress-header {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.progress-text {
  font-size: 13px;
  color: #666;
}

.progress-detail {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-top: 12px;
  font-size: 13px;
  color: #888;
}

.edit-form {
  max-height: 500px;
  overflow-y: auto;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 768px) {
  .member-list-container {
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

  .stat-content h3 {
    font-size: 24px;
  }

  .member-table {
    overflow-x: auto;
  }

  .progress-detail {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>
