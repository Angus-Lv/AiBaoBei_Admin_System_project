<template>
  <div class="user-setting-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>用户设置</h2>
            <span class="header-subtitle">管理系统用户账户</span>
          </div>
        </div>
      </template>
      
      <!-- 用户设置表单 -->
      <div class="setting-form">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="个人资料" name="profile">
            <el-form :model="userForm" label-width="120px" class="form-section">
              <el-form-item label="用户名">
                <el-input v-model="userForm.username" placeholder="请输入用户名" readonly />
              </el-form-item>
              <el-form-item label="昵称">
                <el-input v-model="userForm.nickname" placeholder="请输入昵称" />
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="userForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              <el-form-item label="手机号">
                <el-input v-model="userForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item label="头像">
                <el-upload
                  class="avatar-uploader"
                  action="#"
                  :show-file-list="false"
                  :on-change="handleAvatarChange"
                  accept="image/*"
                  :auto-upload="false"
                >
                  <img v-if="userForm.avatar" :src="userForm.avatar" class="avatar" />
                  <el-icon v-else class="avatar-uploader-icon"><Camera /></el-icon>
                </el-upload>
                <span class="upload-tip">点击上传头像</span>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveProfile">保存修改</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="密码修改" name="password">
            <el-form :model="passwordForm" label-width="120px" class="form-section">
              <el-form-item label="当前密码">
                <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入当前密码" />
              </el-form-item>
              <el-form-item label="新密码">
                <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" />
              </el-form-item>
              <el-form-item label="确认密码">
                <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请确认新密码" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleChangePassword">修改密码</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="权限设置" name="permission">
            <div class="permission-section">
              <h3>角色权限</h3>
              <el-radio-group v-model="userRole" class="role-group">
                <el-radio label="admin">管理员</el-radio>
                <el-radio label="operator">操作员</el-radio>
                <el-radio label="viewer">查看员</el-radio>
              </el-radio-group>
              
              <h4>操作权限</h4>
              <el-checkbox-group v-model="permissions" class="permission-group">
                <el-checkbox label="product_manage">商品管理</el-checkbox>
                <el-checkbox label="order_manage">订单管理</el-checkbox>
                <el-checkbox label="member_manage">会员管理</el-checkbox>
                <el-checkbox label="service_manage">服务管理</el-checkbox>
                <el-checkbox label="marketing_manage">营销管理</el-checkbox>
                <el-checkbox label="system_manage">系统管理</el-checkbox>
              </el-checkbox-group>
              
              <el-button type="primary" @click="handleSavePermission" class="mt-4">保存权限</el-button>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Camera } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

// 响应式数据
const activeTab = ref('profile')
const userForm = ref({
  username: 'admin',
  nickname: '管理员',
  email: 'admin@example.com',
  phone: '13800138000',
  avatar: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const userRole = ref('admin')
const permissions = ref([
  'product_manage',
  'order_manage',
  'member_manage',
  'service_manage',
  'marketing_manage',
  'system_manage'
])

// 处理头像上传
const handleAvatarChange = (file) => {
  // 这里可以添加实际的上传逻辑
  ElMessage.success('头像上传成功')
  userForm.value.avatar = URL.createObjectURL(file.raw)
}

// 保存个人资料
const handleSaveProfile = () => {
  ElMessage.success('个人资料保存成功')
}

// 修改密码
const handleChangePassword = async () => {
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }
  
  try {
    await axios.post('/api/admin/change-password', {
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword
    })
    ElMessage.success('密码修改成功')
    passwordForm.value = {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (error) {
    ElMessage.error('密码修改失败')
    console.error('密码修改失败:', error)
  }
}

// 保存权限
const handleSavePermission = () => {
  ElMessage.success('权限设置保存成功')
}
</script>

<style scoped>
.user-setting-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.user-setting-container :deep(.el-card) {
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

.setting-form {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.form-section {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.avatar-uploader {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #f0f0f0;
}

.avatar-uploader-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: #909399;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-uploader-icon:hover {
  background: #e0e0e0;
  color: #667eea;
}

.upload-tip {
  font-size: 13px;
  color: #909399;
}

.permission-section {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.permission-section h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.permission-section h4 {
  margin: 20px 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.role-group {
  margin-bottom: 20px;
}

.permission-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.mt-4 {
  margin-top: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-setting-container {
    padding: 16px;
  }
  
  .header-left h2 {
    font-size: 20px;
  }
  
  .setting-form {
    padding: 16px;
  }
  
  .form-section {
    padding: 16px;
  }
  
  .permission-group {
    grid-template-columns: 1fr;
  }
}
</style>