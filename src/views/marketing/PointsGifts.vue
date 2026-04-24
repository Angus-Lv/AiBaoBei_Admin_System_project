<template>
  <div class="points-gifts-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>积分礼品管理</h2>
      <p>管理积分兑换的礼品，包括添加、编辑、删除和查看礼品详情</p>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索礼品名称"
          prefix-icon="Search"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
      <el-button type="success" @click="handleAddGift">
        <el-icon><Plus /></el-icon>
        添加礼品
      </el-button>
    </div>

    <!-- 礼品列表 -->
    <div class="gifts-list">
      <el-card class="gift-card" v-for="gift in filteredGifts" :key="gift.id" hoverable>
        <div class="gift-header">
          <h3>{{ gift.name }}</h3>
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
          </div>
        </div>
        <div class="gift-content">
          <div class="gift-info">
            <div class="info-item">
              <span class="label">所需积分：</span>
              <span class="value">{{ gift.points }}</span>
            </div>
            <div class="info-item">
              <span class="label">库存：</span>
              <span class="value">{{ gift.stock }}</span>
            </div>
            <div class="info-item">
              <span class="label">状态：</span>
              <el-tag :type="gift.status === 'active' ? 'success' : 'danger'">
                {{ gift.status === 'active' ? '上架' : '下架' }}
              </el-tag>
            </div>
          </div>
          <div class="gift-description">
            <h4>礼品描述：</h4>
            <p>{{ gift.description }}</p>
          </div>
          <div class="gift-images" v-if="gift.images && gift.images.length > 0">
            <h4>礼品图片：</h4>
            <div class="images-list">
              <el-image
                v-for="(image, index) in gift.images"
                :key="index"
                :src="image"
                fit="cover"
                class="gift-image"
                preview-src-list="[image]"
              />
            </div>
          </div>
        </div>
        <div class="gift-footer">
          <span class="create-time">创建时间：{{ formatDate(gift.createTime) }}</span>
          <span class="update-time">更新时间：{{ formatDate(gift.updateTime) }}</span>
        </div>
      </el-card>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredGifts.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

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
          <el-input-number v-model="giftForm.points" :min="1" :step="10" placeholder="请输入所需积分" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="giftForm.stock" :min="0" :step="1" placeholder="请输入库存数量" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="giftForm.status" placeholder="请选择状态">
            <el-option label="上架" value="active" />
            <el-option label="下架" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="礼品描述" prop="description">
          <el-input
            v-model="giftForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入礼品描述"
          />
        </el-form-item>
        <el-form-item label="礼品图片" prop="images">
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
            <template #tip>
              <div class="el-upload__tip">
                支持 JPG、PNG 格式，单张图片不超过 2MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="giftDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveGift">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 礼品详情弹窗 -->
    <el-dialog
      v-model="giftDetailVisible"
      title="礼品详情"
      width="800px"
    >
      <div class="gift-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="礼品名称">{{ currentGift.name }}</el-descriptions-item>
          <el-descriptions-item label="所需积分">{{ currentGift.points }}</el-descriptions-item>
          <el-descriptions-item label="库存">{{ currentGift.stock }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentGift.status === 'active' ? 'success' : 'danger'">
              {{ currentGift.status === 'active' ? '上架' : '下架' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="礼品描述">{{ currentGift.description }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(currentGift.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDate(currentGift.updateTime) }}</el-descriptions-item>
        </el-descriptions>
        <div class="detail-images" v-if="currentGift.images && currentGift.images.length > 0">
          <h4>礼品图片：</h4>
          <div class="images-grid">
            <el-image
              v-for="(image, index) in currentGift.images"
              :key="index"
              :src="image"
              fit="cover"
              class="detail-image"
              preview-src-list="[image]"
            />
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus,
  Edit,
  Delete,
  View
} from '@element-plus/icons-vue'
import axios from 'axios'

// 响应式数据
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const giftDialogVisible = ref(false)
const giftDetailVisible = ref(false)
const isEditMode = ref(false)
const imageFileList = ref([])

// 礼品表单数据
const giftForm = ref({
  name: '',
  points: 0,
  stock: 0,
  status: 'active',
  description: '',
  images: [] as string[]
})

// 当前查看的礼品
const currentGift = ref({
  id: '',
  name: '',
  points: 0,
  stock: 0,
  status: 'active',
  description: '',
  images: [] as string[],
  createTime: '',
  updateTime: ''
})

// 礼品数据（从后端获取）
const gifts = ref([])

// 计算属性：过滤后的礼品列表
const filteredGifts = computed(() => {
  let result = gifts.value
  
  // 搜索过滤
  if (searchQuery.value) {
    result = result.filter(gift => 
      gift.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  return result
})

// 生命周期
onMounted(async () => {
  // 初始化数据
  await handleSearch()
})

// 方法
const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
}

const handleSearch = async () => {
  try {
    const response = await axios.get('/api/admin/points-gifts/list', {
      params: {
        keyword: searchQuery.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    gifts.value = response.data.data.list
  } catch (error) {
    ElMessage.error('获取礼品列表失败')
    console.error('获取礼品列表失败:', error)
  }
}

const handleSizeChange = async (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  await handleSearch()
}

const handleCurrentChange = async (current: number) => {
  currentPage.value = current
  await handleSearch()
}

const handleAddGift = () => {
  Object.assign(giftForm, {
    name: '',
    points: 0,
    stock: 0,
    status: 'active',
    description: '',
    images: []
  })
  imageFileList.value = []
  isEditMode.value = false
  giftDialogVisible.value = true
}

const handleEditGift = (gift: any) => {
  Object.assign(giftForm, {
    name: gift.name,
    points: gift.points,
    stock: gift.stock,
    status: gift.status,
    description: gift.description,
    images: [...gift.images]
  })
  imageFileList.value = gift.images.map((url: string, index: number) => ({
    name: `image-${index}`,
    url
  }))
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
      await axios.delete(`/api/admin/points-gifts/${giftId}`)
      gifts.value = gifts.value.filter(gift => gift.id !== giftId)
      ElMessage.success('删除礼品成功')
    } catch (error) {
      ElMessage.error('删除礼品失败')
      console.error('删除礼品失败:', error)
    }
  }).catch(() => {
    // 取消删除
  })
}

const handleViewGift = (gift: any) => {
  Object.assign(currentGift, gift)
  giftDetailVisible.value = true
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
      await axios.put(`/api/admin/points-gifts/${currentGift.value.id}`, giftForm.value)
      const index = gifts.value.findIndex(gift => gift.id === currentGift.value.id)
      if (index !== -1) {
        const existingGift = gifts.value[index]
        if (existingGift) {
          gifts.value[index] = {
            id: existingGift.id,
            createTime: existingGift.createTime,
            ...giftForm.value,
            updateTime: new Date()
          }
        }
      }
      ElMessage.success('编辑礼品成功')
    } else {
      // 添加礼品
      const response = await axios.post('/api/admin/points-gifts', giftForm.value)
      const newGift = response.data.data
      gifts.value.unshift(newGift)
      ElMessage.success('添加礼品成功')
    }
    giftDialogVisible.value = false
    await handleSearch()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('保存礼品失败:', error)
  }
}
</script>

<style scoped>
.points-gifts-container {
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

.gifts-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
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

.gift-actions {
  display: flex;
  gap: 5px;
}

.gift-content {
  margin-bottom: 15px;
}

.gift-info {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 15px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.info-item .label {
  font-size: 14px;
  color: #666;
}

.info-item .value {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.gift-description {
  margin-bottom: 15px;
}

.gift-description h4 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.gift-description p {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin: 0;
}

.gift-images {
  margin-bottom: 15px;
}

.gift-images h4 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.images-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.gift-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  object-fit: cover;
}

.gift-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #e8e8e8;
  font-size: 12px;
  color: #999;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.gift-form {
  max-height: 500px;
  overflow-y: auto;
}

.gift-detail {
  max-height: 600px;
  overflow-y: auto;
}

.detail-images {
  margin-top: 20px;
}

.detail-images h4 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.images-grid {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.detail-image {
  width: 120px;
  height: 120px;
  border-radius: 4px;
  object-fit: cover;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .points-gifts-container {
    padding: 10px;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .search-box {
    justify-content: center;
  }

  .search-box .el-input {
    width: 100%;
    max-width: 300px;
  }

  .gifts-list {
    grid-template-columns: 1fr;
  }

  .gift-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .gift-actions {
    align-self: flex-end;
  }

  .gift-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .gift-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>