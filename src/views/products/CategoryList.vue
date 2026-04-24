<template>
  <div class="category-list-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2>商品分类管理</h2>
          <el-button type="primary" @click="handleAddCategory">
            <el-icon><Plus /></el-icon>
            添加分类
          </el-button>
        </div>
      </template>
      
      <!-- 搜索 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索分类名称"
          prefix-icon="Search"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>
      
      <!-- 分类列表 -->
      <div class="category-table-section">
        <el-table
          v-loading="loading"
          :data="filteredCategories"
          style="width: 100%"
          border
        >
          <el-table-column prop="sort" label="排序" width="120">
            <template #default="scope">
              <div class="sort-controls">
                <el-button
                  type="primary"
                  size="small"
                  :icon="ArrowUp"
                  @click="handleSortUp(scope.row)"
                  class="sort-button"
                />
                <span class="sort-value">{{ scope.row.sort }}</span>
                <el-button
                  type="primary"
                  size="small"
                  :icon="ArrowDown"
                  @click="handleSortDown(scope.row)"
                  class="sort-button"
                />
              </div>
            </template>
          </el-table-column>
          <el-table-column type="index" label="序号" width="80" />
          <el-table-column prop="id" label="分类ID" width="120" />
          <el-table-column prop="name" label="分类名称" min-width="150" />
          <el-table-column prop="value" label="分类标识" width="150">
            <template #default="scope">
              <el-tag size="small">
                {{ scope.row.value }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-switch
                v-model="scope.row.status"
                active-value="active"
                inactive-value="inactive"
                @change="handleStatusChange(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="180" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="handleEditCategory(scope.row)"
              >
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                @click="handleDeleteCategory(scope.row.id)"
                :disabled="scope.row.value === 'all'"
              >
                删除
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
    
    <!-- 添加/编辑分类对话框 -->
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
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类标识" prop="value">
          <el-input v-model="formData.value" placeholder="请输入分类标识（英文）" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" placeholder="请输入排序" />
        </el-form-item>
        <el-form-item label="分类状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-value="active"
            inactive-value="inactive"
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
  Plus,
  Search,
  Edit,
  Delete,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import axios from 'axios'

/**
 * 商品分类管理页面组件
 * 功能：分类的增删改查、排序管理、状态管理
 */

// 响应式数据
const searchKeyword = ref('') // 搜索关键词
const currentPage = ref(1) // 当前页码
const pageSize = ref(20) // 每页条数
const total = ref(0) // 总记录数
const loading = ref(false) // 加载状态
const dialogVisible = ref(false) // 添加/编辑对话框可见性
const dialogTitle = ref('添加分类') // 对话框标题
const formRef = ref(null) // 表单引用

/**
 * 后端需要实现的分类数据结构
 * {
 *   id: number;          // 分类ID
 *   name: string;        // 分类名称
 *   value: string;         // 分类标识（英文，用于前端标识）
 *   sort: number;        // 排序值，越小越靠前
 *   createTime: string;  // 创建时间，格式：YYYY-MM-DD HH:MM:SS
 * }
 */
const categoryList = ref([])

// 表单数据
const formData = ref({
  id: '', // 分类ID
  name: '', // 分类名称
  value: '', // 分类标识
  sort: 0, // 排序值
  status: 'active' // 分类状态
})

// 表单验证规则
const formRules = ref({
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  value: [{ required: true, message: '请输入分类标识', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }]
})

/**
 * 计算属性：过滤后的分类列表
 * 功能：根据搜索关键词过滤分类并进行分页
 * @returns {Array} 过滤后的分类列表
 */
const filteredCategories = computed(() => {
  let filtered = categoryList.value
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item => 
      item.name.toLowerCase().includes(keyword) || 
      item.value.toLowerCase().includes(keyword)
    )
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
 * 搜索分类
 * 功能：根据关键词搜索分类
 */
const handleSearch = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/categories', {
      params: {
        keyword: searchKeyword.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    categoryList.value = response.data.data
  } catch (error) {
    ElMessage.error('获取分类列表失败')
    console.error('Error fetching categories:', error)
  } finally {
    loading.value = false
  }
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
 * 添加分类
 * 功能：打开添加分类对话框
 */
const handleAddCategory = () => {
  dialogTitle.value = '添加分类'
  formData.value = {
    id: '',
    name: '',
    value: '',
    sort: 0,
    status: 'active'
  }
  dialogVisible.value = true
}

/**
 * 编辑分类
 * 功能：打开编辑分类对话框并填充数据
 * @param {object} category - 分类对象
 */
const handleEditCategory = (category) => {
  dialogTitle.value = '编辑分类'
  formData.value = { ...category }
  dialogVisible.value = true
}

/**
 * 删除分类
 * 功能：删除指定分类
 * @param {number} id - 分类ID
 * 
 * 后端需要实现的API接口：删除分类
 * DELETE /api/admin/categories/{id}
 * 响应：{ code: 200, message: '删除成功' }
 */
const handleDeleteCategory = async (id) => {
  ElMessageBox.confirm('确定要删除该分类吗？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.delete(`/api/admin/categories/${id}`)
      ElMessage.success('删除成功')
      await handleSearch() // 重新获取分类列表
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('Error deleting category:', error)
    }
  }).catch(() => {
    // 取消删除
  })
}

/**
 * 分类状态变化
 * 功能：更新分类状态
 * @param {object} category - 分类对象
 * 
 * 后端需要实现的API接口：更新分类
 * PUT /api/admin/categories/{id}
 * 请求体：{ status: string } // 'active' 或 'inactive'
 * 响应：{ code: 200, message: '更新成功', data: { updatedCategory } }
 */
const handleStatusChange = async (category) => {
  try {
    await axios.put(`/api/admin/categories/${category.id}`, {
      status: category.status
    })
    ElMessage.success('状态更新成功')
  } catch (error) {
    // 恢复原状态
    category.status = category.status === 'active' ? 'inactive' : 'active'
    ElMessage.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

/**
 * 排序变化
 * 功能：处理分类排序变化
 * @param {object} category - 分类对象
 * 
 * 后端需要实现的API接口：更新分类
 * PUT /api/admin/categories/{id}
 * 请求体：{ sort: number }
 * 响应：{ code: 200, message: '更新成功', data: { updatedCategory } }
 */
const handleSortChange = async (category) => {
  try {
    await axios.put(`/api/admin/categories/${category.id}`, {
      sort: category.sort
    })
  } catch (error) {
    ElMessage.error('排序更新失败')
    console.error('Error updating sort:', error)
  }
}

/**
 * 向上排序
 * 功能：将分类向上移动一位
 * @param {object} category - 分类对象
 */
const handleSortUp = (category) => {
  const currentIndex = categoryList.value.findIndex(item => item.id === category.id)
  if (currentIndex > 0) {
    // 获取上一个分类
    const prevCategory = categoryList.value[currentIndex - 1]
    // 交换排序值
    const tempSort = category.sort
    category.sort = prevCategory.sort
    prevCategory.sort = tempSort
    // 交换在数组中的位置
    categoryList.value.splice(currentIndex, 1)
    categoryList.value.splice(currentIndex - 1, 0, category)
    // 调用排序变化处理函数
    handleSortChange(category)
    handleSortChange(prevCategory)
  }
}

/**
 * 向下排序
 * 功能：将分类向下移动一位
 * @param {object} category - 分类对象
 */
const handleSortDown = (category) => {
  const currentIndex = categoryList.value.findIndex(item => item.id === category.id)
  if (currentIndex < categoryList.value.length - 1) {
    // 获取下一个分类
    const nextCategory = categoryList.value[currentIndex + 1]
    // 交换排序值
    const tempSort = category.sort
    category.sort = nextCategory.sort
    nextCategory.sort = tempSort
    // 交换在数组中的位置
    categoryList.value.splice(currentIndex, 1)
    categoryList.value.splice(currentIndex + 1, 0, category)
    // 调用排序变化处理函数
    handleSortChange(category)
    handleSortChange(nextCategory)
  }
}

/**
 * 提交表单
 * 功能：提交添加或编辑分类表单
 * 
 * 后端需要实现的API接口：
 * 1. 添加分类：POST /api/admin/categories
 *    请求体：{ name: string, value: string, sort: number, status: string }
 *    响应：{ code: 200, message: '添加成功', data: { newCategory } }
 * 2. 编辑分类：PUT /api/admin/categories/{id}
 *    请求体：{ name: string, value: string, sort: number, status: string }
 *    响应：{ code: 200, message: '更新成功', data: { updatedCategory } }
 */
const handleSubmitForm = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (formData.value.id) {
          // 编辑分类
          await axios.put(`/api/admin/categories/${formData.value.id}`, formData.value)
          ElMessage.success('编辑成功')
        } else {
          // 添加分类
          await axios.post('/api/admin/categories', formData.value)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
        await handleSearch() // 重新获取分类列表
      } catch (error) {
        ElMessage.error('操作失败')
        console.error('Error submitting form:', error)
      }
    }
  })
}
</script>

<style scoped>
.category-list-container {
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

.search-section {
  margin-bottom: 20px;
}

.category-table-section {
  margin-top: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 排序控件样式 */
.sort-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}

.sort-button {
  width: 28px;
  height: 28px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sort-value {
  min-width: 30px;
  text-align: center;
  font-weight: 500;
  color: #303133;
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