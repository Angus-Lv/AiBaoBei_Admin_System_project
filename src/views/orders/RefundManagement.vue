<template>
  <div class="refund-management-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>退款管理</h2>
            <span class="header-subtitle">共 {{ total }} 条退款记录</span>
          </div>
          <el-button type="primary" @click="handleRefresh" :icon="Refresh">
            刷新
          </el-button>
        </div>
      </template>
      
      <!-- 搜索和筛选 -->
      <div class="search-filter-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索订单号、用户姓名或手机号"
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
              placeholder="退款状态"
              clearable
              class="filter-select"
            >
              <el-option label="全部状态" value="all" />
              <el-option label="处理中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 100%"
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
      
      <!-- 退款记录列表 -->
      <div class="refund-table-section">
        <el-table
          v-loading="loading"
          :data="filteredRefunds"
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '16px 0' }"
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
          <el-table-column label="用户信息" min-width="180">
            <template #default="scope">
              <div class="user-info">
                <div class="user-name">
                  <el-icon><User /></el-icon>
                  {{ scope.row.userName }}
                </div>
                <div class="user-phone">
                  <el-icon><Phone /></el-icon>
                  {{ scope.row.userPhone }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="商品信息" min-width="220">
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
          <el-table-column prop="refundReason" label="退款原因" min-width="200" show-overflow-tooltip />
          <el-table-column prop="refundAmount" label="退款金额" width="120" align="right">
            <template #default="scope">
              <div class="refund-amount">¥{{ scope.row.refundAmount }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="refundTime" label="申请时间" width="170" align="center">
            <template #default="scope">
              <div class="refund-time">
                <el-icon><Clock /></el-icon>
                {{ formatDate(scope.row.refundTime) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="refundStatus" label="退款状态" width="110" align="center">
            <template #default="scope">
              <el-tag
                :type="statusTypeMap[scope.row.refundStatus]"
                size="default"
                effect="dark"
              >
                {{ statusMap[scope.row.refundStatus] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right" align="center">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="handleViewDetail(scope.row)"
                >
                  <el-icon><View /></el-icon>
                  查看详情
                </el-button>
                <el-button
                  type="success"
                  size="small"
                  link
                  @click="handleApproveRefund(scope.row)"
                  v-if="scope.row.refundStatus === 'processing'"
                >
                  <el-icon><Check /></el-icon>
                  同意退款
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  link
                  @click="handleRejectRefund(scope.row)"
                  v-if="scope.row.refundStatus === 'processing'"
                >
                  <el-icon><Close /></el-icon>
                  拒绝退款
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
            background
          />
        </div>
      </div>
    </el-card>
    
    <!-- 退款详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="退款详情"
      width="700px"
      top="20px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <div v-if="currentRefund" class="refund-detail-content">
        <!-- 订单基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><Operation /></el-icon>
            订单基本信息
          </h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">
              <el-tag type="info" effect="plain">{{ currentRefund.orderNo }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="用户姓名">
              <el-icon><User /></el-icon>
              {{ currentRefund.userName }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              <el-icon><Phone /></el-icon>
              {{ currentRefund.userPhone }}
            </el-descriptions-item>
            <el-descriptions-item label="申请时间">
              <el-icon><Clock /></el-icon>
              {{ formatDate(currentRefund.refundTime) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <!-- 商品信息 -->
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><Goods /></el-icon>
            商品信息
          </h3>
          <el-table :data="currentRefund.products" border style="width: 100%">
            <el-table-column prop="name" label="商品名称" min-width="200" />
            <el-table-column prop="quantity" label="数量" width="100" align="center" />
            <el-table-column prop="price" label="单价" width="100" align="right">
              <template #default="scope">¥{{ scope.row.price || 0 }}</template>
            </el-table-column>
            <el-table-column label="小计" width="100" align="right">
              <template #default="scope">¥{{ (scope.row.price || 0) * scope.row.quantity }}</template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 退款信息 -->
        <div class="detail-section refund-info-section">
          <h3 class="section-title">
            <el-icon><RefreshLeft /></el-icon>
            退款信息
          </h3>
          <el-descriptions :column="1" border class="refund-descriptions">
            <el-descriptions-item label="退款原因" class="refund-item">
              <div class="refund-reason">{{ currentRefund.refundReason }}</div>
            </el-descriptions-item>
            <el-descriptions-item label="退款金额" class="refund-item">
              <span class="refund-amount">¥{{ currentRefund.refundAmount }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="退款状态" class="refund-item">
              <el-tag :type="statusTypeMap[currentRefund.refundStatus]" class="refund-status-tag">
                {{ statusMap[currentRefund.refundStatus] }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="备注" class="refund-item">
              <div class="refund-notes">{{ currentRefund.refundNotes || '无' }}</div>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div v-else class="no-data">
        <el-empty description="暂无退款信息" />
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
/**
 * 退款管理页面
 * 功能：管理用户退款申请，包括查看退款详情、同意退款、拒绝退款等操作
 * 后端需要实现的API接口：
 * GET /api/refunds - 获取退款列表
 * GET /api/refunds/:id - 获取退款详情
 * PUT /api/refunds/:id/approve - 同意退款
 * PUT /api/refunds/:id/reject - 拒绝退款
 * 
 * 后端需要实现的退款数据结构
 * {
 *   id: number;          // 退款ID
 *   orderNo: string;      // 订单号
 *   userName: string;     // 用户姓名
 *   userPhone: string;    // 用户手机号
 *   products: Array;      // 商品列表
 *   refundReason: string;  // 退款原因
 *   refundAmount: number;   // 退款金额
 *   refundTime: Date;     // 申请时间
 *   refundStatus: string;   // 退款状态：'processing', 'completed', 'rejected'
 *   refundNotes: string;    // 备注
 * }
 */
import { ref, computed, onMounted } from 'vue'
import {
  Refresh,
  Search,
  View,
  User,
  Phone,
  Clock,
  Check,
  Close,
  RefreshLeft,
  Operation,
  Goods
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 响应式数据
const searchKeyword = ref('') // 搜索关键词
const selectedStatus = ref('all') // 选中的退款状态
const dateRange = ref([]) // 日期范围
const currentPage = ref(1) // 当前页码
const pageSize = ref(20) // 每页条数
const total = ref(0) // 总条数
const loading = ref(false) // 加载状态
const detailDialogVisible = ref(false) // 详情对话框可见性
const currentRefund = ref(null) // 当前选中的退款记录

// 状态映射
const statusMap = {
  'processing': '处理中',
  'completed': '已完成',
  'rejected': '已拒绝'
}

const statusTypeMap = {
  'processing': 'warning',
  'completed': 'success',
  'rejected': 'danger'
}

// 退款数据（从后端获取）
const refundList = ref([])

// 计算属性：过滤后的退款列表
const filteredRefunds = computed(() => {
  let filtered = refundList.value
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.orderNo.toLowerCase().includes(keyword) ||
      item.userName.toLowerCase().includes(keyword) ||
      item.userPhone.toLowerCase().includes(keyword)
    )
  }
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(item => item.refundStatus === selectedStatus.value)
  }
  
  // 日期范围筛选
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    filtered = filtered.filter(item => {
      const refundDate = new Date(item.refundTime)
      return refundDate >= startDate && refundDate <= endDate
    })
  }
  
  // 计算总数
  total.value = filtered.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 生命周期
onMounted(() => {
  // 初始化数据
  handleSearch()
})

/**
 * 搜索功能
 * 触发条件：点击搜索按钮或回车键
 * 功能：重置页码并调用API获取数据
 */
const handleSearch = () => {
  currentPage.value = 1
  // 这里可以调用API获取数据
  // 示例：
  // loading.value = true
  // try {
  //   const response = await axios.get('/api/refunds', {
  //     params: {
  //       keyword: searchKeyword.value,
  //       status: selectedStatus.value === 'all' ? '' : selectedStatus.value,
  //       startDate: dateRange.value[0] || '',
  //       endDate: dateRange.value[1] || '',
  //       page: currentPage.value,
  //       pageSize: pageSize.value
  //     }
  //   })
  //   refundList.value = response.data.items
  //   total.value = response.data.total
  // } catch (error) {
  //   ElMessage.error('获取退款列表失败')
  // } finally {
  //   loading.value = false
  // }
}

/**
 * 刷新功能
 * 触发条件：点击刷新按钮
 * 功能：重置所有筛选条件并重新搜索
 */
const handleRefresh = () => {
  searchKeyword.value = ''
  selectedStatus.value = 'all'
  dateRange.value = []
  currentPage.value = 1
  handleSearch()
}

/**
 * 重置筛选
 * 触发条件：点击重置按钮
 * 功能：重置所有筛选条件并重新搜索
 */
const handleResetFilter = () => {
  searchKeyword.value = ''
  selectedStatus.value = 'all'
  dateRange.value = []
  currentPage.value = 1
  handleSearch()
}

/**
 * 分页大小变化
 * 触发条件：改变每页显示条数
 * @param {number} size - 每页显示条数
 */
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

/**
 * 当前页码变化
 * 触发条件：点击分页按钮
 * @param {number} current - 当前页码
 */
const handleCurrentChange = (current) => {
  currentPage.value = current
}

/**
 * 查看详情
 * 触发条件：点击查看详情按钮
 * @param {object} refund - 退款记录
 */
const handleViewDetail = (refund) => {
  currentRefund.value = refund
  detailDialogVisible.value = true
  // 这里可以调用API获取详细信息
  // 示例：
  // try {
  //   const response = await axios.get(`/api/refunds/${refund.id}`)
  //   currentRefund.value = response.data
  // } catch (error) {
  //   ElMessage.error('获取退款详情失败')
  // }
}

/**
 * 同意退款
 * 触发条件：点击同意退款按钮
 * @param {object} refund - 退款记录
 */
const handleApproveRefund = (refund) => {
  ElMessageBox.confirm(`确定要同意订单 ${refund.orderNo} 的退款申请吗？`, '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    // 这里可以调用API同意退款
    // 示例：
    // try {
    //   await axios.put(`/api/refunds/${refund.id}/approve`)
    //   ElMessage.success('退款已同意')
    //   handleSearch() // 刷新列表
    // } catch (error) {
    //   ElMessage.error('同意退款失败')
    // }
    
    // 模拟操作
    const index = refundList.value.findIndex(item => item.id === refund.id)
    if (index !== -1) {
      refundList.value[index].refundStatus = 'completed'
    }
    ElMessage.success('退款已同意')
  }).catch(() => {
    // 取消操作
  })
}

/**
 * 拒绝退款
 * 触发条件：点击拒绝退款按钮
 * @param {object} refund - 退款记录
 */
const handleRejectRefund = (refund) => {
  ElMessageBox.prompt('请输入拒绝原因', '拒绝退款', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /\S+/,
    inputErrorMessage: '请输入拒绝原因'
  }).then(({ value }) => {
    // 这里可以调用API拒绝退款
    // 示例：
    // try {
    //   await axios.put(`/api/refunds/${refund.id}/reject`, {
    //     reason: value
    //   })
    //   ElMessage.success('退款已拒绝')
    //   handleSearch() // 刷新列表
    // } catch (error) {
    //   ElMessage.error('拒绝退款失败')
    // }
    
    // 模拟操作
    const index = refundList.value.findIndex(item => item.id === refund.id)
    if (index !== -1) {
      refundList.value[index].refundStatus = 'rejected'
      refundList.value[index].refundNotes = value
    }
    ElMessage.success('退款已拒绝')
  }).catch(() => {
    // 取消操作
  })
}

/**
 * 格式化日期
 * @param {Date|string} date - 日期对象或字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped>
.refund-management-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.search-filter-section {
  margin-bottom: 24px;
  padding: 16px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.search-input {
  width: 100%;
}

.filter-select,
.filter-date {
  width: 100%;
}

.refund-table-section {
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  padding: 16px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name,
.user-phone {
  display: flex;
  align-items: center;
  gap: 4px;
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

.refund-amount {
  font-size: 16px;
  font-weight: bold;
  color: #f56c6c;
}

.refund-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #606266;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.pagination-section {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 退款详情弹窗样式 */
.refund-detail-content {
  max-height: 600px;
  overflow-y: auto;
  padding-right: 8px;
}

.detail-section {
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
}

/* 退款信息样式 */
.refund-info-section {
  border-left: 4px solid #f56c6c;
  padding-left: 16px;
}

.refund-descriptions {
  margin-top: 8px;
}

.refund-item {
  margin-bottom: 8px;
}

.refund-reason,
.refund-notes {
  line-height: 1.5;
  word-break: break-word;
}

.refund-amount {
  font-size: 16px;
  font-weight: bold;
  color: #f56c6c;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.refund-status-tag {
  font-size: 14px;
  padding: 4px 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 滚动条样式 */
.refund-detail-content::-webkit-scrollbar {
  width: 6px;
}

.refund-detail-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.refund-detail-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.refund-detail-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
