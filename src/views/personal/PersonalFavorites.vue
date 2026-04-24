<template>
  <div class="personal-favorites-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <h2>我的收藏</h2>
            <span class="header-subtitle">管理个人收藏内容</span>
          </div>
        </div>
      </template>
      
      <!-- 收藏分类 -->
      <div class="favorites-tabs">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="商品收藏" name="products">
            <!-- 商品收藏列表 -->
            <div class="favorites-list">
              <div v-for="item in productFavorites" :key="item.id" class="favorite-item">
                <div class="favorite-image">
                  <img :src="item.image" :alt="item.name" />
                </div>
                <div class="favorite-content">
                  <div class="favorite-title">{{ item.name }}</div>
                  <div class="favorite-price">¥{{ item.price }}</div>
                  <div class="favorite-category">{{ item.category }}</div>
                  <div class="favorite-stats">
                    <span>销量: {{ item.sales }}</span>
                    <span>评分: {{ item.rating }}</span>
                  </div>
                  <div class="favorite-actions">
                    <el-button size="small" @click="handleViewProduct(item)">查看商品</el-button>
                    <el-button size="small" type="danger" @click="handleRemoveFavorite('products', item.id)">取消收藏</el-button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 无收藏提示 -->
            <div v-if="productFavorites.length === 0" class="empty-favorites">
              <el-empty description="暂无商品收藏" />
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="服务收藏" name="services">
            <!-- 服务收藏列表 -->
            <div class="favorites-list">
              <div v-for="item in serviceFavorites" :key="item.id" class="favorite-item">
                <div class="favorite-image">
                  <img :src="item.image" :alt="item.name" />
                </div>
                <div class="favorite-content">
                  <div class="favorite-title">{{ item.name }}</div>
                  <div class="favorite-price">¥{{ item.price }}</div>
                  <div class="favorite-category">{{ item.category }}</div>
                  <div class="favorite-desc">{{ item.description }}</div>
                  <div class="favorite-stats">
                    <span>已预约: {{ item.booked }}</span>
                    <span>评分: {{ item.rating }}</span>
                  </div>
                  <div class="favorite-actions">
                    <el-button size="small" @click="handleViewService(item)">查看服务</el-button>
                    <el-button size="small" type="danger" @click="handleRemoveFavorite('services', item.id)">取消收藏</el-button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 无收藏提示 -->
            <div v-if="serviceFavorites.length === 0" class="empty-favorites">
              <el-empty description="暂无服务收藏" />
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="文章收藏" name="articles">
            <!-- 文章收藏列表 -->
            <div class="favorites-list">
              <div v-for="item in articleFavorites" :key="item.id" class="favorite-item article-item">
                <div class="favorite-title">{{ item.title }}</div>
                <div class="favorite-content article-content">{{ item.content }}</div>
                <div class="favorite-meta">
                  <span>{{ item.author }}</span>
                  <span>{{ item.date }}</span>
                </div>
                <div class="favorite-actions">
                  <el-button size="small" @click="handleViewArticle(item)">查看文章</el-button>
                  <el-button size="small" type="danger" @click="handleRemoveFavorite('articles', item.id)">取消收藏</el-button>
                </div>
              </div>
            </div>
            
            <!-- 无收藏提示 -->
            <div v-if="articleFavorites.length === 0" class="empty-favorites">
              <el-empty description="暂无文章收藏" />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

// 响应式数据
const activeTab = ref('products')

// 商品收藏列表
const productFavorites = ref([
  {
    id: 1,
    name: '儿童羽绒服',
    price: 299,
    category: '儿童服装',
    image: 'https://via.placeholder.com/300x200/667eea/ffffff?text=羽绒服',
    sales: 1250,
    rating: 4.8
  },
  {
    id: 2,
    name: '益智积木套装',
    price: 159,
    category: '儿童玩具',
    image: 'https://via.placeholder.com/300x200/f093fb/ffffff?text=积木',
    sales: 980,
    rating: 4.7
  },
  {
    id: 3,
    name: '儿童安全座椅',
    price: 599,
    category: '儿童用品',
    image: 'https://via.placeholder.com/300x200/4facfe/ffffff?text=安全座椅',
    sales: 750,
    rating: 4.9
  }
])

// 服务收藏列表
const serviceFavorites = ref([
  {
    id: 1,
    name: '婴儿游泳',
    price: 58,
    category: '婴儿服务',
    image: 'https://via.placeholder.com/300x200/667eea/ffffff?text=游泳',
    description: '专业婴儿游泳服务，促进宝宝健康成长',
    booked: 250,
    rating: 4.8
  },
  {
    id: 2,
    name: '婴儿理发',
    price: 38,
    category: '婴儿服务',
    image: 'https://via.placeholder.com/300x200/f093fb/ffffff?text=理发',
    description: '专业婴儿理发师，安全舒适',
    booked: 180,
    rating: 4.7
  }
])

// 文章收藏列表
const articleFavorites = ref([
  {
    id: 1,
    title: '婴儿护理常见问题解答',
    content: '本文介绍了婴儿护理过程中常见的问题及解决方案，包括喂养、睡眠、洗澡等方面的知识。',
    author: '育儿专家',
    date: '2024-01-10'
  },
  {
    id: 2,
    title: '婴儿辅食添加指南',
    content: '本文详细介绍了婴儿辅食添加的时间、方法、种类等，帮助新手父母科学喂养宝宝。',
    author: '营养师',
    date: '2024-01-05'
  }
])

// 查看商品
const handleViewProduct = (item) => {
  ElMessage.info(`查看商品：${item.name}`)
}

// 查看服务
const handleViewService = (item) => {
  ElMessage.info(`查看服务：${item.name}`)
}

// 查看文章
const handleViewArticle = (item) => {
  ElMessage.info(`查看文章：${item.title}`)
}

// 取消收藏
const handleRemoveFavorite = (type, id) => {
  if (type === 'products') {
    const index = productFavorites.value.findIndex(item => item.id === id)
    if (index !== -1) {
      productFavorites.value.splice(index, 1)
      ElMessage.success('取消收藏成功')
    }
  } else if (type === 'services') {
    const index = serviceFavorites.value.findIndex(item => item.id === id)
    if (index !== -1) {
      serviceFavorites.value.splice(index, 1)
      ElMessage.success('取消收藏成功')
    }
  } else if (type === 'articles') {
    const index = articleFavorites.value.findIndex(item => item.id === id)
    if (index !== -1) {
      articleFavorites.value.splice(index, 1)
      ElMessage.success('取消收藏成功')
    }
  }
}
</script>

<style scoped>
.personal-favorites-container {
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: 100vh;
}

.personal-favorites-container :deep(.el-card) {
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

.favorites-tabs {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.favorite-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.favorite-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.favorite-image {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.favorite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.favorite-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.favorite-price {
  font-size: 18px;
  font-weight: 700;
  color: #f56c6c;
  margin-bottom: 4px;
}

.favorite-category {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.favorite-desc {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
  line-height: 1.4;
}

.favorite-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.favorite-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.article-item {
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.article-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  margin-bottom: 8px;
}

.favorite-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.empty-favorites {
  padding: 60px 20px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .personal-favorites-container {
    padding: 16px;
  }
  
  .header-left h2 {
    font-size: 20px;
  }
  
  .favorites-tabs {
    padding: 16px;
  }
  
  .favorite-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .favorite-image {
    width: 100%;
    height: 160px;
  }
  
  .favorite-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .favorite-actions .el-button {
    flex: 1;
  }
}
</style>