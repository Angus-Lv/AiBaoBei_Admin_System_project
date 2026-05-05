<template>
  <div class="point-exchange-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>积分兑换</h2>
      <p>管理会员的积分兑换记录和礼品，包括查看兑换详情、管理礼品、统计分析等操作</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalExchangeCount }}</h3>
          <p>总兑换次数</p>
        </div>
        <el-icon class="stat-icon"><ShoppingBag /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalPointsConsumed }}</h3>
          <p>总消耗积分</p>
        </div>
        <el-icon class="stat-icon"><Star /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ totalGifts }}</h3>
          <p>礼品总数</p>
        </div>
        <el-icon class="stat-icon"><Present /></el-icon>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-content">
          <h3>{{ todayExchangeCount }}</h3>
          <p>今日兑换</p>
        </div>
        <el-icon class="stat-icon"><Timer /></el-icon>
      </el-card>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" class="exchange-tabs">
      <!-- 兑换记录 -->
      <el-tab-pane label="兑换记录" name="records">
        <div class="toolbar">
          <div class="search-box">
            <el-input
              v-model="searchQuery"
              placeholder="搜索会员名称或礼品名称"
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
              <el-option label="待处理" value="pending" />
              <el-option label="已完成" value="completed" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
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

        <!-- 兑换记录表格 -->
        <div class="exchange-table">
          <el-table
            v-loading="loading"
            :data="paginatedExchangeRecords"
            style="width: 100%"
            border
            stripe
            highlight-current-row
          >
            <el-table-column prop="orderNo" label="兑换订单号" min-width="180" />
            <el-table-column label="会员信息" min-width="150">
              <template #default="scope">
                <div>{{ scope.row.memberNickname }}</div>
                <div class="member-phone">{{ scope.row.memberPhone }}</div>
              </template>
            </el-table-column>
            <el-table-column label="兑换礼品" min-width="150">
              <template #default="scope">
                <div>{{ scope.row.giftName }}</div>
                <div class="gift-points">{{ scope.row.giftPoints }}积分</div>
              </template>
            </el-table-column>
            <el-table-column prop="exchangeTime" label="兑换时间" min-width="180">
              <template #default="scope">
                {{ formatDate(scope.row.exchangeTime) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" size="small" @click="handleViewExchange(scope.row)">
                  <el-icon><View /></el-icon>
                  查看
                </el-button>
                <el-button
                  v-if="scope.row.status === 'pending'"
                  type="success"
                  size="small"
                  @click="handleCompleteExchange(scope.row)"
                >
                  <el-icon><Check /></el-icon>
                  完成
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
      </el-tab-pane>

      <!-- 礼品管理 -->
      <el-tab-pane label="礼品管理" name="gifts">
        <div class="toolbar">
          <el-button type="success" @click="handleAddGift">
            <el-icon><Plus /></el-icon>
            添加礼品
          </el-button>
        </div>

        <!-- 礼品列表 -->
        <div class="gifts-list">
          <el-card
            v-for="gift in gifts"
            :key="gift.id"
            class="gift-card"
            hoverable
          >
            <div class="gift-header">
              <h3>{{ gift.name }}</h3>
              <div class="gift-points">
                <el-tag type="warning" effect="dark">{{ gift.points }}积分</el-tag>
              </div>
            </div>
            <div class="gift-content">
              <div class="gift-image">
                <el-image
                  :src="gift.image || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gift%20icon%20simple%20design&image_size=square'"
                  fit="cover"
                  class="gift-img"
                />
              </div>
              <div class="gift-info">
                <p class="gift-description">{{ gift.description }}</p>
                <div class="gift-stats">
                  <span>库存: {{ gift.stock }}</span>
                  <span>已兑换: {{ gift.exchangedCount }}</span>
                  <span>状态: 
                    <el-tag :type="gift.status === 'active' ? 'success' : 'danger'">
                      {{ gift.status === 'active' ? '上架' : '下架' }}
                    </el-tag>
                  </span>
                </div>
              </div>
            </div>
            <div class="gift-actions">
              <el-button type="primary" size="small" @click="handleViewGift(gift)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button type="warning" size="small" @click="handleEditGift(gift)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDeleteGift(gift.id)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
              <el-button
                :type="gift.status === 'active' ? 'info' : 'success'"
                size="small"
                @click="handleToggleGiftStatus(gift)"
              >
                <el-icon>{{ gift.status === 'active' ? 'Close' : 'Check' }}</el-icon>
                {{ gift.status === 'active' ? '下架' : '上架' }}
              </el-button>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 兑换详情弹窗 -->
    <el-dialog
      v-model="exchangeDetailVisible"
      title="兑换详情"
      width="600px"
    >
      <div class="exchange-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="兑换订单号">{{ currentExchange.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="会员信息">
            <div>{{ currentExchange.memberNickname }}</div>
            <div>{{ currentExchange.memberPhone }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="兑换礼品">
            <div>{{ currentExchange.giftName }}</div>
            <div>{{ currentExchange.giftPoints }}积分</div>
          </el-descriptions-item>
          <el-descriptions-item label="收货信息">
            <div>{{ currentExchange.receiverName }} {{ currentExchange.receiverPhone }}</div>
            <div>{{ currentExchange.receiverAddress }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="兑换时间">{{ formatDate(currentExchange.exchangeTime) }}</el-descriptions-item>
          <el-descriptions-item label="完成时间">{{ currentExchange.completeTime ? formatDate(currentExchange.completeTime) : '未完成' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentExchange.status)">
              {{ getStatusText(currentExchange.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注">{{ currentExchange.remark || '无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 礼品详情弹窗 -->
    <el-dialog
      v-model="giftDetailVisible"
      title="礼品详情"
      width="600px"
    >
      <div class="gift-detail">
        <div class="gift-detail-image">
          <el-image
            :src="currentGift.image || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gift%20icon%20simple%20design&image_size=square'"
            fit="cover"
            class="detail-img"
          />
        </div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="礼品名称">{{ currentGift.name }}</el-descriptions-item>
          <el-descriptions-item label="所需积分">{{ currentGift.points }}</el-descriptions-item>
          <el-descriptions-item label="库存">{{ currentGift.stock }}</el-descriptions-item>
          <el-descriptions-item label="已兑换数量">{{ currentGift.exchangedCount }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentGift.status === 'active' ? 'success' : 'danger'">
              {{ currentGift.status === 'active' ? '上架' : '下架' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="礼品描述">{{ currentGift.description }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(currentGift.createTime) }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 添加/编辑礼品弹窗 -->
    <el-dialog
      v-model="giftDialogVisible"
      :title="isEditMode ? '编辑礼品' : '添加礼品'"
      width="600px"
    >
      <el-form :model="giftForm" label-width="100px" class="gift-form">
        <el-form-item label="礼品名称" prop="name">
          <el-input v-model="giftForm.name" placeholder="请输入礼品名称" />
        </el-form-item>
        <el-form-item label="所需积分" prop="points">
          <el-input-number v-model="giftForm.points" :min="10" :step="10" placeholder="请输入所需积分" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="giftForm.stock" :min="0" :step="1" placeholder="请输入库存数量" />
        </el-form-item>
        <el-form-item label="礼品图片" prop="image">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :on-change="handleImageChange"
            :file-list="imageFileList"
            list-type="picture"
          >
            <el-button type="primary">
              <el-icon><Plus /></el-icon>
              选择图片
            </el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="礼品描述" prop="description">
          <el-input
            v-model="giftForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入礼品描述"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="giftForm.status" placeholder="请选择状态">
            <el-option label="上架" value="active" />
            <el-option label="下架" value="inactive" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="giftDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveGift">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ShoppingBag,
  Star,
  Present,
  Timer,
  View,
  Check,
  Plus,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const activeTab = ref('records')
const searchQuery = ref('')
const filterStatus = ref('')
const dateRange = ref([] as any[])
const currentPage = ref(1)
const pageSize = ref(10)
const exchangeDetailVisible = ref(false)
const giftDetailVisible = ref(false)
const giftDialogVisible = ref(false)
const isEditMode = ref(false)
const imageFileList = ref<Array<{name: string; url: string}>>([])
const loading = ref(false)
const total = ref(0)

// 当前查看的兑换记录
const currentExchange = ref({
  orderNo: '',
  memberId: '',
  memberNickname: '',
  memberPhone: '',
  giftId: '',
  giftName: '',
  giftPoints: 0,
  receiverName: '',
  receiverPhone: '',
  receiverAddress: '',
  exchangeTime: '',
  completeTime: '',
  status: '',
  remark: ''
})

// 当前查看的礼品
const currentGift = ref({
  id: '',
  name: '',
  points: 0,
  stock: 0,
  exchangedCount: 0,
  image: '',
  description: '',
  status: 'active',
  createTime: ''
})

// 礼品表单
const giftForm = ref({
  name: '',
  points: 0,
  stock: 0,
  image: '',
  description: '',
  status: 'active'
})

// 兑换记录数据
const exchangeRecords = ref<Array<{
  id: string;
  orderNo: string;
  memberId: string;
  memberNickname: string;
  memberPhone: string;
  giftId: string;
  giftName: string;
  giftPoints: number;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  exchangeTime: string;
  completeTime: string;
  status: string;
  remark: string;
}>>([])

// 礼品数据
const gifts = ref<Array<{
  id: string;
  name: string;
  points: number;
  stock: number;
  exchangedCount: number;
  image: string;
  description: string;
  status: string;
  createTime: string;
}>>([])

// 计算属性：分页后的兑换记录（后端已分页）
const paginatedExchangeRecords = computed(() => {
  return exchangeRecords.value
})

// 统计数据
const totalExchangeCount = ref(0)
const totalPointsConsumed = ref(0)
const totalGifts = ref(0)
const todayExchangeCount = ref(0)

// 获取统计数据
const getStats = async () => {
  try {
    const response = await axios.get('/api/admin/points-exchanges/stats')
    totalExchangeCount.value = response.data.data.totalExchangeCount
    totalPointsConsumed.value = response.data.data.totalPointsConsumed
    totalGifts.value = response.data.data.totalGifts
    todayExchangeCount.value = response.data.data.todayExchangeCount
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取礼品列表
const getGifts = async () => {
  try {
    const response = await axios.get('/api/admin/points-products')
    gifts.value = response.data.data
  } catch (error) {
    console.error('获取礼品列表失败:', error)
  }
}

// 生命周期
onMounted(() => {
  getStats()
  handleSearch()
  getGifts()
  console.log('积分兑换页面初始化')
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'pending': 'warning',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return typeMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'pending': '待处理',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return textMap[status] || status
}

const handleSearch = async () => {
  loading.value = true
  try {
    const params: any = {
      keyword: searchQuery.value,
      status: filterStatus.value,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    
    const response = await axios.get('/api/admin/points-exchanges', { params })
    exchangeRecords.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取兑换记录失败')
    console.error('获取兑换记录失败:', error)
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

const handleViewExchange = (exchange: typeof exchangeRecords.value[0]) => {
  Object.assign(currentExchange.value, exchange)
  exchangeDetailVisible.value = true
}

const handleCompleteExchange = (exchange: typeof exchangeRecords.value[0]) => {
  ElMessageBox.confirm(
    '确定要完成这个兑换订单吗？',
    '完成确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(async () => {
    try {
      await axios.put(`/api/admin/points-exchanges/${exchange.id}/complete`)
      const index = exchangeRecords.value.findIndex(e => e.id === exchange.id)
      if (index !== -1) {
        const exchangeToUpdate = exchangeRecords.value[index]
        if (exchangeToUpdate) {
          exchangeToUpdate.status = 'completed'
          exchangeToUpdate.completeTime = new Date().toISOString()
        }
      }
      await getGifts() // 重新获取礼品列表，更新库存和已兑换数量
      await getStats() // 更新统计数据
      ElMessage.success('完成兑换成功')
    } catch (error) {
      ElMessage.error('完成兑换失败')
      console.error('完成兑换失败:', error)
    }
  }).catch(() => {
    // 取消操作
  })
}

const handleAddGift = () => {
  Object.assign(giftForm.value, {
    name: '',
    points: 0,
    stock: 0,
    image: '',
    description: '',
    status: 'active'
  })
  imageFileList.value = []
  isEditMode.value = false
  giftDialogVisible.value = true
}

const handleEditGift = (gift: typeof gifts.value[0]) => {
  Object.assign(giftForm.value, {
    name: gift.name,
    points: gift.points,
    stock: gift.stock,
    image: gift.image,
    description: gift.description,
    status: gift.status
  })
  if (gift.image) {
    imageFileList.value = [{
      name: 'gift-image',
      url: gift.image
    }]
  } else {
    imageFileList.value = []
  }
  Object.assign(currentGift.value, gift)
  isEditMode.value = true
  giftDialogVisible.value = true
}

const handleDeleteGift = async (giftId: string) => {
  ElMessageBox.confirm(
    '确定要删除这个礼品吗？',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await axios.delete(`/api/admin/points-products/${giftId}`)
      gifts.value = gifts.value.filter(gift => gift.id !== giftId)
      await getGifts() // 重新获取礼品列表
      await getStats() // 更新统计数据
      ElMessage.success('删除礼品成功')
    } catch (error) {
      ElMessage.error('删除礼品失败')
      console.error('删除礼品失败:', error)
    }
  }).catch(() => {
    // 取消删除
  })
}

const handleViewGift = (gift: typeof gifts.value[0]) => {
  Object.assign(currentGift.value, gift)
  giftDetailVisible.value = true
}

const handleToggleGiftStatus = async (gift: typeof gifts.value[0]) => {
  const newStatus = gift.status === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '上架' : '下架'
  
  ElMessageBox.confirm(
    `确定要${actionText}这个礼品吗？`,
    `${actionText}确认`,
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: newStatus === 'active' ? 'success' : 'warning'
    }
  ).then(async () => {
    try {
      await axios.put(`/api/admin/points-products/${gift.id}`, {
        status: newStatus
      })
      const index = gifts.value.findIndex(g => g.id === gift.id)
      if (index !== -1) {
        const giftToUpdate = gifts.value[index]
        if (giftToUpdate) {
          giftToUpdate.status = newStatus
        }
      }
      ElMessage.success(`${actionText}礼品成功`)
    } catch (error) {
      ElMessage.error(`${actionText}礼品失败`)
      console.error(`${actionText}礼品失败:`, error)
    }
  }).catch(() => {
    // 取消操作
  })
}

const handleImageChange = (file: any, fileList: any[]) => {
  // 处理图片选择
  console.log('Image changed:', file, fileList)
  // 这里可以实现图片上传逻辑
}

const handleSaveGift = async () => {
  try {
    if (isEditMode.value) {
      // 编辑礼品
      const response = await axios.put(`/api/admin/points-products/${currentGift.value.id}`, giftForm.value)
      const index = gifts.value.findIndex(g => g.id === currentGift.value.id)
      if (index !== -1) {
        gifts.value[index] = {
          ...gifts.value[index],
          ...response.data.data
        }
      }
    } else {
      // 添加礼品
      const response = await axios.post('/api/admin/points-products', giftForm.value)
      gifts.value.push(response.data.data)
    }
    giftDialogVisible.value = false
    await getGifts() // 重新获取礼品列表
    await getStats() // 更新统计数据
    ElMessage.success(isEditMode.value ? '编辑礼品成功' : '添加礼品成功')
  } catch (error) {
    ElMessage.error(isEditMode.value ? '编辑礼品失败' : '添加礼品失败')
    console.error(isEditMode.value ? '编辑礼品失败:' : '添加礼品失败:', error)
  }
}
</script>

<style scoped>
.point-exchange-container {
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

.exchange-tabs {
  margin-bottom: 30px;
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

.exchange-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 30px;
}

.exchange-table .el-table {
  border-radius: 8px;
  overflow: hidden;
}

.exchange-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.member-phone {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.gift-points {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.gifts-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.gift-card {
  transition: all 0.3s ease;
  border-radius: 8px;
  overflow: hidden;
}

.gift-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.12);
}

.gift-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e8e8e8;
}

.gift-header h3 {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.gift-content {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.gift-image {
  flex-shrink: 0;
}

.gift-img {
  width: 100px;
  height: 100px;
  border-radius: 8px;
}

.gift-info {
  flex: 1;
}

.gift-description {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin: 0 0 15px 0;
}

.gift-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  color: #333;
}

.gift-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 15px;
  border-top: 1px solid #e8e8e8;
}

.exchange-detail {
  padding: 20px 0;
}

.gift-detail {
  padding: 20px 0;
}

.gift-detail-image {
  text-align: center;
  margin-bottom: 20px;
}

.detail-img {
  width: 150px;
  height: 150px;
  border-radius: 8px;
}

.gift-form {
  max-height: 600px;
  overflow-y: auto;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .point-exchange-container {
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

  .gifts-list {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .gift-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .gift-image {
    margin-bottom: 15px;
  }

  .exchange-table {
    overflow-x: auto;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>