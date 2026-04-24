<template>
  <div class="logs-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>操作日志</h2>
            <span class="header-subtitle">记录系统操作历史</span>
          </div>
        </div>
      </template>
      
      <!-- 搜索和筛选 -->
      <div class="search-filter-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索操作内容"
              clearable
              :prefix-icon="Search"
              class="filter-input"
            />
          </el-col>
          <el-col :span="4">
            <el-input
              v-model="searchUser"
              placeholder="搜索操作人"
              clearable
              :prefix-icon="User"
              class="filter-input"
            />
          </el-col>
          <el-col :span="4">
            <el-select
              v-model="selectedType"
              placeholder="操作类型"
              clearable
              class="filter-select"
            >
              <el-option label="全部类型" value="all" />
              <el-option label="登录登出" value="login" />
              <el-option label="商品管理" value="product" />
              <el-option label="订单管理" value="order" />
              <el-option label="会员管理" value="member" />
              <el-option label="服务管理" value="service" />
              <el-option label="营销管理" value="marketing" />
              <el-option label="系统设置" value="system" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              class="filter-date"
            />
          </el-col>
          <el-col :span="4">
            <el-button type="info" plain @click="handleResetFilter" :icon="RefreshLeft">
              重置
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <!-- 日志列表 -->
      <div class="logs-list">
        <el-table
          :data="logList"
          style="width: 100%"
          border
          stripe
          class="logs-table"
        >
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="user" label="操作人" width="120" />
          <el-table-column prop="type" label="操作类型" width="100">
            <template #default="scope">
              <el-tag :type="getTypeTag(scope.row.type)">{{ getTypeText(scope.row.type) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="content" label="操作内容" min-width="300" />
          <el-table-column prop="ip" label="IP地址" width="150" />
          <el-table-column prop="time" label="操作时间" width="180" />
        </el-table>
      </div>
      
      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search, User, RefreshLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const searchKeyword = ref('')
const searchUser = ref('')
const selectedType = ref('all')
const dateRange = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(100)

// 日志列表数据
const logList = ref([
  {
    id: 1,
    user: 'admin',
    type: 'login',
    content: '用户登录系统',
    ip: '192.168.1.1',
    time: '2024-01-15 09:00:00'
  },
  {
    id: 2,
    user: 'admin',
    type: 'product',
    content: '添加商品：儿童羽绒服',
    ip: '192.168.1.1',
    time: '2024-01-15 09:30:00'
  },
  {
    id: 3,
    user: 'admin',
    type: 'order',
    content: '处理订单：10001',
    ip: '192.168.1.1',
    time: '2024-01-15 10:00:00'
  },
  {
    id: 4,
    user: 'admin',
    type: 'member',
    content: '添加会员：张三',
    ip: '192.168.1.1',
    time: '2024-01-15 10:30:00'
  },
  {
    id: 5,
    user: 'admin',
    type: 'service',
    content: '添加服务：婴儿游泳',
    ip: '192.168.1.1',
    time: '2024-01-15 11:00:00'
  },
  {
    id: 6,
    user: 'admin',
    type: 'marketing',
    content: '创建秒杀活动：儿童羽绒服秒杀',
    ip: '192.168.1.1',
    time: '2024-01-15 11:30:00'
  },
  {
    id: 7,
    user: 'admin',
    type: 'system',
    content: '修改系统设置：网站标题',
    ip: '192.168.1.1',
    time: '2024-01-15 12:00:00'
  },
  {
    id: 8,
    user: 'admin',
    type: 'login',
    content: '用户登出系统',
    ip: '192.168.1.1',
    time: '2024-01-15 18:00:00'
  }
])

// 获取操作类型文本
const getTypeText = (type) => {
  const typeMap = {
    login: '登录登出',
    product: '商品管理',
    order: '订单管理',
    member: '会员管理',
    service: '服务管理',
    marketing: '营销管理',
    system: '系统设置'
  }
  return typeMap[type] || '未知类型'
}

// 获取操作类型标签
const getTypeTag = (type) => {
  const tagMap = {
    login: 'info',
    product: 'primary',
    order: 'success',
    member: 'warning',
    service: 'danger',
    marketing: 'purple',
    system: 'blue'
  }
  return tagMap[type] || 'info'
}

// 重置筛选
const handleResetFilter = () => {
  searchKeyword.value = ''
  searchUser.value = ''
  selectedType.value = 'all'
  dateRange.value = []
  ElMessage.success('筛选已重置')
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}
</script>

<style scoped>
.logs-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.logs-container :deep(.el-card) {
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

.search-filter-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.filter-input,
.filter-select,
.filter-date {
  width: 100%;
}

.filter-input :deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.filter-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.filter-select :deep(.el-select__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.filter-select :deep(.el-select__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.filter-date :deep(.el-date-picker__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.logs-list {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.logs-table :deep(.el-table) {
  border-radius: 8px;
  overflow: hidden;
}

.logs-table :deep(.el-table__header-wrapper) {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.logs-table :deep(.el-table th) {
  font-weight: 600;
  color: #303133;
}

.logs-table :deep(.el-table td) {
  color: #606266;
}

.pagination-section {
  display: flex;
  justify-content: center;
  padding: 0 20px 20px 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .logs-container {
    padding: 16px;
  }
  
  .header-left h2 {
    font-size: 20px;
  }
  
  .search-filter-section {
    padding: 16px;
  }
  
  .logs-list {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .search-filter-section {
    flex-direction: column;
  }
  
  .logs-table :deep(.el-table) {
    font-size: 12px;
  }
  
  .logs-table :deep(.el-table th),
  .logs-table :deep(.el-table td) {
    padding: 8px;
  }
}
</style>