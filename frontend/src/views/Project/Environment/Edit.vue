<template>
  <div class="environment-edit">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <el-button @click="handleBack" type="text" class="back-button" icon="ArrowLeft" plain>返回环境列表</el-button>
      </div>
      <div class="header-actions" style="padding-bottom: 10px;">
        <el-button @click="handleRefresh" :loading="loading" icon="Refresh" plain type="success">刷新</el-button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="8" animated/>
    </div>

    <!-- 主要内容 -->
    <div v-else-if="environmentData.id" class="page-content">
      <el-tabs v-model="activeTab" type="border-card" class="environment-tabs">
        <template #extra>
          <div class="tabs-extra-actions">
            <el-button type="text" class="back-button" @click="handleBack" icon="ArrowLeft" plain>返回环境列表
            </el-button>
            <el-button @click="handleRefresh" :loading="loading" icon="Refresh" plain type="success">刷新</el-button>
          </div>
        </template>
        <!-- 基本信息 Tab -->
        <el-tab-pane label="基本信息" name="basic">
          <template #label>
            <span class="tab-label">
              <el-icon><InfoFilled/></el-icon>
              基本信息
            </span>
          </template>
          <BasicInfoTab :environment-data="environmentData" @update="handleEnvironmentUpdate"/>
        </el-tab-pane>
        <!-- 环境变量 Tab -->
        <el-tab-pane label="环境变量" name="variables">
          <template #label>
            <span class="tab-label">
              <el-icon><Setting/></el-icon>
              环境变量
            </span>
          </template>
          <EnvironmentVariablesTab :environment-id="Number(environmentId)" :configs="environmentData.configs"
                                   @update="handleEnvironmentUpdate"/>
        </el-tab-pane>
        <!-- 数据库配置 Tab -->
        <el-tab-pane label="数据库配置" name="database">
          <template #label>
            <span class="tab-label">
              <el-icon><Coin/></el-icon>
              数据库配置
            </span>
          </template>
          <DatabaseConfigTab :environment-id="Number(environmentId)" :databases="environmentData.databases"
                             @update="handleEnvironmentUpdate"/>
        </el-tab-pane>
        <!-- 全局函数 Tab -->
        <el-tab-pane label="全局函数" name="functions">
          <template #label>
            <span class="tab-label">
              <el-icon><Document/></el-icon>
              全局函数
            </span>
          </template>
          <GlobalFunctionTab :environment-data="environmentData" @update="handleEnvironmentUpdate"/>
        </el-tab-pane>
      </el-tabs>
    </div>
    <!-- 错误状态 -->
    <div v-else class="error-container">
      <el-empty description="环境数据加载失败" :image-size="120">
        <el-button type="primary" @click="loadEnvironmentData">重新加载</el-button>
      </el-empty>
    </div>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {Coin, Document, InfoFilled, Setting} from '@element-plus/icons-vue'
import {useProjectStore} from '@/stores'
import {getTestEnvironmentDetail} from '@/api/environment'
// 导入Tab组件
import BasicInfoTab from './components/BasicInfoTab.vue'
import EnvironmentVariablesTab from './components/EnvironmentVariablesTab.vue'
import DatabaseConfigTab from './components/DatabaseConfigTab.vue'
import GlobalFunctionTab from './components/GlobalFunctionTab.vue'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()

// 响应式数据
const loading = ref(false)
const activeTab = ref('basic')
const environmentData = reactive({
  id: null,
  name: '',
  func_global: '',
  created_at: '',
  updated_at: ''
})

// 获取环境ID
const environmentId = computed(() => {
  return route.params.environmentId
})

// 加载环境数据
const loadEnvironmentData = async () => {
  if (!projectStore.currentProject?.id || !environmentId.value) {
    ElMessage.error('参数错误')
    return
  }
  try {
    loading.value = true
    const response = await getTestEnvironmentDetail(
        projectStore.currentProject.id,
        environmentId.value
    )
    if (response.data) {
      Object.assign(environmentData, response.data)
    }
  } catch (error) {
    ElMessage.error('加载环境数据失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 处理环境数据更新
const handleEnvironmentUpdate = (updatedData) => {
  Object.assign(environmentData, updatedData)
}

// 处理返回
const handleBack = () => {
  router.push('/project-settings/environment')
}

// 处理刷新
const handleRefresh = () => {
  loadEnvironmentData()
}

// 监听路由参数变化
watch(() => route.params.environmentId, (newId) => {
  if (newId) {
    loadEnvironmentData()
  }
}, {immediate: true})

// 组件挂载时加载数据
onMounted(() => {
  // 确保项目数据已加载
  if (!projectStore.currentProject?.id) {
    ElMessage.error('请先选择项目')
    router.push('/projects')
    return
  }

  loadEnvironmentData()
})
</script>

<style scoped>
.environment-edit {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 0 !important;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-button {
  font-size: 15px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.page-title h2 {
  color: #303133;
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 600;
}

.page-title p {
  color: #606266;
  margin: 0;
  font-size: 14px;
}

.loading-container {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.page-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* Tabs 右侧操作区域样式 */
.tabs-extra-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .environment-edit {
    padding: 12px;
  }

  .page-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
    padding: 0 !important;

  }

  .header-left {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;

  }

  .page-title h2 {
    font-size: 20px;
  }

  .tab-label {
    gap: 4px;
  }
}

@media (max-width: 480px) {
  .environment-edit {
    padding: 8px;
  }

  .page-header {
    padding: 0 !important;
  }

  .page-title h2 {
    font-size: 18px;
  }

  .back-button {
    padding: 6px 10px;
    font-size: 13px;
  }
}
</style>