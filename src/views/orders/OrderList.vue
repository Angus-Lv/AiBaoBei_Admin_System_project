<template>
  <div class="order-list-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>订单管理</h2>
            <span class="header-subtitle">共 {{ total }} 条订单</span>
          </div>
          <el-button type="primary" @click="handleRefresh" :icon="Refresh">
            刷新
          </el-button>
        </div>
      </template>
      
      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="order-tabs">
        <el-tab-pane label="订单列表" name="orders">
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
                  placeholder="订单状态"
                  clearable
                  class="filter-select"
                >
                  <el-option label="全部状态" value="all" />
                  <el-option label="待付款" value="pending" />
                  <el-option label="待自提" value="unshipped" />
                  <el-option label="待确认自提" value="shipped" />
                  <el-option label="已完成" value="completed" />
                  <el-option label="已取消" value="cancelled" />
                  <el-option label="退款中" value="refunding" />
                  <el-option label="已退款" value="refunded" />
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
          
          <!-- 订单列表 -->
          <div class="order-table-section">
            <el-table
              v-loading="loading"
              :data="filteredOrders"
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
              <el-table-column label="订单金额" width="140" align="right">
                <template #default="scope">
                  <div class="order-price">
                    <div class="price-main">¥{{ scope.row.totalAmount }}</div>
                    <div v-if="scope.row.discount > 0" class="price-discount">
                      优惠¥{{ scope.row.discount }}
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="订单状态" width="160" align="center">
                <template #default="scope">
                  <el-tag
                    v-if="scope.row.status === 'refunding' || scope.row.status === 'refunded'"
                    type="warning"
                    size="default"
                    effect="dark"
                    class="refund-status-tag"
                    @click="handleGoToRefund"
                  >
                    <el-icon><RefreshLeft /></el-icon>
                    用户申请退款
                  </el-tag>
                  <el-tag
                    v-else
                    :type="statusTypeMap[scope.row.status]"
                    size="default"
                    effect="dark"
                  >
                    {{ statusMap[scope.row.status] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="下单时间" width="170" align="center">
                <template #default="scope">
                  <div class="order-time">
                    <el-icon><Clock /></el-icon>
                    {{ formatDate(scope.row.createdAt) }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180" fixed="right" align="center">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button
                      type="primary"
                      size="small"
                      link
                      @click="handleViewOrder(scope.row)"
                    >
                      <el-icon><View /></el-icon>
                      查看
                    </el-button>
                    <el-button
                      type="success"
                      size="small"
                      link
                      @click="handleShipOrder(scope.row)"
                      v-if="scope.row.status === 'unshipped'"
                    >
                      <el-icon><Check /></el-icon>
                      确认自提
                    </el-button>
                    <el-button
                      type="warning"
                      size="small"
                      link
                      @click="handleCancelOrder(scope.row)"
                      v-if="scope.row.status === 'pending'"
                    >
                      <el-icon><Close /></el-icon>
                      取消
                    </el-button>
                    <el-button
                      type="success"
                      size="small"
                      link
                      @click="handleCompleteOrder(scope.row)"
                      v-if="scope.row.status === 'shipped'"
                    >
                      <el-icon><Select /></el-icon>
                      确认完成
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
        </el-tab-pane>
        
        <el-tab-pane label="退款记录" name="refunds">
          <div class="refund-records-section">
            <div class="refund-records-header">
              <h3>退款记录管理</h3>
              <el-button type="primary" @click="handleRefreshRefunds" :icon="Refresh">
                刷新
              </el-button>
            </div>
            <el-table
              v-loading="refundsLoading"
              :data="refundRecords"
              style="width: 100%"
              :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
              stripe
            >
              <el-table-column type="index" label="#" width="60" align="center" />
              <el-table-column prop="orderNo" label="订单号" min-width="180">
                <template #default="scope">
                  <el-tag type="info" effect="plain">{{ scope.row.orderNo }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="userName" label="用户姓名" width="120" />
              <el-table-column prop="refundReason" label="退款原因" min-width="200" />
              <el-table-column prop="refundAmount" label="退款金额" width="120" align="right">
                <template #default="scope">¥{{ scope.row.refundAmount }}</template>
              </el-table-column>
              <el-table-column prop="refundTime" label="申请时间" width="180" align="center">
                <template #default="scope">
                  {{ formatDate(scope.row.refundTime) }}
                </template>
              </el-table-column>
              <el-table-column prop="refundStatus" label="退款状态" width="120" align="center">
                <template #default="scope">
                  <el-tag :type="scope.row.refundStatus === 'completed' ? 'success' : 'warning'">
                    {{ scope.row.refundStatus === 'completed' ? '已完成' : '处理中' }}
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
                      @click="handleViewOrderRefund(scope.row)"
                    >
                      <el-icon><View /></el-icon>
                      查看详情
                    </el-button>
                    <el-button
                      v-if="scope.row.refundStatus !== 'completed'"
                      type="success"
                      size="small"
                      link
                      @click="handleConfirmRefundRecord(scope.row)"
                    >
                      <el-icon><Check /></el-icon>
                      确认退款
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-section">
              <el-pagination
                v-model:current-page="refundsCurrentPage"
                v-model:page-size="refundsPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="refundsTotal"
                @size-change="handleRefundsSizeChange"
                @current-change="handleRefundsCurrentChange"
                background
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <!-- 自提确认对话框 -->
      <el-dialog
        v-model="shipDialogVisible"
        title="确认自提"
        width="600px"
        top="20px"
        destroy-on-close
        :close-on-click-modal="false"
      >
        <el-form
          :model="shipForm"
          :rules="shipFormRules"
          ref="shipFormRef"
          label-width="100px"
          class="pickup-form"
        >
          <el-form-item label="订单号" prop="orderNo">
            <el-input v-model="shipForm.orderNo" disabled class="disabled-input" />
          </el-form-item>
          <el-form-item label="自提方式" prop="pickupMethod">
            <el-select v-model="shipForm.pickupMethod" placeholder="请选择自提方式" class="full-width">
              <el-option label="到店自提" value="store" />
            </el-select>
          </el-form-item>
          <el-form-item label="自提地点" prop="pickupLocation">
            <el-input v-model="shipForm.pickupLocation" placeholder="请输入自提地点" class="full-width" />
          </el-form-item>
          <el-form-item label="自提时间" prop="pickupTime">
            <el-date-picker
              v-model="shipForm.pickupTime"
              type="datetime"
              placeholder="选择自提时间"
              style="width: 100%"
              format="YYYY年MM月DD日 HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="full-width"
            />
          </el-form-item>
          <el-form-item label="备注" prop="remarks">
            <el-input 
              v-model="shipForm.remarks" 
              placeholder="请输入备注信息（可选）" 
              type="textarea" 
              :rows="3"
              class="full-width"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="shipDialogVisible = false" size="large">取消</el-button>
            <el-button type="primary" @click="handleSubmitShip" size="large">
              <el-icon><Check /></el-icon>
              确认自提
            </el-button>
          </div>
        </template>
      </el-dialog>
      
      <!-- 订单详情弹窗 -->
      <el-dialog
        v-model="detailDialogVisible"
        title="订单详情"
        width="600px"
        top="20px"
        destroy-on-close
        :close-on-click-modal="false"
      >
        <div v-if="currentOrder" class="order-detail-content">
          <!-- 订单基本信息 -->
          <div class="detail-section">
            <h3 class="section-title">
              <el-icon><Operation /></el-icon>
              订单基本信息
            </h3>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="订单状态">
                    <el-tag :type="statusTypeMap[currentOrder.status]" size="default" effect="dark">
                      {{ statusMap[currentOrder.status] }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="订单号">
                    <el-tag type="info" effect="plain">{{ currentOrder.orderNo }}</el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="下单时间">
                    <el-icon><Clock /></el-icon>
                    {{ formatDate(currentOrder.createdAt) }}
                  </el-descriptions-item>
                  <el-descriptions-item label="更新时间">
                    <el-icon><Timer /></el-icon>
                    {{ formatDate(currentOrder.updatedAt) }}
                  </el-descriptions-item>
                </el-descriptions>
              </el-col>
              <el-col :span="12">
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="用户姓名">
                    <el-icon><User /></el-icon>
                    {{ currentOrder.userName }}
                  </el-descriptions-item>
                  <el-descriptions-item label="联系电话">
                    <el-icon><Phone /></el-icon>
                    {{ currentOrder.userPhone }}
                  </el-descriptions-item>
                </el-descriptions>
              </el-col>
            </el-row>
          </div>
          
          <!-- 商品信息 -->
          <div class="detail-section">
            <h3 class="section-title">
              <el-icon><Goods /></el-icon>
              商品信息
            </h3>
            <el-table :data="currentOrder.products" border style="width: 100%">
              <el-table-column prop="name" label="商品名称" min-width="200" />
              <el-table-column prop="price" label="单价" width="100" align="right">
                <template #default="scope">¥{{ scope.row.price || 0 }}</template>
              </el-table-column>
              <el-table-column prop="quantity" label="数量" width="100" align="center" />
              <el-table-column label="小计" width="100" align="right">
                <template #default="scope">¥{{ (scope.row.price || 0) * (scope.row.quantity || 0) }}</template>
              </el-table-column>
            </el-table>
          </div>
          
          <!-- 自提信息 -->
          <div v-if="currentOrder.pickupInfo" class="detail-section">
            <h3 class="section-title">
              <el-icon><Position /></el-icon>
              自提信息
            </h3>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="自提方式">
                {{ currentOrder.pickupInfo.pickupMethod === 'store' ? '到店自提' : '指定地点自提' }}
              </el-descriptions-item>
              <el-descriptions-item label="自提地点">
                {{ currentOrder.pickupInfo.pickupLocation }}
              </el-descriptions-item>
              <el-descriptions-item label="自提时间">
                <el-icon><Clock /></el-icon>
                {{ formatDate(currentOrder.pickupInfo.pickupTime) }}
              </el-descriptions-item>
              <el-descriptions-item label="备注">
                {{ currentOrder.pickupInfo.remarks || '无' }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
          
          <!-- 金额信息 -->
          <div class="detail-section">
            <h3 class="section-title">
              <el-icon><Money /></el-icon>
              金额信息
            </h3>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="商品总价">¥{{ currentOrder.totalAmount }}</el-descriptions-item>
              <el-descriptions-item label="优惠金额" v-if="currentOrder.discount > 0">¥{{ currentOrder.discount }}</el-descriptions-item>
              <el-descriptions-item label="实际支付" :span="2">
                <div class="final-price">¥{{ currentOrder.totalAmount - (currentOrder.discount || 0) }}</div>
              </el-descriptions-item>
            </el-descriptions>
          </div>
          
          <!-- 退款信息 -->
          <div v-if="currentOrder.refundInfo" class="detail-section refund-info-section">
            <h3 class="section-title">
              <el-icon><RefreshLeft /></el-icon>
              退款信息
            </h3>
            <el-descriptions :column="1" border class="refund-descriptions">
              <el-descriptions-item label="退款原因" class="refund-item">
                <div class="refund-reason">{{ currentOrder.refundInfo.refundReason }}</div>
              </el-descriptions-item>
              <el-descriptions-item label="退款金额" class="refund-item">
                <span class="refund-amount">¥{{ currentOrder.refundInfo.refundAmount }}</span>
              </el-descriptions-item>
              <el-descriptions-item label="退款时间" class="refund-item">
                <el-icon><Clock /></el-icon>
                {{ formatDate(currentOrder.refundInfo.refundTime) }}
              </el-descriptions-item>
              <el-descriptions-item label="退款状态" class="refund-item">
                <el-tag :type="currentOrder.refundInfo.refundStatus === 'completed' ? 'success' : 'warning'" class="refund-status-tag">
                  {{ currentOrder.refundInfo.refundStatus === 'completed' ? '已完成' : '处理中' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="备注" class="refund-item">
                <div class="refund-notes">{{ currentOrder.refundInfo.refundNotes || '无' }}</div>
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </div>
        <div v-else class="no-data">
          <el-empty description="暂无订单信息" />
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
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Refresh,
  Search,
  View,
  User,
  Phone,
  Clock,
  Check,
  Close,
  Select,
  RefreshLeft,
  Operation,
  Timer,
  Goods,
  Position,
  Money
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

/**
 * 订单管理页面组件
 * 功能：订单列表展示、搜索筛选、订单状态管理、自提确认、退款管理
 */

// 路由
const router = useRouter()

// 响应式数据
const searchKeyword = ref('') // 搜索关键词
const selectedStatus = ref('all') // 选中的订单状态
const dateRange = ref([]) // 日期范围
const currentPage = ref(1) // 当前页码
const pageSize = ref(20) // 每页条数
const total = ref(0) // 总记录数
const loading = ref(false) // 加载状态
const shipDialogVisible = ref(false) // 自提确认对话框可见性
const shipFormRef = ref<InstanceType<typeof import('element-plus').ElForm> | null>(null) // 自提表单引用
const detailDialogVisible = ref(false) // 订单详情弹窗可见性
const currentOrder = ref<Order | null>(null) // 当前查看的订单
const activeTab = ref('orders') // 激活的标签页
const refundsCurrentPage = ref(1) // 退款记录当前页码
const refundsPageSize = ref(20) // 退款记录每页条数
const refundsTotal = ref(0) // 退款记录总条数
const refundsLoading = ref(false) // 退款记录加载状态

// 状态映射
const statusMap: Record<string, string> = {
  'pending': '待付款',
  'unshipped': '待自提',
  'shipped': '待确认自提',
  'completed': '已完成',
  'cancelled': '已取消',
  'refunding': '退款中',
  'refunded': '已退款'
}

const statusTypeMap: Record<string, string> = {
  'pending': 'info',
  'unshipped': 'success',
  'shipped': 'warning',
  'completed': 'success',
  'cancelled': 'danger',
  'refunding': 'warning',
  'refunded': 'danger'
}

/**
 * 后端需要实现的订单数据结构
 * {
 *   id: number;          // 订单ID
 *   orderNo: string;      // 订单号
 *   userName: string;     // 用户姓名
 *   userPhone: string;    // 用户手机号
 *   products: Array;      // 商品列表
 *   totalAmount: number;   // 订单总金额
 *   discount: number;      // 优惠金额
 *   status: string;       // 订单状态：'pending', 'unshipped', 'shipped', 'completed', 'cancelled', 'refunding', 'refunded'
 *   refundInfo: object;    // 退款信息（可选）
 *   pickupInfo: object;    // 自提信息（可选）
 *   createdAt: Date;      // 创建时间
 *   updatedAt: Date;      // 更新时间
 * }
 */

// 订单数据
interface Order {
  id: number;
  orderNo: string;
  userName: string;
  userPhone: string;
  products: Array<{
    id: number;
    name: string;
    quantity: number;
    price?: number;
  }>;
  totalAmount: number;
  discount: number;
  status: string;
  refundInfo?: {
    refundReason: string;
    refundAmount: number;
    refundTime: string;
    refundStatus: string;
    refundNotes: string;
  };
  pickupInfo?: {
    pickupMethod: string;
    pickupLocation: string;
    pickupTime: string;
    remarks: string;
  };
  createdAt: string;
  updatedAt: string;
}

const orderList = ref<Order[]>([])

// 自提表单数据
const shipForm = ref({
  orderNo: '',
  pickupMethod: '',
  pickupLocation: '',
  pickupTime: '',
  remarks: ''
})

// 自提表单验证规则
const shipFormRules = ref({
  pickupMethod: [{ required: true, message: '请选择自提方式', trigger: 'change' }],
  pickupLocation: [{ required: true, message: '请输入自提地点', trigger: 'blur' }],
  pickupTime: [{ required: true, message: '请选择自提时间', trigger: 'change' }]
})

// 计算属性：过滤后的订单列表
const filteredOrders = computed(() => {
  let filtered = orderList.value
  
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
    filtered = filtered.filter(item => item.status === selectedStatus.value)
  }
  
  // 日期范围筛选
  if (dateRange.value && dateRange.value.length === 2 && dateRange.value[0] && dateRange.value[1]) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    filtered = filtered.filter(item => {
      const orderDate = new Date(item.createdAt)
      return orderDate >= startDate && orderDate <= endDate
    })
  }
  
  // 计算总数
  total.value = filtered.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 计算属性：退款记录列表
const refundRecords = computed(() => {
  // 提取所有包含退款信息的订单
  let refunds = orderList.value
    .filter(item => item.refundInfo)
    .map(item => ({
      ...item,
      refundReason: item.refundInfo?.refundReason || '',
      refundAmount: item.refundInfo?.refundAmount || 0,
      refundTime: item.refundInfo?.refundTime || '',
      refundStatus: item.refundInfo?.refundStatus || ''
    }))
  
  // 计算总数
  refundsTotal.value = refunds.length
  
  // 分页
  const start = (refundsCurrentPage.value - 1) * refundsPageSize.value
  const end = start + refundsPageSize.value
  return refunds.slice(start, end)
})

// 生命周期
onMounted(() => {
  // 初始化数据
  handleSearch()
})

/**
 * 搜索订单
 * 功能：根据关键词、状态、日期范围搜索订单
 */
const handleSearch = async () => {
  loading.value = true
  try {
    const params: any = {
      keyword: searchKeyword.value,
      status: selectedStatus.value === 'all' ? '' : selectedStatus.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await axios.get('/api/admin/orders/list', { params })
    orderList.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('获取订单列表失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 刷新订单列表
 * 功能：重置所有筛选条件并重新获取订单数据
 */
const handleRefresh = () => {
  searchKeyword.value = ''
  selectedStatus.value = 'all'
  dateRange.value = []
  currentPage.value = 1
  handleSearch()
}

/**
 * 重置筛选条件
 * 功能：清空所有筛选条件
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
 * 功能：处理每页显示条数变化
 * @param {number} size - 新的每页条数
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  handleSearch()
}

/**
 * 当前页码变化
 * 功能：处理页码切换
 * @param {number} current - 新的页码
 */
const handleCurrentChange = (current: number) => {
  currentPage.value = current
  handleSearch()
}

/**
 * 刷新退款记录
 * 功能：刷新退款记录列表
 */
const handleRefreshRefunds = () => {
  refundsCurrentPage.value = 1
  // 重新获取退款记录
}

/**
 * 退款记录分页大小变化
 * 功能：处理退款记录每页显示条数变化
 * @param {number} size - 新的每页条数
 */
const handleRefundsSizeChange = (size: number) => {
  refundsPageSize.value = size
  refundsCurrentPage.value = 1
}

/**
 * 退款记录当前页码变化
 * 功能：处理退款记录页码切换
 * @param {number} current - 新的页码
 */
const handleRefundsCurrentChange = (current: number) => {
  refundsCurrentPage.value = current
}

/**
 * 查看订单详情
 * 功能：打开订单详情弹窗
 * @param {Order} order - 订单对象
 */
const handleViewOrder = (order: Order) => {
  // 显示订单详情弹窗
  currentOrder.value = order
  detailDialogVisible.value = true
}

/**
 * 确认自提
 * 功能：打开自提确认对话框
 * @param {Order} order - 订单对象
 */
const handleShipOrder = (order: Order) => {
  shipForm.value = {
    orderNo: order.orderNo,
    pickupMethod: 'store',
    pickupLocation: '爱宝贝儿',
    pickupTime: '',
    remarks: ''
  }
  shipDialogVisible.value = true
}

/**
 * 提交自提确认
 * 功能：提交自提信息并更新订单状态
 */
const handleSubmitShip = async () => {
  if (shipFormRef.value) {
    shipFormRef.value.validate(async (valid: boolean) => {
      if (valid) {
        try {
          const order = orderList.value.find(item => item.orderNo === shipForm.value.orderNo)
          if (order) {
            await axios.put(`/api/admin/orders/${order.id}/ship`, {
              pickupMethod: shipForm.value.pickupMethod,
              pickupLocation: shipForm.value.pickupLocation,
              pickupTime: shipForm.value.pickupTime,
              remarks: shipForm.value.remarks
            })
            ElMessage.success('自提确认成功')
            shipDialogVisible.value = false
            // 更新订单状态
            order.status = 'shipped'
          }
        } catch (error) {
          ElMessage.error('自提确认失败')
          console.error('自提确认失败:', error)
        }
      }
    })
  }
}

/**
 * 取消订单
 * 功能：取消指定订单
 * @param {Order} order - 订单对象
 */
const handleCancelOrder = async (order: Order) => {
  ElMessageBox.confirm('确定要取消该订单吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/orders/${order.id}/cancel`)
      order.status = 'cancelled'
      ElMessage.success('取消成功')
    } catch (error) {
      ElMessage.error('取消失败')
      console.error('取消订单失败:', error)
    }
  }).catch(() => {
    // 取消操作
  })
}

/**
 * 确认完成订单
 * 功能：确认订单已完成
 * @param {Order} order - 订单对象
 */
const handleCompleteOrder = async (order: Order) => {
  ElMessageBox.confirm('确定要确认该订单已完成吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/orders/${order.id}/complete`)
      order.status = 'completed'
      ElMessage.success('订单已完成')
    } catch (error) {
      ElMessage.error('确认完成失败')
      console.error('确认完成订单失败:', error)
    }
  }).catch(() => {
    // 取消操作
  })
}

/**
 * 跳转到退款管理页面
 * 功能：点击退款状态标签时跳转到退款管理页面
 */
const handleGoToRefund = () => {
  router.push('/orders/refund')
}

/**
 * 查看退款订单详情
 * 功能：查看退款订单的详细信息
 * @param {Order} refundRecord - 退款记录对象
 */
const handleViewOrderRefund = (refundRecord: Order) => {
  const order = orderList.value.find(item => item.orderNo === refundRecord.orderNo)
  if (order) {
    handleViewOrder(order)
  }
}

/**
 * 确认退款记录
 * 功能：确认处理退款申请
 * @param {Order} refundRecord - 退款记录对象
 */
const handleConfirmRefundRecord = (refundRecord: Order) => {
  const order = orderList.value.find(item => item.orderNo === refundRecord.orderNo)
  if (order && order.refundInfo) {
    // 这里可以调用API确认退款
    // API: PUT /api/orders/{orderId}/refund/confirm
    order.refundInfo.refundStatus = 'completed'
    order.status = 'refunded'
    ElMessage.success('退款确认成功')
  }
}

/**
 * 格式化日期
 * 功能：将日期对象格式化为字符串
 * @param {Date | string} date - 日期对象或字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date: Date | string): string => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
</script>

<style scoped>
.order-list-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.order-list-container :deep(.el-card) {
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

.order-tabs {
  margin-top: 24px;
}

.order-tabs :deep(.el-tabs__header) {
  margin-bottom: 24px;
  border-bottom: 2px solid #e4e7ed;
}

.order-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 600;
  color: #606266;
  padding: 0 24px;
  height: 44px;
  line-height: 44px;
  transition: all 0.3s ease;
}

.order-tabs :deep(.el-tabs__item:hover) {
  color: #667eea;
}

.order-tabs :deep(.el-tabs__item.is-active) {
  color: #667eea;
  font-weight: 700;
}

.order-tabs :deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  height: 3px;
  border-radius: 2px;
}

.search-filter-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.search-input,
.filter-select,
.filter-date {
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

.filter-date :deep(.el-date-editor) {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.filter-date :deep(.el-date-editor:hover) {
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.order-table-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 20px;
  transition: all 0.3s ease;
}

.order-table-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.user-name,
.user-phone {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.user-name .el-icon,
.user-phone .el-icon {
  color: #667eea;
  font-size: 16px;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
  background: #f5f7fa;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.product-item:hover {
  background: #e8eef5;
  transform: translateX(4px);
}

.product-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.product-quantity {
  font-size: 12px;
  font-weight: 600;
}

.order-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.price-main {
  font-size: 18px;
  font-weight: 700;
  color: #f56c6c;
  text-shadow: 0 1px 2px rgba(245, 108, 108, 0.1);
}

.price-discount {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.order-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.order-time .el-icon {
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

.refund-status-tag {
  font-size: 14px;
  padding: 8px 16px;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.refund-status-tag:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 154, 158, 0.4);
}

.refund-status-tag .el-icon {
  margin-right: 8px;
  font-size: 16px;
  animation: pulse 2s infinite;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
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

/* 自提确认对话框样式 */
.pickup-form {
  padding: 20px 0;
}

.disabled-input {
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  border-radius: 8px;
}

.full-width {
  width: 100%;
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

/* 订单详情弹窗样式 */
.order-detail-content {
  max-height: 600px;
  overflow-y: auto;
  padding-right: 12px;
}

.detail-section {
  margin-bottom: 28px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.detail-section:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 18px;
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

.final-price {
  font-size: 24px;
  font-weight: 700;
  color: #f56c6c;
  text-shadow: 0 2px 4px rgba(245, 108, 108, 0.2);
}

.no-data {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
}

/* 退款信息样式 */
.refund-info-section {
  border-left: 4px solid #f56c6c;
  padding-left: 20px;
  background: linear-gradient(135deg, #fff5f5 0%, #ffffff 100%);
  border-radius: 0 12px 12px 0;
}

.refund-descriptions {
  margin-top: 12px;
}

.refund-item {
  margin-bottom: 12px;
}

.refund-reason,
.refund-notes {
  line-height: 1.8;
  word-break: break-word;
  font-size: 14px;
  color: #606266;
}

.refund-amount {
  font-size: 20px;
  font-weight: 700;
  color: #f56c6c;
  text-shadow: 0 2px 4px rgba(245, 108, 108, 0.2);
}

/* 退款记录样式 */
.refund-records-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 24px;
  transition: all 0.3s ease;
}

.refund-records-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.refund-records-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e4e7ed;
}

.refund-records-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 滚动条样式 */
.order-detail-content::-webkit-scrollbar {
  width: 8px;
}

.order-detail-content::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f1f1f1 0%, #e8eef5 100%);
  border-radius: 4px;
}

.order-detail-content::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 4px;
  transition: all 0.3s ease;
}

.order-detail-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #a8a8a8 0%, #909090 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .order-list-container {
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
  
  .order-table-section {
    padding: 16px;
  }
  
  .action-buttons {
    gap: 4px;
  }
}
</style>