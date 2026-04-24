<template>
  <div class="service-type-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>服务类型</h2>
            <span class="header-subtitle">共 {{ total }} 个服务类型</span>
          </div>
          <el-button type="primary" @click="handleAddType" :icon="Plus">
            添加类型
          </el-button>
        </div>
      </template>
      
      <!-- 搜索和筛选 -->
      <div class="search-filter-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索类型名称"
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
              placeholder="类型状态"
              clearable
              class="filter-select"
            >
              <el-option label="全部状态" value="all" />
              <el-option label="启用" value="active" />
              <el-option label="禁用" value="inactive" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="info" plain @click="handleResetFilter" :icon="RefreshLeft">
              重置
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <!-- 服务类型列表 -->
      <div class="service-type-section">
        <el-table
          v-loading="loading"
          :data="filteredTypeList"
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '16px 0' }"
          stripe
        >
          <el-table-column type="index" label="#" width="60" align="center" />
          <el-table-column label="类型信息" min-width="200">
            <template #default="scope">
              <div class="type-item">
                <el-avatar :size="48" :src="scope.row.iconUrl" />
                <div class="item-info">
                  <div class="item-name">{{ scope.row.name }}</div>
                  <div class="item-description">{{ scope.row.description }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="类型编号" width="120" align="center">
            <template #default="scope">
              <el-tag type="info" effect="plain" size="small">
                {{ scope.row.code }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="排序" width="100" align="center">
            <template #default="scope">
              <div class="type-sort">
                <el-icon><Rank /></el-icon>
                {{ scope.row.sort }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="服务数量" width="120" align="center">
            <template #default="scope">
              <div class="service-count">
                <el-icon><Goods /></el-icon>
                {{ scope.row.serviceCount }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" width="170" align="center">
            <template #default="scope">
              <div class="create-time">
                <el-icon><Clock /></el-icon>
                {{ formatDateTime(scope.row.createTime) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag
                :type="scope.row.status === 'active' ? 'success' : 'danger'"
                size="default"
                effect="dark"
              >
                {{ scope.row.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right" align="center">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleViewType(scope.row)"
                >
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  link
                  @click="handleEditType(scope.row)"
                >
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button
                  :type="scope.row.status === 'active' ? 'danger' : 'success'"
                  size="small"
                  link
                  @click="handleToggleStatus(scope.row)"
                >
                  <el-icon>{{ scope.row.status === 'active' ? 'Close' : 'Check' }}</el-icon>
                  {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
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
    </el-card>
    
    <!-- 类型详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="类型详情"
      width="400px"
      top="20px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <div v-if="currentType" class="type-detail-content">
        <div class="detail-section">
          <div class="item-image">
            <el-avatar :size="96" :src="currentType.iconUrl" />
          </div>
          <h3 class="item-name">{{ currentType.name }}</h3>
          <p class="item-description">{{ currentType.description }}</p>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="类型编号">
              <el-tag type="info" effect="plain">{{ currentType.code }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="排序">
              <el-icon><Rank /></el-icon>
              {{ currentType.sort }}
            </el-descriptions-item>
            <el-descriptions-item label="服务数量">
              <el-icon><Goods /></el-icon>
              {{ currentType.serviceCount }}
            </el-descriptions-item>
            <el-descriptions-item label="类型状态">
              <el-tag :type="currentType.status === 'active' ? 'success' : 'danger'" effect="dark">
                {{ currentType.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              <el-icon><Clock /></el-icon>
              {{ formatDateTime(currentType.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="备注">
              {{ currentType.remark || '无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div v-else class="no-data">
        <el-empty description="暂无类型信息" />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" size="large" @click="detailDialogVisible = false">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Plus,
  Refresh,
  Search,
  View,
  Edit,
  Check,
  Close,
  Rank,
  Goods,
  Clock
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 响应式数据
const searchKeyword = ref('')
const selectedStatus = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(8)
const loading = ref(false)
const detailDialogVisible = ref(false)
const currentType = ref(null)

// 服务类型数据（从后端获取）
const typeList = ref([])

// 计算属性：过滤后的类型列表
const filteredTypeList = computed(() => {
  let filtered = typeList.value
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(keyword)
    )
  }
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(item => item.status === selectedStatus.value)
  }
  
  return filtered
})

// 格式化日期时间
const formatDateTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  // 这里可以调用API获取数据
}

// 重置筛选
const handleResetFilter = () => {
  searchKeyword.value = ''
  selectedStatus.value = 'all'
  currentPage.value = 1
  handleSearch()
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

// 当前页码变化
const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 添加类型
const handleAddType = () => {
  // 这里可以打开添加对话框
  ElMessage.info('添加功能开发中')
}

// 查看类型详情
const handleViewType = (type) => {
  currentType.value = type
  detailDialogVisible.value = true
}

// 编辑类型
const handleEditType = (type) => {
  // 这里可以打开编辑对话框
  ElMessage.info('编辑功能开发中')
}

// 切换类型状态
const handleToggleStatus = (type) => {
  const newStatus = type.status === 'active' ? 'inactive' : 'active'
  ElMessageBox.confirm(`确定要${newStatus === 'active' ? '启用' : '禁用'}该类型吗？`, '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: newStatus === 'active' ? 'success' : 'warning'
  }).then(() => {
    // 这里可以调用API更新状态
    type.status = newStatus
    ElMessage.success(`${newStatus === 'active' ? '启用' : '禁用'}成功`)
  }).catch(() => {
    // 取消操作
  })
}

// 生命周期
onMounted(() => {
  // 初始化数据
  console.log('服务类型初始化')
})
</script>

<style scoped>
.service-type-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.service-type-container :deep(.el-card) {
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

.service-type-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 20px;
  transition: all 0.3s ease;
}

.service-type-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.type-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.item-description {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}

.type-sort,
.service-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
}

.type-sort .el-icon {
  color: #e6a23c;
  font-size: 16px;
}

.service-count .el-icon {
  color: #67c23a;
  font-size: 16px;
}

.create-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.create-time .el-icon {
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

/* 类型详情弹窗样式 */
.type-detail-content {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 12px;
}

.detail-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.item-image {
  margin-bottom: 8px;
}

.item-name {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.item-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.4;
  text-align: center;
  margin: 0;
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 16px;
}

.dialog-footer .el-button {
  border-radius: 8px;
  font-weight: 600;
  padding: 12px 24px;
  transition: all 0.3s ease;
}

.dialog-footer .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 滚动条样式 */
.type-detail-content::-webkit-scrollbar {
  width: 6px;
}

.type-detail-content::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f1f1f1 0%, #e8eef5 100%);
  border-radius: 3px;
}

.type-detail-content::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 3px;
  transition: all 0.3s ease;
}

.type-detail-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #a8a8a8 0%, #909090 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .service-type-container {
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
  
  .service-type-section {
    padding: 16px;
  }
  
  .action-buttons {
    gap: 4px;
  }
}
</style>