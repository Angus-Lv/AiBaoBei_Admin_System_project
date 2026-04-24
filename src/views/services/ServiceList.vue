<template>
  <div class="service-list-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>服务列表</h2>
            <span class="header-subtitle">共 {{ total }} 个服务</span>
          </div>
          <el-button type="primary" @click="handleAddService" :icon="Plus">
            添加服务
          </el-button>
        </div>
      </template>
      
      <!-- 搜索和筛选 -->
      <div class="search-filter-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索服务名称"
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
              v-model="selectedCategory"
              placeholder="服务分类"
              clearable
              class="filter-select"
            >
              <el-option label="全部分类" value="all" />
              <el-option label="摄影服务" value="photography" />
              <el-option label="早教服务" value="early_education" />
              <el-option label="亲子活动" value="parent_child" />
              <el-option label="儿童托管" value="child_care" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select
              v-model="selectedStatus"
              placeholder="服务状态"
              clearable
              class="filter-select"
            >
              <el-option label="全部状态" value="all" />
              <el-option label="上架" value="active" />
              <el-option label="下架" value="inactive" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="info" plain @click="handleResetFilter" :icon="RefreshLeft">
              重置
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <!-- 服务列表 -->
      <div class="service-list-section">
        <el-table
          v-loading="loading"
          :data="filteredServiceList"
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '16px 0' }"
          stripe
        >
          <el-table-column type="index" label="#" width="60" align="center" />
          <el-table-column label="服务信息" min-width="200">
            <template #default="scope">
              <div class="service-item">
                <el-avatar :size="60" :src="scope.row.imageUrl" />
                <div class="item-info">
                  <div class="item-name">{{ scope.row.name }}</div>
                  <div class="item-description">{{ scope.row.description }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="服务分类" width="120" align="center">
            <template #default="scope">
              <el-tag type="info" effect="dark" size="default">
                {{ getCategoryName(scope.row.category) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="服务价格" width="120" align="center">
            <template #default="scope">
              <div class="service-price">
                <el-icon><Money /></el-icon>
                <span class="price-text">¥{{ scope.row.price }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="服务时长" width="120" align="center">
            <template #default="scope">
              <div class="service-duration">
                <el-icon><Clock /></el-icon>
                {{ scope.row.duration }}分钟
              </div>
            </template>
          </el-table-column>
          <el-table-column label="服务次数" width="120" align="center">
            <template #default="scope">
              <div class="service-count">
                <el-icon><TrendCharts /></el-icon>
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
                {{ scope.row.status === 'active' ? '上架' : '下架' }}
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
                  @click="handleViewService(scope.row)"
                >
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  link
                  @click="handleEditService(scope.row)"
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
                  {{ scope.row.status === 'active' ? '下架' : '上架' }}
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
    
    <!-- 服务详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="服务详情"
      width="500px"
      top="20px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <div v-if="currentService" class="service-detail-content">
        <div class="detail-section">
          <div class="item-image">
            <el-avatar :size="120" :src="currentService.imageUrl" />
          </div>
          <h3 class="item-name">{{ currentService.name }}</h3>
          <p class="item-description">{{ currentService.description }}</p>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="服务分类">
              <el-tag type="info" effect="dark">{{ getCategoryName(currentService.category) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="服务价格">
              <el-icon><Money /></el-icon>
              ¥{{ currentService.price }}
            </el-descriptions-item>
            <el-descriptions-item label="服务时长">
              <el-icon><Clock /></el-icon>
              {{ currentService.duration }}分钟
            </el-descriptions-item>
            <el-descriptions-item label="服务次数">
              <el-icon><TrendCharts /></el-icon>
              {{ currentService.serviceCount }}
            </el-descriptions-item>
            <el-descriptions-item label="服务状态">
              <el-tag :type="currentService.status === 'active' ? 'success' : 'danger'" effect="dark">
                {{ currentService.status === 'active' ? '上架' : '下架' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              <el-icon><Clock /></el-icon>
              {{ formatDateTime(currentService.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="备注">
              {{ currentService.remark || '无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div v-else class="no-data">
        <el-empty description="暂无服务信息" />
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
    
    <!-- 编辑服务弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="isEditing ? '编辑服务' : '添加服务'"
      width="600px"
      top="20px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editFormRules"
        label-position="top"
        label-width="100px"
        class="edit-form"
      >
        <el-form-item label="服务名称" prop="name">
          <el-input
            v-model="editForm.name"
            placeholder="请输入服务名称"
            :maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="服务分类" prop="category">
          <el-select
            v-model="editForm.category"
            placeholder="请选择服务分类"
            class="w-full"
          >
            <el-option label="摄影服务" value="photography" />
            <el-option label="早教服务" value="early_education" />
            <el-option label="亲子活动" value="parent_child" />
            <el-option label="儿童托管" value="child_care" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务价格" prop="price">
          <el-input-number
            v-model="editForm.price"
            :min="0"
            :max="9999"
            :step="1"
            placeholder="请输入服务价格"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="服务时长" prop="duration">
          <el-input-number
            v-model="editForm.duration"
            :min="1"
            :max="720"
            :step="1"
            placeholder="请输入服务时长（分钟）"
            class="w-full"
          />
        </el-form-item>
        <el-form-item label="服务状态" prop="status">
          <el-radio-group v-model="editForm.status" class="w-full">
            <el-radio-button label="active">上架</el-radio-button>
            <el-radio-button label="inactive">下架</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="服务描述" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入服务描述"
            :maxlength="200"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="服务图片" prop="imageUrl">
          <el-input
            v-model="editForm.imageUrl"
            placeholder="请输入服务图片URL"
            class="w-full"
          />
          <el-text type="info" class="mt-2 block">图片URL示例: https://example.com/image.jpg</el-text>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="editForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注（可选）"
            :maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialogVisible = false">
            <el-icon><Close /></el-icon>
            取消
          </el-button>
          <el-button type="primary" @click="handleSaveService">
            <el-icon><Check /></el-icon>
            保存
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
  Money,
  Clock,
  TrendCharts
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

/**
 * 服务列表页面组件
 * 功能：服务的增删改查、分类管理、状态管理
 */

// 响应式数据
const searchKeyword = ref('') // 搜索关键词
const selectedCategory = ref('all') // 选中的分类
const selectedStatus = ref('all') // 选中的状态
const currentPage = ref(1) // 当前页码
const pageSize = ref(20) // 每页条数
const total = ref(10) // 总记录数
const loading = ref(false) // 加载状态
const detailDialogVisible = ref(false) // 详情对话框可见性
const currentService = ref(null) // 当前查看的服务
const editDialogVisible = ref(false) // 编辑对话框可见性
const isEditing = ref(false) // 是否为编辑模式
const editFormRef = ref(null) // 编辑表单引用
const editForm = ref({
  id: null,
  name: '',
  description: '',
  imageUrl: '',
  category: '',
  price: 0,
  duration: 0,
  status: 'active',
  remark: ''
}) // 编辑表单数据

// 表单验证规则
const editFormRules = ref({
  name: [
    { required: true, message: '请输入服务名称', trigger: 'blur' },
    { min: 1, max: 50, message: '服务名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择服务分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入服务价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '服务价格必须大于等于 0', trigger: 'blur' }
  ],
  duration: [
    { required: true, message: '请输入服务时长', trigger: 'blur' },
    { type: 'number', min: 1, message: '服务时长必须大于 0', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择服务状态', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入服务描述', trigger: 'blur' },
    { min: 1, max: 200, message: '服务描述长度在 1 到 200 个字符', trigger: 'blur' }
  ],
  imageUrl: [
    { required: true, message: '请输入服务图片URL', trigger: 'blur' },
    { type: 'url', message: '请输入有效的图片URL', trigger: 'blur' }
  ]
})

/**
 * 后端需要实现的服务数据结构
 * {
 *   id: number;          // 服务ID
 *   name: string;        // 服务名称
 *   description: string;  // 服务描述
 *   imageUrl: string;     // 服务图片URL
 *   category: string;     // 服务分类
 *   price: number;        // 服务价格
 *   duration: number;     // 服务时长（分钟）
 *   serviceCount: number;  // 服务次数
 *   status: string;       // 服务状态：'active' 或 'inactive'
 *   createTime: Date;     // 创建时间
 *   remark: string;       // 备注
 * }
 */
// 服务数据（从后端获取）
const serviceList = ref([])

/**
 * 计算属性：过滤后的服务列表
 * 功能：根据搜索关键词、分类和状态过滤服务
 * @returns {Array} 过滤后的服务列表
 */
const filteredServiceList = computed(() => {
  let filtered = serviceList.value
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(keyword)
    )
  }
  
  // 分类筛选
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(item => item.category === selectedCategory.value)
  }
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(item => item.status === selectedStatus.value)
  }
  
  return filtered
})

/**
 * 获取分类名称
 * 功能：根据分类标识获取分类名称
 * @param {string} category - 分类标识
 * @returns {string} 分类名称
 */
const getCategoryName = (category) => {
  const categoryMap = {
    'photography': '摄影服务',
    'early_education': '早教服务',
    'parent_child': '亲子活动',
    'child_care': '儿童托管'
  }
  return categoryMap[category] || category
}

/**
 * 格式化日期时间
 * 功能：将日期对象格式化为字符串
 * @param {Date|string} date - 日期对象或日期字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDateTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * 搜索服务
 * 功能：根据关键词搜索服务
 */
const handleSearch = async () => {
  loading.value = true
  try {
    const params = {
      keyword: searchKeyword.value,
      category: selectedCategory.value !== 'all' ? selectedCategory.value : undefined,
      status: selectedStatus.value !== 'all' ? selectedStatus.value : undefined,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    const response = await axios.get('/api/admin/services/list', { params })
    serviceList.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取服务列表失败')
    console.error('获取服务列表失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 重置筛选条件
 * 功能：清空所有筛选条件
 */
const handleResetFilter = () => {
  searchKeyword.value = ''
  selectedCategory.value = 'all'
  selectedStatus.value = 'all'
  currentPage.value = 1
  handleSearch()
}

/**
 * 分页大小变化
 * 功能：处理每页显示条数变化
 * @param {number} size - 新的每页条数
 */
const handleSizeChange = async (size) => {
  pageSize.value = size
  currentPage.value = 1
  await handleSearch()
}

/**
 * 当前页码变化
 * 功能：处理页码切换
 * @param {number} current - 新的页码
 */
const handleCurrentChange = async (current) => {
  currentPage.value = current
  await handleSearch()
}

/**
 * 添加服务
 * 功能：打开添加服务对话框
 */
const handleAddService = () => {
  isEditing.value = false
  editForm.value = {
    id: null,
    name: '',
    description: '',
    imageUrl: '',
    category: '',
    price: 0,
    duration: 0,
    status: 'active',
    remark: ''
  }
  editDialogVisible.value = true
}

/**
 * 查看服务详情
 * 功能：打开服务详情对话框
 * @param {object} service - 服务对象
 */
const handleViewService = (service) => {
  currentService.value = service
  detailDialogVisible.value = true
}

/**
 * 编辑服务
 * 功能：打开编辑服务对话框
 * @param {object} service - 服务对象
 */
const handleEditService = (service) => {
  isEditing.value = true
  editForm.value = {
    id: service.id,
    name: service.name,
    description: service.description,
    imageUrl: service.imageUrl,
    category: service.category,
    price: service.price,
    duration: service.duration,
    status: service.status,
    remark: service.remark || ''
  }
  editDialogVisible.value = true
}

/**
 * 保存服务
 * 功能：保存服务信息
 */
const handleSaveService = async () => {
  editFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (isEditing.value) {
          // 编辑服务
          await axios.put(`/api/admin/services/${editForm.value.id}`, editForm.value)
          const index = serviceList.value.findIndex(item => item.id === editForm.value.id)
          if (index !== -1) {
            serviceList.value[index] = {
              ...serviceList.value[index],
              ...editForm.value
            }
          }
          ElMessage.success('编辑服务成功')
        } else {
          // 添加服务
          const response = await axios.post('/api/admin/services', editForm.value)
          const newService = response.data.data
          serviceList.value.push(newService)
          ElMessage.success('添加服务成功')
        }
        editDialogVisible.value = false
        await handleSearch()
      } catch (error) {
        ElMessage.error('操作失败')
        console.error('保存服务失败:', error)
      }
    } else {
      ElMessage.error('请检查表单信息')
      return false
    }
  })
}

/**
 * 切换服务状态
 * 功能：上架或下架服务
 * @param {object} service - 服务对象
 * 
 * 后端需要实现的API接口：更新服务状态
 * PUT /api/services/{id}/status
 * 请求体：{ status: 'active' | 'inactive' }
 * 响应：{ code: 200, message: 'success', data: { updatedService } }
 */
const handleToggleStatus = async (service) => {
  const newStatus = service.status === 'active' ? 'inactive' : 'active'
  ElMessageBox.confirm(`确定要${newStatus === 'active' ? '上架' : '下架'}该服务吗？`, '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: newStatus === 'active' ? 'success' : 'warning'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/services/${service.id}/status`, { status: newStatus })
      service.status = newStatus
      ElMessage.success(`${newStatus === 'active' ? '上架' : '下架'}成功`)
    } catch (error) {
      ElMessage.error('操作失败')
      console.error('更新服务状态失败:', error)
    }
  }).catch(() => {
    // 取消操作
  })
}

// 生命周期
onMounted(async () => {
  // 初始化数据
  await handleSearch()
})
</script>

<style scoped>
.service-list-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.service-list-container :deep(.el-card) {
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

.service-list-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 20px;
  transition: all 0.3s ease;
}

.service-list-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.service-item {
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

.service-price,
.service-duration,
.service-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
}

.price-text {
  font-size: 16px;
  font-weight: 700;
  color: #f56c6c;
}

.service-price .el-icon {
  color: #f56c6c;
  font-size: 16px;
}

.service-duration .el-icon {
  color: #67c23a;
  font-size: 16px;
}

.service-count .el-icon {
  color: #409EFF;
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

/* 服务详情弹窗样式 */
.service-detail-content {
  max-height: 600px;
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
  margin-bottom: 12px;
}

.item-name {
  font-size: 20px;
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
  padding: 60px 0;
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

/* 编辑表单样式 */
.edit-form {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.edit-form :deep(.el-form-item) {
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.edit-form :deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.edit-form :deep(.el-input__wrapper),
.edit-form :deep(.el-select__wrapper),
.edit-form :deep(.el-input-number__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.edit-form :deep(.el-input__wrapper:hover),
.edit-form :deep(.el-select__wrapper:hover),
.edit-form :deep(.el-input-number__wrapper:hover),
.edit-form :deep(.el-input__wrapper.is-focus),
.edit-form :deep(.el-select__wrapper.is-focus),
.edit-form :deep(.el-input-number__wrapper.is-focus) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  border-color: #667eea;
}

.edit-form :deep(.el-textarea__inner) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.edit-form :deep(.el-textarea__inner:hover),
.edit-form :deep(.el-textarea__inner:focus) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
  border-color: #667eea;
}

.edit-form :deep(.el-radio-button__inner) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.edit-form :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

/* 滚动条样式 */
.service-detail-content::-webkit-scrollbar {
  width: 6px;
}

.service-detail-content::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f1f1f1 0%, #e8eef5 100%);
  border-radius: 3px;
}

.service-detail-content::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 3px;
  transition: all 0.3s ease;
}

.service-detail-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #a8a8a8 0%, #909090 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .service-list-container {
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
  
  .service-list-section {
    padding: 16px;
  }
  
  .action-buttons {
    gap: 4px;
  }
  
  .edit-form {
    padding: 16px;
  }
  
  .edit-form :deep(.el-form-item) {
    margin-bottom: 16px;
  }
}
</style>