<template>
  <div class="stock-management-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>库存管理</h2>
          <el-button type="primary" @click="handleBatchAdjust">
            <el-icon><Edit /></el-icon>
            批量调整库存
          </el-button>
        </div>
      </template>
      
      <!-- 搜索和筛选 -->
      <div class="search-filter-section">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索商品名称或规格"
              prefix-icon="Search"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #append>
                <el-button @click="handleSearch">搜索</el-button>
              </template>
            </el-input>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="selectedCategory"
              placeholder="选择分类"
              clearable
            >
              <el-option label="全部" value="all" />
              <el-option
                v-for="category in categories"
                :key="category.value"
                :label="category.name"
                :value="category.value"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="stockStatus"
              placeholder="库存状态"
              clearable
            >
              <el-option label="全部" value="all" />
              <el-option label="库存充足" value="sufficient" />
              <el-option label="库存不足" value="insufficient" />
              <el-option label="无库存" value="out" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="info" @click="handleResetFilter">
              重置筛选
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <!-- 库存统计 -->
      <div class="stock-stats-section">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-icon total-icon">
                  <el-icon><Goods /></el-icon>
                </div>
                <div class="stat-info">
                  <h3 class="stat-title">商品总数</h3>
                  <p class="stat-value">{{ totalProducts }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-icon sufficient-icon">
                  <el-icon><Check /></el-icon>
                </div>
                <div class="stat-info">
                  <h3 class="stat-title">库存充足</h3>
                  <p class="stat-value">{{ sufficientProducts }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-icon insufficient-icon">
                  <el-icon><Warning /></el-icon>
                </div>
                <div class="stat-info">
                  <h3 class="stat-title">库存不足</h3>
                  <p class="stat-value">{{ insufficientProducts }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stat-card" shadow="hover">
              <div class="stat-content">
                <div class="stat-icon out-icon">
                  <el-icon><Close /></el-icon>
                </div>
                <div class="stat-info">
                  <h3 class="stat-title">无库存</h3>
                  <p class="stat-value">{{ outOfStockProducts }}</p>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      
      <!-- 库存列表 -->
      <div class="stock-table-section">
        <el-table
          v-loading="loading"
          :data="filteredProducts"
          style="width: 100%"
          border
        >
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column prop="image" label="商品图片" width="120">
            <template #default="scope">
              <el-image
                :src="scope.row.image"
                fit="cover"
                style="width: 60px; height: 60px"
                preview-src-list="[scope.row.image]"
              />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="商品名称" min-width="200">
            <template #default="scope">
              <div class="product-name">
                {{ scope.row.name }}
                <el-tag v-if="scope.row.isSeckill" size="small" type="danger">
                  秒杀
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="spec" label="规格" width="150" />
          <el-table-column prop="category" label="分类" width="120">
            <template #default="scope">
              <el-tag size="small">
                {{ categoryMap[scope.row.category] || scope.row.category }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="stock" label="当前库存" width="120">
            <template #default="scope">
              <div :class="{
                'sufficient-stock': scope.row.stock >= 50,
                'low-stock': scope.row.stock > 0 && scope.row.stock < 50,
                'out-of-stock': scope.row.stock === 0
              }">
                {{ scope.row.stock }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="库存操作" width="200" fixed="right">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="handleAdjustStock(scope.row)"
              >
                调整
              </el-button>
              <el-button
                type="success"
                size="small"
                @click="handleViewDetail(scope.row)"
              >
                详情
              </el-button>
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
    
    <!-- 调整库存对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        :model="formData"
        :rules="formRules"
        ref="formRef"
        label-width="120px"
      >
        <el-form-item label="商品名称">
          <el-input v-model="formData.name" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input v-model="formData.stock" disabled />
        </el-form-item>
        <el-form-item label="调整类型" prop="adjustType">
          <el-radio-group v-model="formData.adjustType">
            <el-radio label="increase">增加库存</el-radio>
            <el-radio label="decrease">减少库存</el-radio>
            <el-radio label="set">设置库存</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="adjustAmount">
          <el-input-number 
            v-model="formData.adjustAmount" 
            :min="formData.adjustType === 'decrease' ? 1 : 0" 
            placeholder="请输入调整数量" 
          />
        </el-form-item>
        <el-form-item label="调整原因" prop="adjustReason">
          <el-input
            v-model="formData.adjustReason"
            type="textarea"
            rows="3"
            placeholder="请输入调整原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Edit,
  Search,
  Goods,
  Check,
  Warning,
  Close
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

// 响应式数据
const searchKeyword = ref('')
const selectedCategory = ref('all')
const stockStatus = ref('all')
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('调整库存')
const formRef = ref(null)

// 分类数据（从后端获取）
const categories = ref([]) // 分类列表
const categoryMap = ref({}) // 分类映射

// 商品数据
const productList = ref([])

// 表单数据
const formData = ref({
  id: '',
  name: '',
  stock: 0,
  adjustType: 'increase',
  adjustAmount: 0,
  adjustReason: ''
})

// 表单验证规则
const formRules = ref({
  adjustType: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  adjustAmount: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  adjustReason: [{ required: true, message: '请输入调整原因', trigger: 'blur' }]
})

// 计算属性：过滤后的商品列表
const filteredProducts = computed(() => {
  let filtered = productList.value
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(keyword) || 
      item.spec.toLowerCase().includes(keyword)
    )
  }
  
  // 分类筛选
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(item => item.category === selectedCategory.value)
  }
  
  // 库存状态筛选
  if (stockStatus.value !== 'all') {
    switch (stockStatus.value) {
      case 'sufficient':
        filtered = filtered.filter(item => item.stock >= 50)
        break
      case 'insufficient':
        filtered = filtered.filter(item => item.stock > 0 && item.stock < 50)
        break
      case 'out':
        filtered = filtered.filter(item => item.stock === 0)
        break
    }
  }
  
  // 计算总数
  total.value = filtered.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 计算属性：库存统计
const totalProducts = computed(() => productList.value.length)

const sufficientProducts = computed(() => 
  productList.value.filter(item => item.stock >= 50).length
)

const insufficientProducts = computed(() => 
  productList.value.filter(item => item.stock > 0 && item.stock < 50).length
)

const outOfStockProducts = computed(() => 
  productList.value.filter(item => item.stock === 0).length
)

// 生命周期
onMounted(async () => {
  // 初始化数据
  await fetchCategories()
  await handleSearch()
})

/**
 * 获取分类数据
 * 功能：从后端获取分类列表并生成分类映射
 */
const fetchCategories = async () => {
  try {
    const response = await axios.get('/api/admin/categories')
    // 过滤掉后端返回的"全部"选项，因为前端已经手动添加了
    categories.value = (response.data.data || []).filter(category => category.value !== 'all')
    // 生成分类映射
    categoryMap.value = {}
    categories.value.forEach(category => {
      categoryMap.value[category.value] = category.name
    })
  } catch (error) {
    ElMessage.error('获取分类列表失败')
    console.error('Error fetching categories:', error)
  }
}

// 搜索
const handleSearch = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/goods/list', {
      params: {
        keyword: searchKeyword.value,
        category: selectedCategory.value === 'all' ? '' : selectedCategory.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    productList.value = response.data.data.list
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取商品列表失败')
    console.error('获取商品列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置筛选
const handleResetFilter = () => {
  searchKeyword.value = ''
  selectedCategory.value = 'all'
  stockStatus.value = 'all'
  currentPage.value = 1
  handleSearch()
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  handleSearch()
}

// 当前页码变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  handleSearch()
}

// 批量调整库存
const handleBatchAdjust = () => {
  // 这里可以实现批量调整库存的功能
  console.log('批量调整库存')
}

// 调整库存
const handleAdjustStock = (product) => {
  dialogTitle.value = '调整库存'
  formData.value = {
    id: product.id,
    name: product.name,
    stock: product.stock,
    adjustType: 'increase',
    adjustAmount: 0,
    adjustReason: ''
  }
  dialogVisible.value = true
}

// 查看详情
const handleViewDetail = (product) => {
  // 这里可以实现查看库存详情的功能
  console.log('查看库存详情:', product)
}

// 提交表单
const handleSubmitForm = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 计算新库存
        let newStock = formData.value.stock
        if (formData.value.adjustType === 'increase') {
          newStock += formData.value.adjustAmount
        } else if (formData.value.adjustType === 'decrease') {
          newStock -= formData.value.adjustAmount
          if (newStock < 0) {
            ElMessage.error('库存不足，无法减少')
            return
          }
        } else if (formData.value.adjustType === 'set') {
          newStock = formData.value.adjustAmount
          if (newStock < 0) {
            ElMessage.error('库存不能为负数')
            return
          }
        }
        
        // 调用API更新库存
        await axios.put(`/api/admin/goods/${formData.value.id}`, {
          stock: newStock
        })
        
        // 更新本地数据
        const index = productList.value.findIndex(item => item.id === formData.value.id)
        if (index !== -1) {
          productList.value[index].stock = newStock
        }
        
        ElMessage.success('库存调整成功')
        dialogVisible.value = false
      } catch (error) {
        ElMessage.error('库存调整失败')
        console.error('调整库存失败:', error)
      }
    }
  })
}
</script>

<style scoped>
.stock-management-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.search-filter-section {
  margin-bottom: 20px;
}

.stock-stats-section {
  margin-bottom: 20px;
}

.stock-table-section {
  margin-top: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.stat-card {
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.total-icon {
  background-color: rgba(64, 158, 255, 0.1);
  color: #409EFF;
}

.sufficient-icon {
  background-color: rgba(103, 194, 58, 0.1);
  color: #67C23A;
}

.insufficient-icon {
  background-color: rgba(230, 162, 60, 0.1);
  color: #E6A23C;
}

.out-icon {
  background-color: rgba(245, 108, 108, 0.1);
  color: #F56C6C;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin: 0 0 5px 0;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.sufficient-stock {
  color: #67C23A;
  font-weight: bold;
}

.low-stock {
  color: #E6A23C;
  font-weight: bold;
}

.out-of-stock {
  color: #F56C6C;
  font-weight: bold;
}

.product-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>

<style>
/* 全局样式 */
.el-table .el-table__row:hover {
  background-color: #f5f7fa;
}

.el-table .el-table__cell {
  padding: 12px 0;
}

.el-form-item {
  margin-bottom: 20px;
}
</style>