<template>
  <div class="member-list-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>会员列表</h2>
      <p>管理系统中的所有会员，包括查看详情、编辑信息、禁用/启用会员等操作</p>
    </div>

    <!-- 统计卡片 -->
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

    <!-- 会员表格 -->
    <div class="member-table">
      <el-table
        v-loading="loading"
        :data="paginatedMembers"
        style="width: 100%"
        border
        stripe
        highlight-current-row
      >
        <el-table-column prop="id" label="会员ID" width="100" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        <el-table-column prop="nickname" label="昵称" min-width="120" />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column label="会员等级" min-width="100">
          <template #default="scope">
            <el-tag :type="getVipLevelType(scope.row.vipLevel)" effect="dark">
              {{ scope.row.vipLevel || '普通会员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="80" />
        <el-table-column prop="balance" label="余额" width="100">
          <template #default="scope">
            ¥{{ scope.row.balance.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '活跃' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" min-width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleViewMember(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="warning" size="small" @click="handleEditMember(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              :type="scope.row.status === 'active' ? 'danger' : 'success'"
              size="small"
              @click="handleToggleStatus(scope.row)"
            >
              <el-icon>{{ scope.row.status === 'active' ? 'Close' : 'Check' }}</el-icon>
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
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

    <!-- 会员详情弹窗 -->
    <el-dialog
      v-model="memberDetailVisible"
      title="会员详情"
      width="800px"
    >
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
          <el-descriptions-item label="积分">{{ currentMember.points }}</el-descriptions-item>
          <el-descriptions-item label="余额">¥{{ currentMember.balance.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentMember.status === 'active' ? 'success' : 'danger'">
              {{ currentMember.status === 'active' ? '活跃' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="注册时间">{{ formatDate(currentMember.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="最后登录">{{ formatDate(currentMember.lastLoginTime) }}</el-descriptions-item>
          <el-descriptions-item label="头像" span="2">
            <el-avatar :size="100" :src="currentMember.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20design&image_size=square'" />
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 编辑会员弹窗 -->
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
  Edit
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const searchQuery = ref('')
const filterStatus = ref('')
const filterVip = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const memberDetailVisible = ref(false)
const memberEditVisible = ref(false)
const loading = ref(false)
const total = ref(0)

// 会员统计数据
const memberStats = ref({
  total: 0,
  active: 0,
  newToday: 0,
  vip: 0
})

// 当前查看/编辑的会员
const currentMember = ref({
  id: '',
  username: '',
  nickname: '',
  phone: '',
  vipLevel: '',
  points: 0,
  balance: 0,
  status: 'active',
  createTime: '',
  lastLoginTime: '',
  avatar: ''
})

// 编辑表单
const editForm = ref({
  username: '',
  nickname: '',
  phone: '',
  vipLevel: '',
  points: 0,
  balance: 0,
  status: 'active'
})

// 会员数据
const members = ref<Array<{
  id: string;
  username: string;
  nickname: string;
  phone: string;
  vipLevel: string;
  points: number;
  balance: number;
  status: string;
  createTime: string;
  lastLoginTime: string;
  avatar: string;
}>>([])

// 计算属性：分页后的会员列表（后端已分页）
const paginatedMembers = computed(() => {
  return members.value
})



// 生命周期
onMounted(() => {
  handleSearch()
  console.log('会员列表页面初始化')
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const getVipLevelType = (vipLevel: string) => {
  const typeMap = {
    'VIP1': 'info',
    'VIP2': 'primary',
    'VIP3': 'success',
    'VIP4': 'warning',
    'VIP5': 'danger'
  }
  return typeMap[vipLevel as keyof typeof typeMap] || 'default'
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
    members.value = response.data.data.list
    total.value = response.data.data.total
    // 暂时注释统计数据调用，因为API文档中没有相关接口
    // await calculateStats()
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

const handleViewMember = (member: typeof members.value[0]) => {
  Object.assign(currentMember.value, member)
  memberDetailVisible.value = true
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
      await axios.put(`/api/admin/members/${member.id}`, {
        status: newStatus
      })
      const index = members.value.findIndex(m => m.id === member.id)
      if (index !== -1) {
        const memberToUpdate = members.value[index]
        if (memberToUpdate) {
          memberToUpdate.status = newStatus
          ElMessage.success(`${actionText}会员成功`)
        }
      }
    } catch (error) {
      ElMessage.error(`${actionText}会员失败`)
      console.error(`${actionText}会员失败:`, error)
    }
  }).catch(() => {
    // 取消操作
  })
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
          lastLoginTime: existingMember.lastLoginTime,
          avatar: existingMember.avatar,
          ...editForm.value
        }
      }
    }
    // 暂时注释统计数据调用，因为API文档中没有相关接口
    memberEditVisible.value = false
    ElMessage.success('编辑会员成功')
  } catch (error) {
    ElMessage.error('编辑会员失败')
    console.error('编辑会员失败:', error)
  }
}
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

.member-table .el-table {
  border-radius: 8px;
  overflow: hidden;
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

.edit-form {
  max-height: 500px;
  overflow-y: auto;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式设计 */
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
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>