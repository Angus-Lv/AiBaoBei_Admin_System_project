<template>
  <div class="user-management-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>用户管理</h2>
            <span class="header-subtitle">管理系统用户</span>
          </div>
          <div class="header-actions">
            <el-button type="primary" @click="handleAddUser" :icon="Plus">
              添加用户
            </el-button>
            <el-button type="info" @click="handleRefresh" :icon="Refresh">
              刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <div class="user-list-section">
        <div class="search-filter-section">
          <el-row :gutter="16">
            <el-col :span="6">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索用户名、昵称"
                prefix-icon="Search"
                clearable
                @keyup.enter="handleSearch"
                class="search-input"
              >
                <template #append>
                  <el-button @click="handleSearch" :icon="Search">搜索</el-button>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select
                v-model="selectedStatus"
                placeholder="用户状态"
                clearable
                class="filter-select"
              >
                <el-option label="全部状态" value="all" />
                <el-option label="正常" value="active" />
                <el-option label="禁用" value="disabled" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select
                v-model="selectedRole"
                placeholder="用户角色"
                clearable
                class="filter-select"
              >
                <el-option label="全部角色" value="all" />
                <el-option label="管理员" value="admin" />
                <el-option label="普通会员" value="member" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-button type="info" plain @click="handleResetFilter" :icon="RefreshLeft">
                重置
              </el-button>
            </el-col>
          </el-row>
        </div>
        
        <div class="user-table-section">
          <el-table
            v-loading="loading"
            :data="userList"
            style="width: 100%"
            :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
            :cell-style="{ padding: '16px 0' }"
            stripe
          >
            <el-table-column type="index" label="#" width="60" align="center" />
            <el-table-column label="用户信息" min-width="200">
              <template #default="scope">
                <div class="user-info">
                  <el-avatar :size="40" :src="scope.row.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20design&image_size=square'" />
                  <div class="user-details">
                    <div class="user-name">
                      <el-icon><User /></el-icon>
                      {{ scope.row.username }}
                    </div>
                    <div class="user-nickname">
                      <el-icon><Avatar /></el-icon>
                      {{ scope.row.nickname || '未设置' }}
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="积分" width="100" align="right">
              <template #default="scope">
                <div class="user-points">
                  <el-icon><Star /></el-icon>
                  {{ scope.row.points }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="余额" width="120" align="right">
              <template #default="scope">
                <div class="user-balance">
                  <el-icon><Money /></el-icon>
                  ¥{{ scope.row.balance }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="角色" width="100" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'" size="default" effect="dark">
                  {{ scope.row.role === 'admin' ? '管理员' : '普通会员' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'" size="default" effect="dark">
                  {{ scope.row.status === 'active' ? '正常' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="注册时间" width="170" align="center">
              <template #default="scope">
                <div class="register-time">
                  <el-icon><Calendar /></el-icon>
                  {{ formatDate(scope.row.createTime) }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right" align="center">
              <template #default="scope">
                <div class="action-buttons">
                  <el-button
                    type="primary"
                    size="small"
                    link
                    @click="handleViewUser(scope.row)"
                  >
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button
                    type="warning"
                    size="small"
                    link
                    @click="handleEditUser(scope.row)"
                  >
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button
                    type="danger"
                    size="small"
                    link
                    @click="handleDeleteUser(scope.row)"
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-section">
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
        </div>
      </div>
      
      <div class="user-stats-section">
        <h3 class="section-title">
          <el-icon><DataAnalysis /></el-icon>
          用户统计
        </h3>
        <div class="stats-cards-container">
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">总用户数</p>
              <p class="stat-value">{{ totalUsers }}</p>
              <p class="stat-desc">注册用户</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><Sunny /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">今日新增</p>
              <p class="stat-value">{{ todayNewUsers }}</p>
              <p class="stat-desc">新注册用户</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><Check /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">活跃用户</p>
              <p class="stat-value">{{ activeUsers }}</p>
              <p class="stat-desc">正常状态</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">
              <el-icon><Close /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">禁用用户</p>
              <p class="stat-value">{{ disabledUsers }}</p>
              <p class="stat-desc">禁用状态</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    
    <el-dialog
      v-model="userDialogVisible"
      :title="isEditMode ? '编辑用户' : '添加用户'"
      width="500px"
      top="20px"
      destroy-on-close
    >
      <el-form :model="userForm" label-width="100px" class="user-form">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userForm.username" placeholder="请输入用户名" :disabled="isEditMode" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="userForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!isEditMode">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" placeholder="请选择角色" class="role-select">
            <el-option label="管理员" value="admin" />
            <el-option label="普通会员" value="member" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="userForm.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="userDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveUser">保存</el-button>
        </div>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="detailDialogVisible"
      title="用户详情"
      width="500px"
      top="20px"
      destroy-on-close
    >
      <div v-if="currentUser" class="user-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="用户头像">
            <el-avatar :size="80" :src="currentUser.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar%20icon%20simple%20design&image_size=square'" />
          </el-descriptions-item>
          <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ currentUser.nickname || '未设置' }}</el-descriptions-item>
          <el-descriptions-item label="积分">{{ currentUser.points }}</el-descriptions-item>
          <el-descriptions-item label="余额">¥{{ currentUser.balance }}</el-descriptions-item>
          <el-descriptions-item label="角色">
            <el-tag :type="currentUser.role === 'admin' ? 'danger' : 'primary'" effect="dark">
              {{ currentUser.role === 'admin' ? '管理员' : '普通会员' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentUser.status === 'active' ? 'success' : 'danger'" effect="dark">
              {{ currentUser.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="注册时间">
            {{ formatDate(currentUser.createTime) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  onBeforeUnmount
} from 'vue'
import {
  Plus,
  Refresh,
  Search,
  User,
  Avatar,
  Star,
  Money,
  Calendar,
  View,
  Edit,
  Delete,
  DataAnalysis,
  Sunny,
  Check,
  Close,
  RefreshLeft
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const searchKeyword = ref('')
const selectedStatus = ref('all')
const selectedRole = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(50)
const loading = ref(false)
const userDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEditMode = ref(false)
const currentUser = ref(null)

const totalUsers = ref(120)
const todayNewUsers = ref(8)
const activeUsers = ref(110)
const disabledUsers = ref(10)

const userForm = reactive({
  username: '',
  nickname: '',
  password: '',
  role: 'member',
  status: true
})



const userList = ref([
  {
    id: 1,
    username: 'admin',
    nickname: '超级管理员',
    avatar: '',
    points: 5000,
    balance: 10000,
    role: 'admin',
    status: 'active',
    createTime: new Date('2024-01-01 10:00:00')
  },
  {
    id: 2,
    username: 'user001',
    nickname: '张三',
    avatar: '',
    points: 300,
    balance: 500,
    role: 'member',
    status: 'active',
    createTime: new Date('2024-01-15 14:30:00')
  },
  {
    id: 3,
    username: 'user002',
    nickname: '李四',
    avatar: '',
    points: 100,
    balance: 200,
    role: 'member',
    status: 'active',
    createTime: new Date('2024-01-20 09:15:00')
  },
  {
    id: 4,
    username: 'user003',
    nickname: '王五',
    avatar: '',
    points: 800,
    balance: 1500,
    role: 'member',
    status: 'disabled',
    createTime: new Date('2024-01-25 16:45:00')
  },
  {
    id: 5,
    username: 'user004',
    nickname: '赵六',
    avatar: '',
    points: 450,
    balance: 800,
    role: 'member',
    status: 'active',
    createTime: new Date('2024-01-28 11:20:00')
  }
])

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const handleRefresh = () => {
  ElMessage.success('数据已刷新')
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleResetFilter = () => {
  searchKeyword.value = ''
  selectedStatus.value = 'all'
  selectedRole.value = 'all'
  currentPage.value = 1
  handleSearch()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

const handleAddUser = () => {
  Object.assign(userForm, {
    username: '',
    nickname: '',
    password: '',
    role: 'member',
    status: true
  })
  isEditMode.value = false
  userDialogVisible.value = true
}

const handleEditUser = (user) => {
  Object.assign(userForm, {
    username: user.username,
    nickname: user.nickname,
    password: '',
    role: user.role,
    status: user.status === 'active'
  })
  isEditMode.value = true
  userDialogVisible.value = true
}

const handleSaveUser = () => {
  userDialogVisible.value = false
  ElMessage.success(isEditMode.value ? '编辑用户成功' : '添加用户成功')
}

const handleViewUser = (user) => {
  currentUser.value = user
  detailDialogVisible.value = true
}

const handleDeleteUser = (user) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  console.log('用户管理初始化')
})

onBeforeUnmount(() => {
  console.log('用户管理组件卸载')
})
</script>

<style scoped>
.user-management-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.user-management-container :deep(.el-card) {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.header-left h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.user-list-section {
  margin-top: 32px;
}

.search-filter-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.search-input,
.filter-select {
  width: 100%;
}

.search-input :deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.search-input :deep(.el-input__wrapper:hover),
.search-input :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  border-color: #667eea;
}

.filter-select :deep(.el-select__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.filter-select :deep(.el-select__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.user-table-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 20px;
  transition: all 0.3s ease;
}

.user-table-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.user-name,
.user-nickname {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.user-name .el-icon,
.user-nickname .el-icon {
  color: #667eea;
  font-size: 16px;
}

.user-points,
.user-balance {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
}

.user-points .el-icon {
  color: #f56c6c;
}

.user-balance .el-icon {
  color: #67c23a;
}

.register-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.register-time .el-icon {
  color: #667eea;
  font-size: 16px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.action-buttons .el-button {
  transition: all 0.3s ease;
  font-weight: 600;
  padding: 6px 12px;
}

.action-buttons .el-button:hover {
  transform: translateX(4px);
}

.pagination-section {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.user-stats-section {
  margin-top: 32px;
  padding: 24px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e4e7ed;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-title .el-icon {
  color: #667eea;
  font-size: 20px;
}

.stats-cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  font-size: 32px;
  color: #667eea;
  padding: 12px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 8px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.stat-value {
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}

.stat-desc {
  margin: 0;
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.role-select,
.vip-select {
  width: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.user-detail {
  max-height: 500px;
  overflow-y: auto;
}

@media (max-width: 1200px) {
  .user-management-container {
    padding: 16px;
  }
  
  .header-left h2 {
    font-size: 20px;
  }
}

@media (max-width: 768px) {
  .search-filter-section {
    padding: 16px;
  }
  
  .user-table-section {
    padding: 16px;
  }
  
  .stats-cards-container {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-cards-container {
    grid-template-columns: 1fr;
  }
}
</style>