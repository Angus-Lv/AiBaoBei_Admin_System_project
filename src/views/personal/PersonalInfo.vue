<template>
  <div class="personal-info-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>个人信息</h2>
            <span class="header-subtitle">管理个人资料</span>
          </div>
        </div>
      </template>
      
      <!-- 个人信息展示 -->
      <div class="personal-info-section">
        <div class="info-card">
          <div class="info-header">
            <div class="avatar-section">
              <el-upload
                class="avatar-uploader"
                action="#"
                :show-file-list="false"
                :on-change="handleAvatarChange"
                accept="image/*"
                :auto-upload="false"
              >
                <img v-if="userInfo.avatar" :src="userInfo.avatar" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Camera /></el-icon>
              </el-upload>
              <span class="upload-tip">点击上传头像</span>
            </div>
            <div class="user-info">
              <h3>{{ userInfo.nickname || userInfo.username }}</h3>
              <p class="user-role">{{ getUserRoleText(userInfo.role) }}</p>
              <p class="user-email">{{ userInfo.email }}</p>
              <p class="user-phone">{{ userInfo.phone }}</p>
            </div>
          </div>
          
          <div class="info-body">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="基本信息" name="basic">
                <el-form :model="userInfo" label-width="120px" class="form-section">
                  <el-form-item label="用户名">
                    <el-input v-model="userInfo.username" placeholder="请输入用户名" readonly />
                  </el-form-item>
                  <el-form-item label="昵称">
                    <el-input v-model="userInfo.nickname" placeholder="请输入昵称" />
                  </el-form-item>
                  <el-form-item label="邮箱">
                    <el-input v-model="userInfo.email" placeholder="请输入邮箱" />
                  </el-form-item>
                  <el-form-item label="手机号">
                    <el-input v-model="userInfo.phone" placeholder="请输入手机号" />
                  </el-form-item>
                  <el-form-item label="性别">
                    <el-radio-group v-model="userInfo.gender">
                      <el-radio label="male">男</el-radio>
                      <el-radio label="female">女</el-radio>
                      <el-radio label="other">其他</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="生日">
                    <el-date-picker v-model="userInfo.birthday" type="date" placeholder="请选择生日" />
                  </el-form-item>
                  <el-form-item>
                    <el-button type="primary" @click="handleSaveBasic">保存基本信息</el-button>
                  </el-form-item>
                </el-form>
              </el-tab-pane>
              
              <el-tab-pane label="账号安全" name="security">
                <div class="security-section">
                  <div class="security-item">
                    <div class="security-label">
                      <el-icon><Lock /></el-icon>
                      <span>修改密码</span>
                    </div>
                    <div class="security-action">
                      <el-button type="primary" @click="handleChangePassword">修改密码</el-button>
                    </div>
                  </div>
                  <div class="security-item">
                    <div class="security-label">
                      <el-icon><Key /></el-icon>
                      <span>API密钥</span>
                    </div>
                    <div class="security-action">
                      <el-input v-model="apiKey" readonly />
                      <el-button @click="handleRegenerateApiKey">重新生成</el-button>
                    </div>
                  </div>
                  <div class="security-item">
                    <div class="security-label">
                      <el-icon><Bell /></el-icon>
                      <span>通知设置</span>
                    </div>
                    <div class="security-action">
                      <el-switch v-model="notificationSettings.email" />
                      <span class="ml-2">邮件通知</span>
                      <el-switch v-model="notificationSettings.sms" class="ml-4" />
                      <span class="ml-2">短信通知</span>
                    </div>
                  </div>
                </div>
              </el-tab-pane>
              
              <el-tab-pane label="登录记录" name="login">
                <div class="login-history">
                  <el-table :data="loginHistory" style="width: 100%" border>
                    <el-table-column prop="time" label="登录时间" width="180" />
                    <el-table-column prop="ip" label="IP地址" width="150" />
                    <el-table-column prop="location" label="登录地点" />
                    <el-table-column prop="device" label="设备信息" />
                    <el-table-column prop="status" label="状态" width="100">
                      <template #default="scope">
                        <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
                          {{ scope.row.status === 'success' ? '成功' : '失败' }}
                        </el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Camera, Lock, Key, Bell } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

/**
 * 个人信息页面组件
 * 功能：管理用户个人资料、账号安全和登录记录
 */

// 响应式数据
const activeTab = ref('basic') // 当前激活的标签页

/**
 * 用户信息数据
 * 后端需要实现的API接口：
 * GET /api/user/profile - 获取用户信息
 * PUT /api/user/profile - 更新用户信息
 */
const userInfo = ref({
  username: 'admin', // 用户名
  nickname: '管理员', // 昵称
  email: 'admin@example.com', // 邮箱
  phone: '13800138000', // 手机号
  avatar: '', // 头像
  role: 'admin', // 角色
  gender: 'male', // 性别
  birthday: '' // 生日
})

// API密钥
const apiKey = ref('sk-8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f')

// 通知设置
const notificationSettings = ref({
  email: true, // 邮件通知
  sms: false // 短信通知
})

/**
 * 登录历史数据
 * 后端需要实现的API接口：
 * GET /api/user/login-history - 获取登录历史
 */
const loginHistory = ref([])

/**
 * 获取用户角色文本
 * 功能：根据角色标识获取角色名称
 * @param {string} role - 角色标识
 * @returns {string} 角色名称
 */
const getUserRoleText = (role) => {
  const roleMap = {
    admin: '管理员',
    operator: '操作员',
    viewer: '查看员'
  }
  return roleMap[role] || '未知角色'
}

/**
 * 处理头像上传
 * 功能：处理用户头像上传
 * @param {object} file - 上传的文件对象
 */
const handleAvatarChange = (file) => {
  // 这里可以添加实际的上传逻辑
  // 示例API调用：
  // const formData = new FormData()
  // formData.append('file', file.raw)
  // axios.post('/api/upload/avatar', formData)
  //   .then(response => {
  //     console.log('头像上传成功:', response.data)
  //     userInfo.value.avatar = response.data.data.url
  //     ElMessage.success('头像上传成功')
  //   })
  //   .catch(error => {
  //     console.error('头像上传失败:', error)
  //     ElMessage.error('头像上传失败')
  //   })
  ElMessage.success('头像上传成功')
  userInfo.value.avatar = URL.createObjectURL(file.raw)
}

/**
 * 保存基本信息
 * 功能：保存用户基本信息到后端
 */
const handleSaveBasic = () => {
  // 这里可以添加实际的保存逻辑
  // 示例API调用：
  // axios.put('/api/user/profile', userInfo.value)
  //   .then(response => {
  //     console.log('基本信息保存成功:', response.data)
  //     ElMessage.success('基本信息保存成功')
  //   })
  //   .catch(error => {
  //     console.error('基本信息保存失败:', error)
  //     ElMessage.error('基本信息保存失败')
  //   })
  ElMessage.success('基本信息保存成功')
}

/**
 * 修改密码
 * 功能：修改用户密码
 */
const handleChangePassword = () => {
  ElMessageBox.prompt('请输入新密码', '修改密码', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'password'
  }).then(({ value }) => {
    // 这里可以添加实际的修改密码逻辑
    // 示例API调用：
    // axios.put('/api/user/password', { password: value })
    //   .then(response => {
    //     console.log('密码修改成功:', response.data)
    //     ElMessage.success('密码修改成功')
    //   })
    //   .catch(error => {
    //     console.error('密码修改失败:', error)
    //     ElMessage.error('密码修改失败')
    //   })
    ElMessage.success('密码修改成功')
  }).catch(() => {
    ElMessage.info('已取消修改')
  })
}

/**
 * 重新生成API密钥
 * 功能：重新生成用户API密钥
 */
const handleRegenerateApiKey = () => {
  ElMessageBox.confirm('确定要重新生成API密钥吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 这里可以添加实际的重新生成API密钥逻辑
    // 示例API调用：
    // axios.post('/api/user/api-key/regenerate')
    //   .then(response => {
    //     console.log('API密钥重新生成成功:', response.data)
    //     apiKey.value = response.data.data.apiKey
    //     ElMessage.success('API密钥已重新生成')
    //   })
    //   .catch(error => {
    //     console.error('API密钥重新生成失败:', error)
    //     ElMessage.error('API密钥重新生成失败')
    //   })
    // 生成随机API密钥
    apiKey.value = 'sk-' + Math.random().toString(36).substring(2, 34)
    ElMessage.success('API密钥已重新生成')
  }).catch(() => {
    ElMessage.info('已取消操作')
  })
}
</script>

<style scoped>
.personal-info-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.personal-info-container :deep(.el-card) {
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

.personal-info-section {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.info-header {
  display: flex;
  align-items: center;
  gap: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 24px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #f0f0f0;
}

.avatar-uploader-icon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 50px;
  color: #909399;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 4px solid #f0f0f0;
}

.avatar-uploader-icon:hover {
  background: #e0e0e0;
  color: #667eea;
}

.upload-tip {
  font-size: 13px;
  color: #909399;
}

.user-info h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.user-role {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #667eea;
  font-weight: 500;
}

.user-email,
.user-phone {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #606266;
}

.form-section {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.security-section {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.security-item:last-child {
  border-bottom: none;
}

.security-label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #303133;
}

.security-label .el-icon {
  color: #667eea;
  font-size: 18px;
}

.security-action {
  display: flex;
  align-items: center;
  gap: 12px;
}

.login-history {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.login-history :deep(.el-table) {
  border-radius: 8px;
  overflow: hidden;
}

.ml-2 {
  margin-left: 8px;
}

.ml-4 {
  margin-left: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .personal-info-container {
    padding: 16px;
  }
  
  .header-left h2 {
    font-size: 20px;
  }
  
  .personal-info-section {
    padding: 16px;
  }
  
  .info-header {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .form-section {
    padding: 16px;
  }
  
  .security-section {
    padding: 16px;
  }
  
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .security-action {
    align-self: flex-end;
  }
}
</style>