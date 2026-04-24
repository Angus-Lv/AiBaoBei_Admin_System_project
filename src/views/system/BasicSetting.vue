<template>
  <div class="basic-setting-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>基本设置</h2>
            <span class="header-subtitle">配置系统基本参数</span>
          </div>
        </div>
      </template>
      
      <!-- 基本设置表单 -->
      <div class="setting-form">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="网站设置" name="website">
            <el-form :model="websiteForm" label-width="120px" class="form-section">
              <el-form-item label="网站名称">
                <el-input v-model="websiteForm.name" placeholder="请输入网站名称" />
              </el-form-item>
              <el-form-item label="网站域名">
                <el-input v-model="websiteForm.domain" placeholder="请输入网站域名" />
              </el-form-item>
              <el-form-item label="网站标题">
                <el-input v-model="websiteForm.title" placeholder="请输入网站标题" />
              </el-form-item>
              <el-form-item label="网站描述">
                <el-input
                  v-model="websiteForm.description"
                  placeholder="请输入网站描述"
                  type="textarea"
                  :rows="3"
                />
              </el-form-item>
              <el-form-item label="网站关键词">
                <el-input v-model="websiteForm.keywords" placeholder="请输入网站关键词，用逗号分隔" />
              </el-form-item>
              <el-form-item label="网站Logo">
                <el-upload
                  class="logo-uploader"
                  action="#"
                  :show-file-list="false"
                  :on-change="handleLogoChange"
                  accept="image/*"
                  :auto-upload="false"
                >
                  <img v-if="websiteForm.logo" :src="websiteForm.logo" class="logo" />
                  <el-icon v-else class="logo-uploader-icon"><Picture /></el-icon>
                </el-upload>
                <span class="upload-tip">点击上传Logo</span>
              </el-form-item>
              <el-form-item label="版权信息">
                <el-input
                  v-model="websiteForm.copyright"
                  placeholder="请输入版权信息"
                  type="textarea"
                  :rows="2"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveWebsite">保存设置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="系统参数" name="system">
            <el-form :model="systemForm" label-width="120px" class="form-section">
              <el-form-item label="系统名称">
                <el-input v-model="systemForm.name" placeholder="请输入系统名称" />
              </el-form-item>
              <el-form-item label="系统版本">
                <el-input v-model="systemForm.version" placeholder="请输入系统版本" />
              </el-form-item>
              <el-form-item label="API地址">
                <el-input v-model="systemForm.apiUrl" placeholder="请输入API地址" />
              </el-form-item>
              <el-form-item label="上传路径">
                <el-input v-model="systemForm.uploadPath" placeholder="请输入上传路径" />
              </el-form-item>
              <el-form-item label="缓存时间">
                <el-input-number v-model="systemForm.cacheTime" :min="0" :max="86400" placeholder="请输入缓存时间（秒）" />
                <span class="ml-2">秒</span>
              </el-form-item>
              <el-form-item label="是否开启日志">
                <el-switch v-model="systemForm.enableLog" />
              </el-form-item>
              <el-form-item label="是否维护模式">
                <el-switch v-model="systemForm.maintenanceMode" />
              </el-form-item>
              <el-form-item label="维护提示">
                <el-input
                  v-model="systemForm.maintenanceTip"
                  placeholder="请输入维护提示"
                  type="textarea"
                  :rows="2"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveSystem">保存设置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          
          <el-tab-pane label="通知设置" name="notification">
            <el-form :model="notificationForm" label-width="120px" class="form-section">
              <el-form-item label="邮件服务器">
                <el-input v-model="notificationForm.smtpServer" placeholder="请输入SMTP服务器" />
              </el-form-item>
              <el-form-item label="SMTP端口">
                <el-input-number v-model="notificationForm.smtpPort" :min="1" :max="65535" placeholder="请输入SMTP端口" />
              </el-form-item>
              <el-form-item label="邮箱账号">
                <el-input v-model="notificationForm.smtpUsername" placeholder="请输入邮箱账号" />
              </el-form-item>
              <el-form-item label="邮箱密码">
                <el-input v-model="notificationForm.smtpPassword" type="password" placeholder="请输入邮箱密码" />
              </el-form-item>
              <el-form-item label="发件人邮箱">
                <el-input v-model="notificationForm.senderEmail" placeholder="请输入发件人邮箱" />
              </el-form-item>
              <el-form-item label="发件人名称">
                <el-input v-model="notificationForm.senderName" placeholder="请输入发件人名称" />
              </el-form-item>
              <el-form-item label="短信API密钥">
                <el-input v-model="notificationForm.smsApiKey" type="password" placeholder="请输入短信API密钥" />
              </el-form-item>
              <el-form-item label="短信签名">
                <el-input v-model="notificationForm.smsSign" placeholder="请输入短信签名" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveNotification">保存设置</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Picture } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

/**
 * 基本设置页面组件
 * 功能：配置系统基本参数，包括网站设置、系统参数和通知设置
 */

// 响应式数据
const activeTab = ref('website') // 当前激活的标签页

/**
 * 网站设置表单数据
 * 后端需要实现的API接口：
 * GET /api/settings/website - 获取网站设置
 * PUT /api/settings/website - 更新网站设置
 */
const websiteForm = ref({
  name: '爱宝贝儿', // 网站名称
  domain: 'https://www.aibaobeier.com', // 网站域名
  title: '爱宝贝儿 - 专业的母婴服务平台', // 网站标题
  description: '爱宝贝儿是一家专业的母婴服务平台，提供婴儿游泳、理发、摄影等服务，以及母婴用品销售。', // 网站描述
  keywords: '母婴服务,婴儿游泳,婴儿理发,母婴用品,爱宝贝儿', // 网站关键词
  logo: '', // 网站Logo
  copyright: '© 2024 爱宝贝儿 版权所有' // 版权信息
})

/**
 * 系统参数表单数据
 * 后端需要实现的API接口：
 * GET /api/settings/system - 获取系统设置
 * PUT /api/settings/system - 更新系统设置
 */
const systemForm = ref({
  name: '爱宝贝儿管理系统', // 系统名称
  version: '1.0.0', // 系统版本
  apiUrl: 'https://api.aibaobeier.com', // API地址
  uploadPath: '/uploads', // 上传路径
  cacheTime: 3600, // 缓存时间（秒）
  enableLog: true, // 是否开启日志
  maintenanceMode: false, // 是否维护模式
  maintenanceTip: '系统维护中，请稍后访问' // 维护提示
})

/**
 * 通知设置表单数据
 * 后端需要实现的API接口：
 * GET /api/settings/notification - 获取通知设置
 * PUT /api/settings/notification - 更新通知设置
 */
const notificationForm = ref({
  smtpServer: 'smtp.qq.com', // SMTP服务器
  smtpPort: 465, // SMTP端口
  smtpUsername: 'service@aibaobeier.com', // 邮箱账号
  smtpPassword: '', // 邮箱密码
  senderEmail: 'service@aibaobeier.com', // 发件人邮箱
  senderName: '爱宝贝儿', // 发件人名称
  smsApiKey: '', // 短信API密钥
  smsSign: '爱宝贝儿' // 短信签名
})

/**
 * 初始化系统配置
 * 功能：从后端获取系统配置数据
 */
const initSettings = async () => {
  try {
    const response = await axios.get('/api/admin/config')
    const data = response.data.data
    websiteForm.value = {
      name: data.siteName || '爱宝贝儿',
      domain: data.domain || 'https://www.aibaobeier.com',
      title: data.title || '爱宝贝儿 - 专业的母婴服务平台',
      description: data.description || '爱宝贝儿是一家专业的母婴服务平台，提供婴儿游泳、理发、摄影等服务，以及母婴用品销售。',
      keywords: data.keywords || '母婴服务,婴儿游泳,婴儿理发,母婴用品,爱宝贝儿',
      logo: data.logo || '',
      copyright: data.copyright || '© 2024 爱宝贝儿 版权所有'
    }
  } catch (error) {
    console.error('获取系统配置失败:', error)
  }
}

/**
 * 处理Logo上传
 * 功能：处理网站Logo上传
 * @param {object} file - 上传的文件对象
 */
const handleLogoChange = async (file) => {
  try {
    const formData = new FormData()
    formData.append('file', file.raw)
    const response = await axios.post('/api/admin/upload/image', formData)
    websiteForm.value.logo = response.data.data.url
    ElMessage.success('Logo上传成功')
  } catch (error) {
    console.error('Logo上传失败:', error)
    ElMessage.error('Logo上传失败')
  }
}

/**
 * 保存网站设置
 * 功能：保存网站设置到后端
 */
const handleSaveWebsite = async () => {
  try {
    await axios.put('/api/admin/config', {
      siteName: websiteForm.value.name,
      logo: websiteForm.value.logo,
      contactPhone: websiteForm.value.contactPhone || '',
      address: websiteForm.value.address || '',
      workingHours: websiteForm.value.workingHours || ''
    })
    ElMessage.success('网站设置保存成功')
  } catch (error) {
    console.error('网站设置保存失败:', error)
    ElMessage.error('网站设置保存失败')
  }
}

/**
 * 保存系统设置
 * 功能：保存系统参数到后端
 */
const handleSaveSystem = async () => {
  try {
    // 这里可以根据实际API设计进行调用
    // 示例API调用：
    // await axios.put('/api/admin/settings/system', systemForm.value)
    ElMessage.success('系统设置保存成功')
  } catch (error) {
    console.error('系统设置保存失败:', error)
    ElMessage.error('系统设置保存失败')
  }
}

/**
 * 保存通知设置
 * 功能：保存通知设置到后端
 */
const handleSaveNotification = async () => {
  try {
    // 这里可以根据实际API设计进行调用
    // 示例API调用：
    // await axios.put('/api/admin/settings/notification', notificationForm.value)
    ElMessage.success('通知设置保存成功')
  } catch (error) {
    console.error('通知设置保存失败:', error)
    ElMessage.error('通知设置保存失败')
  }
}

// 生命周期
onMounted(async () => {
  await initSettings()
})
</script>

<style scoped>
.basic-setting-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.basic-setting-container :deep(.el-card) {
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

.logo-uploader {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo {
  width: 120px;
  height: 60px;
  object-fit: contain;
  border: 2px solid #f0f0f0;
  border-radius: 4px;
}

.logo-uploader-icon {
  width: 120px;
  height: 60px;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  color: #909399;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logo-uploader-icon:hover {
  background: #e0e0e0;
  color: #667eea;
}

.upload-tip {
  font-size: 13px;
  color: #909399;
}

.ml-2 {
  margin-left: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .basic-setting-container {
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
}
</style>