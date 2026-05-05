<template>
  <div class="level-config-container">
    <div class="page-header">
      <h2>会员等级配置</h2>
      <p>管理系统中的VIP等级规则，包括等级名称、升级条件和折扣等配置</p>
    </div>

    <div class="toolbar">
      <div class="left">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增等级
        </el-button>
        <el-button type="info" plain @click="handleRefresh" :icon="Refresh">
          刷新
        </el-button>
      </div>
    </div>

    <div class="config-table">
      <el-table
        v-loading="loading"
        :data="levelList"
        style="width: 100%"
        border
        stripe
        highlight-current-row
      >
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="levelCode" label="等级代码" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.levelCode" :type="getLevelTagType(scope.row.levelCode)" effect="dark">
              {{ scope.row.levelCode }}
            </el-tag>
            <el-tag v-else type="info">普通会员</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="levelName" label="等级名称" min-width="120" />
        <el-table-column label="最低消费" min-width="120">
          <template #default="scope">
            ¥{{ scope.row.minConsumption?.toFixed(2) || '0.00' }}
          </template>
        </el-table-column>
        <el-table-column label="最低积分" min-width="100">
          <template #default="scope">
            {{ scope.row.minPoints || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="折扣" min-width="80">
          <template #default="scope">
            {{ formatDiscount(scope.row.discount) }}
          </template>
        </el-table-column>
        <el-table-column prop="privileges" label="特权" min-width="180" />
        <el-table-column prop="sortOrder" label="排序" width="70" />
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              :disabled="scope.row.levelCode === ''"
              @change="(val: number) => handleToggleStatus(scope.row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="warning" size="small" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              v-if="scope.row.levelCode !== ''"
              type="danger"
              size="small"
              @click="handleDelete(scope.row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑等级配置' : '新增等级配置'"
      width="550px"
    >
      <el-form :model="form" label-width="110px" class="config-form">
        <el-form-item label="等级代码" prop="levelCode">
          <el-input v-model="form.levelCode" placeholder="如 VIP6" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="等级名称" prop="levelName">
          <el-input v-model="form.levelName" placeholder="如 VIP6会员" />
        </el-form-item>
        <el-form-item label="最低消费金额" prop="minConsumption">
          <el-input-number v-model="form.minConsumption" :min="0" :step="100" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="最低积分" prop="minPoints">
          <el-input-number v-model="form.minPoints" :min="0" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="折扣比例" prop="discount">
          <el-input-number v-model="form.discount" :min="0.01" :max="1" :step="0.05" :precision="2" style="width: 100%" />
          <div class="form-tip">0.95 表示 95折，1 表示无折扣</div>
        </el-form-item>
        <el-form-item label="特权描述" prop="privileges">
          <el-input v-model="form.privileges" type="textarea" :rows="3" placeholder="如：95折优惠+生日礼包" />
        </el-form-item>
        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :step="1" style="width: 100%" />
          <div class="form-tip">数值越小越靠前，普通会员固定为0</div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Refresh } from '@element-plus/icons-vue'
import axios from 'axios'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const levelList = ref<Array<{
  id: number
  levelCode: string
  levelName: string
  minConsumption: number
  minPoints: number
  discount: number
  privileges: string
  sortOrder: number
  status: number
}>>([])

const form = ref({
  levelCode: '',
  levelName: '',
  minConsumption: 0,
  minPoints: 0,
  discount: 1.00,
  privileges: '',
  sortOrder: 0,
  status: 1
})

const getLevelTagType = (code: string) => {
  const map: Record<string, string> = {
    'VIP1': 'info',
    'VIP2': 'primary',
    'VIP3': 'success',
    'VIP4': 'warning',
    'VIP5': 'danger'
  }
  return map[code] || 'info'
}

const formatDiscount = (discount: number) => {
  if (!discount || discount >= 1) return '无折扣'
  return (discount * 10).toFixed(0) + '折'
}

const fetchList = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/admin/vip-levels')
    if (response.data.code === 200) {
      levelList.value = response.data.data.list || []
    }
  } catch (error) {
    ElMessage.error('获取等级配置列表失败')
    console.error('获取等级配置列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleRefresh = () => fetchList()

const handleAdd = () => {
  isEdit.value = false
  editingId.value = null
  form.value = {
    levelCode: '',
    levelName: '',
    minConsumption: 0,
    minPoints: 0,
    discount: 1.00,
    privileges: '',
    sortOrder: levelList.value.length,
    status: 1
  }
  dialogVisible.value = true
}

const handleEdit = (row: typeof levelList.value[0]) => {
  isEdit.value = true
  editingId.value = row.id
  form.value = {
    levelCode: row.levelCode,
    levelName: row.levelName,
    minConsumption: row.minConsumption,
    minPoints: row.minPoints,
    discount: row.discount,
    privileges: row.privileges,
    sortOrder: row.sortOrder,
    status: row.status
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  try {
    if (isEdit.value && editingId.value) {
      await axios.put(`/api/admin/vip-levels/${editingId.value}`, form.value)
      ElMessage.success('修改等级配置成功')
    } else {
      await axios.post('/api/admin/vip-levels', form.value)
      ElMessage.success('新增等级配置成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (error: any) {
    const msg = error?.response?.data?.message || '操作失败'
    ElMessage.error(msg)
    console.error('保存等级配置失败:', error)
  }
}

const handleDelete = (row: typeof levelList.value[0]) => {
  ElMessageBox.confirm(
    `确定要删除等级「${row.levelName}」吗？删除后不可恢复。`,
    '删除确认',
    { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
  ).then(async () => {
    try {
      await axios.delete(`/api/admin/vip-levels/${row.id}`)
      ElMessage.success('删除成功')
      fetchList()
    } catch (error: any) {
      const msg = error?.response?.data?.message || '删除失败'
      ElMessage.error(msg)
      console.error('删除等级配置失败:', error)
    }
  }).catch(() => {})
}

const handleToggleStatus = async (row: typeof levelList.value[0], val: number) => {
  try {
    await axios.put(`/api/admin/vip-levels/${row.id}`, { ...row, status: val })
    ElMessage.success(val === 1 ? '已启用' : '已禁用')
  } catch (error) {
    row.status = val === 1 ? 0 : 1
    ElMessage.error('操作失败')
    console.error('切换状态失败:', error)
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.level-config-container {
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

.left {
  display: flex;
  gap: 10px;
}

.config-table {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.config-table .el-table th {
  background-color: #fafafa;
  font-weight: bold;
}

.config-form {
  max-height: 480px;
  overflow-y: auto;
  padding-right: 10px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 768px) {
  .level-config-container {
    padding: 10px;
  }

  .toolbar {
    flex-direction: column;
    gap: 15px;
  }

  .config-table {
    overflow-x: auto;
  }
}
</style>
