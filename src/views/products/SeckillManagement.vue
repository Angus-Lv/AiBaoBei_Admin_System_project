<template>
  <div class="seckill-management-container">
    <el-card shadow="hover" class="main-card">
      <template #header>
        <div class="card-header">
          <h2>秒杀管理</h2>
          <el-button type="primary" @click="handleAddProduct" class="add-button">
            <el-icon><Plus /></el-icon>
            添加商品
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
              class="search-input"
            >
              <template #append>
                <el-button @click="handleSearch" class="search-button">搜索</el-button>
              </template>
            </el-input>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="selectedCategory"
              placeholder="选择分类"
              clearable
              class="filter-select"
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
              v-model="selectedStatus"
              placeholder="选择状态"
              clearable
              class="filter-select"
            >
              <el-option label="全部" value="all" />
              <el-option label="上架" value="active" />
              <el-option label="下架" value="inactive" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="info" @click="handleResetFilter" class="reset-button">
              重置筛选
            </el-button>
          </el-col>
        </el-row>
      </div>
      
      <!-- 商品列表 -->
      <div class="product-table-section">
        <el-table
          v-loading="loading"
          :data="filteredProducts"
          style="width: 100%"
          border
          class="product-table"
        >
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column prop="image" label="商品图片" width="120">
            <template #default="scope">
              <el-image
                :src="scope.row.image"
                fit="cover"
                style="width: 60px; height: 60px"
                preview-src-list="[scope.row.image]"
                class="product-image"
              />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="商品名称" min-width="220">
            <template #default="scope">
              <div class="product-name">
                {{ scope.row.name }}
                <el-tag v-if="scope.row.isSeckill" size="small" type="danger" class="status-tag">
                  秒杀
                </el-tag>
                <el-tag v-if="scope.row.isPackage" size="small" type="warning" class="status-tag">
                  套餐
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="spec" label="规格" width="150" />
          <el-table-column prop="category" label="分类" width="120">
            <template #default="scope">
              <el-tag size="small" class="category-tag">
                {{ categoryMap[scope.row.category] || scope.row.category }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="价格" width="180">
            <template #default="scope">
              <div>
                <div class="price">
                  ¥{{ scope.row.price }}
                  <span v-if="scope.row.originalPrice" class="original-price">
                    ¥{{ scope.row.originalPrice }}
                  </span>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="sales" label="销量" width="100" />
          <el-table-column prop="stock" label="库存" width="120">
            <template #default="scope">
              <div :class="{'low-stock': scope.row.stock < 50}">
                {{ scope.row.stock }}
                <span v-if="scope.row.stock < 50" class="stock-warning">
                  (库存不足)
                </span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-switch
                v-model="scope.row.status"
                active-value="active"
                inactive-value="inactive"
                @change="handleStatusChange(scope.row)"
                class="status-switch"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="180" fixed="right">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleEditProduct(scope.row)"
                  class="action-button edit-button"
                >
                  编辑
                </el-button>
                <el-button
                  type="info"
                  size="small"
                  @click="handleViewProduct(scope.row)"
                  class="action-button view-button"
                >
                  查看
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDeleteProduct(scope.row.id)"
                  class="action-button delete-button"
                >
                  删除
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
            class="pagination"
          />
        </div>
      </div>
    </el-card>
    
    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="70%"
      destroy-on-close
      class="product-dialog"
    >
      <el-form
        :model="formData"
        :rules="formRules"
        ref="formRef"
        label-width="120px"
        class="product-form"
      >
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入商品名称" class="form-input" />
        </el-form-item>
        <el-form-item label="商品分类" prop="category">
          <el-select v-model="formData.category" placeholder="请选择商品分类" @change="handleCategoryChange" class="form-select">
            <el-option
              v-for="category in categories"
              :key="category.value"
              :label="category.name"
              :value="category.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="商品规格" prop="spec">
          <el-select v-model="formData.spec" placeholder="请选择商品规格" v-if="formData.category && subCategoryOptions.length > 0" class="form-select">
            <el-option 
              v-for="option in subCategoryOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value" 
            />
          </el-select>
          <el-input v-model="formData.spec" placeholder="请输入商品规格" v-else class="form-input" />
        </el-form-item>
        <el-form-item label="商品价格" prop="price">
          <el-input-number v-model="formData.price" :min="0" :step="0.01" placeholder="请输入商品价格" class="form-input-number" />
        </el-form-item>
        <el-form-item label="原价" prop="originalPrice">
          <el-input-number v-model="formData.originalPrice" :min="0" :step="0.01" placeholder="请输入原价" class="form-input-number" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="formData.stock" :min="0" placeholder="请输入库存" class="form-input-number" />
        </el-form-item>
        <el-form-item label="商品图片" prop="image">
          <el-upload
            class="upload-demo image-upload"
            action="/api/upload"
            :on-success="handleImageUpload"
            :on-change="handleImageChange"
            :limit="1"
            :file-list="fileList"
            list-type="picture"
          >
            <el-button type="primary" class="upload-button">
              <el-icon><Upload /></el-icon>
              上传图片
            </el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="是否秒杀" prop="isSeckill">
          <el-switch v-model="formData.isSeckill" disabled class="form-switch" />
        </el-form-item>
        <el-form-item label="是否套餐" prop="isPackage">
          <el-switch v-model="formData.isPackage" class="form-switch" />
        </el-form-item>
        <el-form-item label="套餐商品" prop="packageItems" v-if="formData.isPackage">
          <div class="package-items-container">
            <div v-for="(item, index) in formData.packageItems" :key="index" class="package-item">
              <el-select v-model="item.productId" placeholder="选择商品" style="width: 200px; margin-right: 10px;" class="form-select">
                <el-option 
                  v-for="product in availableProducts" 
                  :key="product.id" 
                  :label="product.name" 
                  :value="product.id" 
                />
              </el-select>
              <el-input-number v-model="item.quantity" :min="1" placeholder="数量" style="width: 120px; margin-right: 10px;" class="form-input-number" />
              <el-button type="danger" size="small" @click="removePackageItem(index)" class="remove-button">删除</el-button>
            </div>
            <el-button type="primary" size="small" @click="addPackageItem" style="margin-top: 10px;" class="add-package-item-button">
              <el-icon><Plus /></el-icon>
              添加商品
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="商品状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-value="active"
            inactive-value="inactive"
            class="form-switch"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false" class="dialog-button cancel-button">取消</el-button>
          <el-button type="primary" @click="handleSubmitForm" class="dialog-button confirm-button" :loading="submitting">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 商品详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="商品详情"
      width="70%"
      destroy-on-close
      class="product-dialog"
    >
      <div v-if="currentProduct" class="product-detail">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="product-image">
              <el-image
                :src="currentProduct.image"
                fit="cover"
                class="detail-image"
              />
            </div>
          </el-col>
          <el-col :span="16">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="商品名称" :span="2">
                <h3 class="product-name">{{ currentProduct.name }}</h3>
              </el-descriptions-item>
              <el-descriptions-item label="商品分类">
                <el-tag size="small">{{ categoryMap[currentProduct.category] || currentProduct.category }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="商品规格">
                {{ currentProduct.spec }}
              </el-descriptions-item>
              <el-descriptions-item label="商品价格">
                <div class="detail-price">
                  ¥{{ currentProduct.price }}
                  <span v-if="currentProduct.originalPrice" class="detail-original-price">
                    ¥{{ currentProduct.originalPrice }}
                  </span>
                </div>
              </el-descriptions-item>
              <el-descriptions-item label="销量">
                {{ currentProduct.sales }}
              </el-descriptions-item>
              <el-descriptions-item label="库存">
                <span :class="{'low-stock': currentProduct.stock < 50}">
                  {{ currentProduct.stock }}
                  <span v-if="currentProduct.stock < 50" class="stock-warning">(库存不足)</span>
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="是否秒杀">
                <el-tag type="danger" v-if="currentProduct.isSeckill">是</el-tag>
                <el-tag type="info" v-else>否</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="是否套餐">
                <el-tag type="warning" v-if="currentProduct.isPackage">是</el-tag>
                <el-tag type="info" v-else>否</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="商品状态">
                <el-tag type="success" v-if="currentProduct.status === 'active'">正常</el-tag>
                <el-tag type="danger" v-else>下架</el-tag>
              </el-descriptions-item>
            </el-descriptions>
            
            <!-- 套餐商品详情 -->
            <div v-if="currentProduct.isPackage && currentProduct.packageItems && currentProduct.packageItems.length > 0" class="package-details">
              <h4>套餐包含商品：</h4>
              <el-table :data="currentProduct.packageItems" style="width: 100%" border>
                <el-table-column label="商品名称" min-width="200">
                  <template #default="scope">
                    {{ productList.find(item => item.id === scope.row.productId)?.name || '未知商品' }}
                  </template>
                </el-table-column>
                <el-table-column label="数量" width="100">
                  {{ scope.row.quantity }}
                </el-table-column>
              </el-table>
            </div>
          </el-col>
        </el-row>
      </div>
      <div v-else class="no-data">
        <el-empty description="暂无商品信息" />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="detailDialogVisible = false">
            <el-icon><Close /></el-icon>
            关闭
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Plus,
  Search,
  Upload,
  Close
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

/**
 * 秒杀管理页面组件
 * 功能：秒杀商品的增删改查、分类管理、状态管理、套餐管理、图片上传
 * 特点：默认选择秒杀状态，添加商品时锁定为秒杀状态
 */

// 响应式数据
const searchKeyword = ref('') // 搜索关键词
const selectedCategory = ref('all') // 选中的分类
const selectedStatus = ref('all') // 选中的状态
const currentPage = ref(1) // 当前页码
const pageSize = ref(20) // 每页条数
const total = ref(0) // 总记录数
const loading = ref(false) // 加载状态
const dialogVisible = ref(false) // 添加/编辑对话框可见性
const detailDialogVisible = ref(false) // 详情对话框可见性
const dialogTitle = ref('添加商品') // 对话框标题
const formRef = ref(null) // 表单引用
const fileList = ref([]) // 文件列表
const submitting = ref(false) // 提交状态
const currentProduct = ref(null) // 当前查看的商品

// 分类数据（从后端获取）
const categories = ref([]) // 分类列表
const categoryMap = ref({}) // 分类映射

// 二级分类配置
const subCategoryConfig = {
  'milk': [
    { label: '一段(0-6个月)', value: '1' },
    { label: '二段(6-12个月)', value: '2' },
    { label: '三段(12-36个月)', value: '3' },
    { label: '四段(3岁以上)', value: '4' }
  ],
  'diaper': [
    { label: 'NB(新生儿)', value: 'nb' },
    { label: 'S(小码)', value: 's' },
    { label: 'M(中码)', value: 'm' },
    { label: 'L(大码)', value: 'l' },
    { label: 'XL(加大码)', value: 'xl' }
  ],
  'clothes': [
    { label: '0-1岁', value: '0-1' },
    { label: '1-3岁', value: '1-3' },
    { label: '3-6岁', value: '3-6' },
    { label: '6岁以上', value: '6+' }
  ],
  'toys': [
    { label: '益智玩具', value: 'educational' },
    { label: '毛绒玩具', value: 'plush' },
    { label: '户外玩具', value: 'outdoor' },
    { label: '音乐玩具', value: 'musical' }
  ],
  'feeding': [
    { label: '奶瓶', value: 'bottle' },
    { label: '奶嘴', value: 'nipple' },
    { label: '餐具', value: 'bowl' },
    { label: '其他', value: 'other' }
  ],
  'care': [
    { label: '洗浴用品', value: 'bath' },
    { label: '护肤用品', value: 'skin' },
    { label: '纸尿裤', value: 'diaper' },
    { label: '其他', value: 'other' }
  ],
  'nutrition': [
    { label: '维生素', value: 'vitamin' },
    { label: '钙铁锌', value: 'calcium' },
    { label: '益生菌', value: 'probiotics' },
    { label: '其他', value: 'other' }
  ],
  'travel': [
    { label: '推车', value: 'stroller' },
    { label: '背带', value: 'carrier' },
    { label: '安全座椅', value: 'car' },
    { label: '其他', value: 'other' }
  ],
  'package': [
    { label: '新生儿护理套装', value: 'newborn' },
    { label: '宝宝喂养套装', value: 'feeding' },
    { label: '洗护套装', value: 'care' },
    { label: '其他套装', value: 'other' }
  ]
}

/**
 * 后端需要实现的商品数据结构
 * {
 *   id: number;          // 商品ID
 *   category: string;     // 商品分类
 *   image: string;        // 商品图片URL
 *   name: string;        // 商品名称
 *   spec: string;        // 商品规格
 *   price: number;        // 商品价格
 *   originalPrice: number; // 原价
 *   sales: number;        // 销量
 *   stock: number;        // 库存
 *   status: string;       // 状态：'active' 或 'inactive'
 *   isSeckill: boolean;    // 是否秒杀
 *   isPackage: boolean;    // 是否套餐
 *   packageItems: Array;    // 套餐包含的商品
 * }
 */

// 计算属性：当前分类的二级分类选项
const subCategoryOptions = computed(() => {
  if (!formData.value.category) return []
  return subCategoryConfig[formData.value.category] || []
})

// 商品数据
const productList = ref([])

// 表单数据
const formData = ref({
  id: '',
  name: '',
  category: '',
  spec: '',
  price: 0,
  originalPrice: 0,
  stock: 0,
  image: '/static/logo.png',
  isHot: false,
  isSeckill: true, // 默认选择秒杀状态
  isPackage: false,
  packageItems: [],
  status: 'active'
})

// 表单验证规则
const formRules = ref({
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  spec: [{ required: true, message: '请输入商品规格', trigger: 'blur' }],
  price: [{ required: true, message: '请输入商品价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'blur' }]
})

// 计算属性：过滤后的商品列表（只显示秒杀商品）
const filteredProducts = computed(() => {
  let filtered = productList.value.filter(item => item.isSeckill) // 只显示秒杀商品
  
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
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(item => item.status === selectedStatus.value)
  }
  
  // 计算总数
  total.value = filtered.length
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 计算属性：可用于套餐的商品列表（排除套餐本身）
const availableProducts = computed(() => {
  return productList.value.filter(item => 
    item.status === 'active' && 
    item.id !== formData.value.id
  )
})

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

/**
 * 搜索商品
 * 功能：根据关键词、分类、状态搜索商品
 */
const handleSearch = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/goods/list', {
      params: {
        keyword: searchKeyword.value,
        category: selectedCategory.value === 'all' ? '' : selectedCategory.value,
        status: selectedStatus.value === 'all' ? '' : selectedStatus.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    productList.value = response.data.data.list.filter(item => item.isSeckill)
    total.value = response.data.data.total
  } catch (error) {
    ElMessage.error('获取商品列表失败')
    console.error('获取商品列表失败:', error)
  } finally {
    loading.value = false
  }
}

/**
 * 分类变化处理
 * 功能：当分类变化时重置规格字段
 * @param {string} category - 新的分类值
 */
const handleCategoryChange = (category) => {
  // 重置规格字段
  formData.value.spec = ''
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
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  handleSearch()
}

/**
 * 当前页码变化
 * 功能：处理页码切换
 * @param {number} current - 新的页码
 */
const handleCurrentChange = (current) => {
  currentPage.value = current
  handleSearch()
}

/**
 * 添加商品
 * 功能：打开添加商品对话框，默认选择秒杀状态
 */
const handleAddProduct = () => {
  dialogTitle.value = '添加商品'
  formData.value = {
    id: '',
    name: '',
    category: '',
    spec: '',
    price: 0,
    originalPrice: 0,
    stock: 0,
    image: '/static/logo.png',
    isSeckill: true, // 默认选择秒杀状态
    isPackage: false,
    packageItems: [],
    status: 'active'
  }
  fileList.value = []
  dialogVisible.value = true
}

/**
 * 编辑商品
 * 功能：打开编辑商品对话框并填充数据
 * @param {object} product - 商品对象
 */
const handleEditProduct = (product) => {
  dialogTitle.value = '编辑商品'
  formData.value = { ...product }
  if (product.image) {
    fileList.value = [{ url: product.image }]
  } else {
    fileList.value = []
  }
  dialogVisible.value = true
}

/**
 * 查看商品详情
 * 功能：打开商品详情对话框
 * @param {object} product - 商品对象
 */
const handleViewProduct = (product) => {
  currentProduct.value = product
  detailDialogVisible.value = true
}

/**
 * 删除商品
 * 功能：删除指定商品
 * @param {number} id - 商品ID
 */
const handleDeleteProduct = async (id) => {
  ElMessageBox.confirm('确定要删除该商品吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.delete(`/api/admin/goods/${id}`)
      const index = productList.value.findIndex(item => item.id === id)
      if (index !== -1) {
        productList.value.splice(index, 1)
        ElMessage.success('删除成功')
      }
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('删除商品失败:', error)
    }
  }).catch(() => {
    // 取消删除
  })
}

/**
 * 商品状态变化
 * 功能：更新商品状态
 * @param {object} product - 商品对象
 */
const handleStatusChange = async (product) => {
  try {
    await axios.put(`/api/admin/goods/${product.id}`, {
      status: product.status
    })
    // 不显示默认提示，避免页面加载时出现大量提示
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('更新商品状态失败:', error)
    // 恢复原来的状态
    product.status = product.status === 'active' ? 'inactive' : 'active'
  }
}

/**
 * 图片上传成功处理
 * 功能：处理图片上传成功后的回调
 * @param {object} response - 上传响应
 * @param {object} uploadFile - 上传的文件
 */
const handleImageUpload = (response, uploadFile) => {
  if (response.code === 200) {
    formData.value.image = response.data.url
    fileList.value = [{ url: response.data.url }]
  }
}

/**
 * 图片选择变化处理（用于本地预览）
 * 功能：处理图片选择变化，实现本地预览
 * @param {object} file - 文件对象
 */
const handleImageChange = (file) => {
  // 只处理上传成功的文件
  if (file.status === 'success') {
    // 这里应该使用服务器返回的URL
    formData.value.image = file.response?.data?.url || formData.value.image
  } else if (file.status === 'ready') {
    // 本地预览，使用FileReader
    const reader = new FileReader()
    reader.onload = (e) => {
      // 更新表单数据和文件列表，实现本地预览
      formData.value.image = e.target.result
      // 清空文件列表并添加新文件
      const newFileList = [{ url: e.target.result }]
      // 使用nextTick确保DOM更新
      setTimeout(() => {
        fileList.value = newFileList
      }, 0)
    }
    reader.readAsDataURL(file.raw)
  }
}

/**
 * 提交表单
 * 功能：提交添加/编辑商品表单
 */
const handleSubmitForm = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (formData.value.id) {
          // 编辑商品
          const response = await axios.put(`/api/admin/goods/${formData.value.id}`, formData.value)
          const index = productList.value.findIndex(item => item.id === formData.value.id)
          if (index !== -1) {
            productList.value[index] = { ...response.data.data }
          }
          ElMessage.success('编辑成功')
        } else {
          // 添加商品
          const response = await axios.post('/api/admin/goods', formData.value)
          productList.value.unshift(response.data.data)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
      } catch (error) {
        ElMessage.error('保存失败')
        console.error('保存商品失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

/**
 * 添加套餐商品
 * 功能：为套餐添加商品
 */
const addPackageItem = () => {
  formData.value.packageItems.push({
    productId: '',
    quantity: 1
  })
}

/**
 * 删除套餐商品
 * 功能：从套餐中删除商品
 * @param {number} index - 商品在套餐中的索引
 */
const removePackageItem = (index) => {
  formData.value.packageItems.splice(index, 1)
}
</script>

<style scoped>
.seckill-management-container {
  padding: 20px;
  min-height: calc(100vh - 120px);
}

.main-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.main-card:hover {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  border-radius: 12px 12px 0 0;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.add-button {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  transition: all 0.3s ease;
}

.add-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

.search-filter-section {
  margin: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.search-input {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.search-input:focus {
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.3);
}

.search-button {
  border-radius: 0 20px 20px 0;
  background: #ff6b6b;
  border: none;
  transition: all 0.3s ease;
}

.search-button:hover {
  background: #ee5a52;
  transform: scale(1.05);
}

.filter-select {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.filter-select:focus {
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.3);
}

.reset-button {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.reset-button:hover {
  transform: scale(1.05);
}

.product-table-section {
  margin: 0 20px 20px;
}

.product-table {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.product-image {
  border-radius: 8px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.product-image:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-name {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.status-tag {
  margin-top: 4px;
  animation: pulse 2s infinite;
}

.category-tag {
  background: #ffe6e6;
  color: #ff6b6b;
  border: none;
  transition: all 0.3s ease;
}

.category-tag:hover {
  background: #ffcccc;
  transform: scale(1.05);
}

.price {
  font-weight: bold;
  color: #ff4757;
  font-size: 16px;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
  margin-left: 8px;
}

.low-stock {
  color: #ff4757;
  font-weight: bold;
  animation: shake 1s ease-in-out infinite;
}

.stock-warning {
  font-size: 12px;
  margin-left: 4px;
}

.status-switch {
  transition: all 0.3s ease;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-button {
  border-radius: 20px;
  transition: all 0.3s ease;
  min-width: 60px;
}

.action-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.edit-button {
  background: #ff6b6b;
  border: none;
}

.edit-button:hover {
  background: #ee5a52;
}

.view-button {
  background: #17a2b8;
  border: none;
}

.view-button:hover {
  background: #138496;
}

.delete-button {
  background: #dc3545;
  border: none;
}

.delete-button:hover {
  background: #c82333;
}

.pagination-section {
  margin: 20px;
  display: flex;
  justify-content: flex-end;
}

.pagination {
  display: flex;
  align-items: center;
}

.pagination .el-pager li {
  border-radius: 50%;
  transition: all 0.3s ease;
}

.pagination .el-pager li:hover {
  background: #f0f0f0;
  transform: scale(1.1);
}

.pagination .el-pager li.active {
  background: #ff6b6b;
  color: white;
}

.product-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.product-dialog .el-dialog__header {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
}

.product-dialog .el-dialog__title {
  color: white;
}

.product-dialog .el-dialog__headerbtn .el-dialog__close {
  color: white;
}

.product-form {
  padding: 20px;
}

.form-input {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-input:focus {
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.3);
}

.form-select {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-select:focus {
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.3);
}

.form-input-number {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-input-number:focus {
  box-shadow: 0 0 0 2px rgba(255, 107, 107, 0.3);
}

.form-switch {
  transition: all 0.3s ease;
}

.image-upload {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  padding: 20px;
  background: #f8f9fa;
  transition: all 0.3s ease;
}

.image-upload:hover {
  border-color: #ff6b6b;
  background: #fff0f0;
}

.upload-button {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.upload-button:hover {
  transform: scale(1.05);
}

.package-items-container {
  width: 100%;
}

.package-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.package-item:hover {
  background: #e9ecef;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.remove-button {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.remove-button:hover {
  transform: scale(1.05);
}

.add-package-item-button {
  border-radius: 20px;
  transition: all 0.3s ease;
}

.add-package-item-button:hover {
  transform: scale(1.05);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.dialog-button {
  border-radius: 20px;
  transition: all 0.3s ease;
  min-width: 80px;
}

.dialog-button:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.confirm-button {
  background: #ff6b6b;
  border: none;
}

.confirm-button:hover {
  background: #ee5a52;
}

/* 动画效果 */
@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-2px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(2px);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .seckill-management-container {
    padding: 10px;
  }
  
  .card-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .search-filter-section {
    margin: 10px;
    padding: 15px;
  }
  
  .search-filter-section .el-row {
    flex-direction: column;
    gap: 10px;
  }
  
  .search-filter-section .el-col {
    flex: 1;
    max-width: 100%;
  }
  
  .product-table-section {
    margin: 0 10px 10px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
  
  .action-button {
    width: 100%;
  }
  
  .product-dialog {
    width: 90% !important;
  }
}
</style>

<style>
/* 全局样式 */
.el-table .el-table__row {
  transition: all 0.3s ease;
}

.el-table .el-table__row:hover {
  background-color: #f5f7fa;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.el-table .el-table__cell {
  padding: 16px 0;
  transition: all 0.3s ease;
}

.el-form-item {
  margin-bottom: 20px;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
  transition: all 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>