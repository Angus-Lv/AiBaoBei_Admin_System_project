<template>
  <div class="service-booking-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>预约管理</h2>
            <span class="header-subtitle">共 {{ total }} 个预约订单</span>
          </div>
          <div class="header-right">
            <el-radio-group v-model="activeServiceType" @change="handleServiceTypeChange">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="playground">儿童游乐场</el-radio-button>
              <el-radio-button label="photo">满月照</el-radio-button>
              <el-radio-button label="hair">理发</el-radio-button>
            </el-radio-group>
            <el-button type="primary" @click="handleRefresh" :icon="Refresh" style="margin-left: 16px;">
              刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <div class="search-filter-section">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索会员姓名、手机号"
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
          <el-col :span="6">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="预约开始日期"
              end-placeholder="预约结束日期"
              style="width: 100%"
              class="filter-date"
            />
          </el-col>
          <el-col :span="4">
            <el-select
              v-model="selectedStatus"
              placeholder="预约状态"
              clearable
              class="filter-select"
            >
              <el-option label="全部状态" value="all" />
              <el-option label="待确认" value="pending" />
              <el-option label="已确认" value="confirmed" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-button type="info" plain @click="handleResetFilter" :icon="RefreshLeft">
              重置
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <div class="booking-list-section">
        <el-table
          v-loading="loading"
          :data="filteredBookingList"
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :cell-style="{ padding: '16px 0' }"
          stripe
        >
          <el-table-column type="index" label="#" width="60" align="center" />
          <el-table-column prop="bookingNo" label="预约编号" width="150" align="center">
            <template #default="scope">
              <el-tag type="info" effect="plain" size="small">
                {{ scope.row.bookingNo }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="会员信息" min-width="200">
            <template #default="scope">
              <div class="member-info">
                <div class="member-name">
                  <el-icon><User /></el-icon>
                  {{ scope.row.memberName }}
                </div>
                <div class="member-phone">
                  <el-icon><Phone /></el-icon>
                  {{ scope.row.memberPhone }}
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="服务信息" min-width="200">
            <template #default="scope">
              <div class="service-info">
                <div class="service-name">{{ scope.row.serviceName }}</div>
                <div class="service-time">{{ formatDateTime(scope.row.serviceTime) }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="预约时间" width="170" align="center">
            <template #default="scope">
              <div class="booking-time">
                <el-icon><Clock /></el-icon>
                {{ formatDateTime(scope.row.bookingTime) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="预约状态" width="120" align="center">
            <template #default="scope">
              <el-tag
                :type="getStatusType(scope.row.status)"
                size="default"
                effect="dark"
              >
                {{ getStatusName(scope.row.status) }}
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
                  @click="handleViewBooking(scope.row)"
                >
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button
                  v-if="scope.row.status === 'pending'"
                  type="success"
                  size="small"
                  link
                  @click="handleConfirmBooking(scope.row)"
                >
                  <el-icon><Check /></el-icon>
                  确认
                </el-button>
                <el-button
                  v-if="scope.row.status === 'confirmed'"
                  type="success"
                  size="small"
                  link
                  @click="handleCompleteBooking(scope.row)"
                >
                  <el-icon><CircleCheck /></el-icon>
                  完成
                </el-button>
                <el-button
                  v-if="scope.row.status === 'pending' || scope.row.status === 'confirmed'"
                  type="danger"
                  size="small"
                  link
                  @click="handleCancelBooking(scope.row)"
                >
                  <el-icon><Close /></el-icon>
                  取消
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
    </el-card>
    
    <el-dialog
      v-model="detailDialogVisible"
      title="预约详情"
      width="500px"
      top="20px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <div v-if="currentBooking" class="booking-detail-content">
        <div class="detail-section">
          <h3 class="section-title">
            <el-icon><Ticket /></el-icon>
            预约详情
          </h3>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="预约编号">
              <el-tag type="info" effect="plain">{{ currentBooking.bookingNo }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="会员信息">
              <div class="member-info">
                <div class="member-name">{{ currentBooking.memberName }}</div>
                <div class="member-phone">{{ currentBooking.memberPhone }}</div>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="服务信息">
              <div class="service-info">
                <div class="service-name">{{ currentBooking.serviceName }}</div>
                <div class="service-type">服务类型：{{ getServiceTypeNameByServiceName(currentBooking.serviceName) }}</div>
                <div class="service-time">{{ formatDateTime(currentBooking.serviceTime) }}</div>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="预约时间">
              <el-icon><Clock /></el-icon>
              {{ formatDateTime(currentBooking.bookingTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="预约状态">
              <el-tag :type="getStatusType(currentBooking.status)" effect="dark">{{ getStatusName(currentBooking.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="备注">
              {{ currentBooking.remark || '无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div v-else class="no-data">
        <el-empty description="暂无预约信息" />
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
  Refresh,
  Search,
  View,
  Check,
  CircleCheck,
  Close,
  User,
  Phone,
  Clock,
  Ticket
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

const searchKeyword = ref('')
const dateRange = ref([])
const selectedStatus = ref('all')
const activeServiceType = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const detailDialogVisible = ref(false)
const currentBooking = ref(null)
const bookingList = ref([])

const serviceTypeMapping = {
  playground: ['儿童游乐场', '游乐场', '儿童乐园'],
  photo: ['满月照', '摄影', '拍照'],
  hair: ['理发', '剪发', '美发']
}

const allFilteredBookingList = computed(() => {
  let filtered = bookingList.value
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      (item.memberName && item.memberName.toLowerCase().includes(keyword)) ||
      (item.memberPhone && item.memberPhone.toLowerCase().includes(keyword))
    )
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = dateRange.value[0]
    const endDate = dateRange.value[1]
    filtered = filtered.filter(item => {
      const bookingTime = new Date(item.bookingTime)
      return bookingTime >= startDate && bookingTime <= endDate
    })
  }
  
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(item => item.status === selectedStatus.value)
  }
  
  if (activeServiceType.value !== 'all') {
    const serviceNames = serviceTypeMapping[activeServiceType.value] || []
    filtered = filtered.filter(item => {
      const serviceName = item.serviceName || ''
      return serviceNames.some(name => serviceName.includes(name))
    })
  }
  
  return filtered
})

const filteredBookingList = computed(() => {
  const list = allFilteredBookingList.value
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return list.slice(start, end)
})

const total = computed(() => allFilteredBookingList.value.length)

const getStatusType = (status) => {
  const statusMap = {
    'pending': 'warning',
    'confirmed': 'info',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusName = (status) => {
  const statusNameMap = {
    'pending': '待确认',
    'confirmed': '已确认',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return statusNameMap[status] || status
}

const getServiceTypeName = (serviceType) => {
  const serviceTypeNameMap = {
    'playground': '儿童游乐场',
    'photo': '满月照',
    'hair': '理发'
  }
  return serviceTypeNameMap[serviceType] || serviceType
}

const getServiceTypeNameByServiceName = (serviceName) => {
  if (!serviceName) return '未知'
  
  for (const [type, names] of Object.entries(serviceTypeMapping)) {
    if (names.some(name => serviceName.includes(name))) {
      return getServiceTypeName(type)
    }
  }
  return serviceName
}

const formatDateTime = (date) => {
  if (!date) return ''
  
  let d
  if (typeof date === 'string' && date.includes('CST')) {
    const datePart = date.split(' ').slice(0, 5).join(' ')
    d = new Date(datePart)
  } else {
    d = new Date(date)
  }
  
  if (isNaN(d.getTime())) {
    return date
  }
  
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const formatDateStr = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const handleRefresh = async () => {
  await handleSearch()
  ElMessage.success('数据已刷新')
}

const handleResetFilter = () => {
  searchKeyword.value = ''
  dateRange.value = []
  selectedStatus.value = 'all'
  activeServiceType.value = 'all'
  currentPage.value = 1
  handleSearch()
}

const handleServiceTypeChange = () => {
  currentPage.value = 1
}

const handleSearch = async () => {
  loading.value = true
  currentPage.value = 1
  try {
    const params = {
      page: 1,
      pageSize: 9999
    }
    
    const response = await axios.get('/api/admin/bookings/list', { params })
    if (response.data && response.data.data) {
      bookingList.value = response.data.data.list || []
    } else {
      bookingList.value = []
    }
  } catch (error) {
    ElMessage.error('获取预约列表失败')
    console.error('获取预约列表失败:', error)
    bookingList.value = []
  } finally {
    loading.value = false
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

const handleViewBooking = (booking) => {
  currentBooking.value = booking
  detailDialogVisible.value = true
}

const handleConfirmBooking = (booking) => {
  ElMessageBox.confirm('确定要确认该预约吗？', '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/bookings/${booking.id}/confirm`)
      booking.status = 'confirmed'
      ElMessage.success('预约确认成功')
    } catch (error) {
      ElMessage.error('预约确认失败')
    }
  }).catch(() => {
  })
}

const handleCancelBooking = (booking) => {
  ElMessageBox.confirm('确定要取消该预约吗？', '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/bookings/${booking.id}/cancel`)
      booking.status = 'cancelled'
      ElMessage.success('预约取消成功')
    } catch (error) {
      ElMessage.error('预约取消失败')
    }
  }).catch(() => {})
}

function handleCompleteBooking(booking) {
  ElMessageBox.confirm('确定要标记该预约为已完成吗？', '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      await axios.put(`/api/admin/bookings/${booking.id}/complete`)
      booking.status = 'completed'
      ElMessage.success('预约已完成')
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

onMounted(async () => {
  await handleSearch()
})
</script>

<style scoped>
.service-booking-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.service-booking-container :deep(.el-card) {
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

.header-right {
  display: flex;
  align-items: center;
}

.service-type {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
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

.booking-list-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  padding: 20px;
  transition: all 0.3s ease;
}

.booking-list-section:hover {
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
}

.member-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.member-name,
.member-phone {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.member-name .el-icon,
.member-phone .el-icon {
  color: #667eea;
  font-size: 16px;
}

.service-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.service-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.service-time {
  font-size: 12px;
  color: #909399;
}

.booking-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.booking-time .el-icon {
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

.booking-detail-content {
  max-height: 500px;
  overflow-y: auto;
  padding-right: 12px;
}

.detail-section {
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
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

.booking-detail-content::-webkit-scrollbar {
  width: 6px;
}

.booking-detail-content::-webkit-scrollbar-track {
  background: linear-gradient(135deg, #f1f1f1 0%, #e8eef5 100%);
  border-radius: 3px;
}

.booking-detail-content::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #c1c1c1 0%, #a8a8a8 100%);
  border-radius: 3px;
  transition: all 0.3s ease;
}

.booking-detail-content::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #a8a8a8 0%, #909090 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

@media (max-width: 1200px) {
  .service-booking-container {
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
  
  .booking-list-section {
    padding: 16px;
  }
  
  .action-buttons {
    gap: 4px;
  }
}
</style>