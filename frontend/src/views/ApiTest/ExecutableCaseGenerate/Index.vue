<template>
  <div class="api-exec-generate-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="breadcrumb-section">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item>
            <router-link to="/api-test/base-case">基础用例</router-link>
          </el-breadcrumb-item>
          <el-breadcrumb-item>可执行用例生成</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="action-section">
        <el-button @click="goBack" plain icon="Back" type="primary">返回基础用例</el-button>
      </div>
    </div>

    <el-card class="interface-info-card">
      <template #header>
        <div class="card-header">
          <span>基础信息</span>
          <div class="header-actions">
            <el-select v-model="testEnvId" placeholder="选择测试环境" filterable style="width: 240px">
              <el-option v-for="env in testEnvOptions" :key="env.value" :label="env.label" :value="env.value"/>
            </el-select>
            <el-tag v-if="isAdditionalInfoConfigured" type="success">已配置</el-tag>
            <el-button type="primary" :disabled="!testEnvId || generating" @click="startGeneration" icon="MagicStick">
              开始生成
            </el-button>
          </div>
        </div>
      </template>
      <div class="interface-details">
        <div class="detail-item">
          <label>基础用例：</label>
          <span>{{ baseCaseName || ('基础用例 #' + baseCaseId) }}</span>
        </div>
        <div class="detail-item">
          <label>接口名称：</label>
          <span>{{ interfaceInfo.summary }}</span>
        </div>
        <div class="detail-item">
          <label>接口路径：</label>
          <code>{{ interfaceInfo.path }}</code>
        </div>
      </div>
      <!-- 详细信息：接口与基础用例 -->
      <div class="details-section">
        <el-tabs v-model="activeTab" class="details-tabs" type="card">
          <el-tab-pane label="接口信息" name="interface">
            <json-editor :model-value="interfaceInfo || {}" height="400px" :read-only="true"/>
          </el-tab-pane>
          <el-tab-pane label="基础用例信息" name="basecase">
            <json-editor :model-value="baseCaseJson" height="400px" :read-only="true"/>
          </el-tab-pane>
          <el-tab-pane label="接口依赖" name="dependency">
            <dependency-manager :project-id="projectId" :interface-id="interfaceId" :readonly="false"
                                @change="handleDependencyChange"/>
          </el-tab-pane>
          <el-tab-pane label="高级配置" name="config">
            <div class="tab-actions">
              <el-button @click="loadAdditionalInfoExample" size="small" type="primary" plain>填充示例</el-button>
              <el-button @click="formatAdditionalInfo" size="small" type="success" plain>格式化</el-button>
              <el-tag :type="isAdditionalInfoValid ? 'success' : 'danger'">
                {{ isAdditionalInfoValid ? 'JSON 合法' : 'JSON 非法' }}
              </el-tag>
            </div>
            <json-editor v-model="additionalInfoText" height="400px"/>
          </el-tab-pane>
        </el-tabs>
      </div>
      <p class="progress-text">{{ progressText }}</p>
      <el-progress :percentage="progress" :status="progressStatus" :stroke-width="12"/>
    </el-card>
    <div class="content-section">
      <div class="progress-section">
        <notification-list :notifications="notifications" @mark-as-read="markNotificationAsRead"
                           @mark-all-as-read="markAllNotificationsAsRead"/>
      </div>
      <div class="generation-section">
        <chat-container :messages="chatMessages"/>
      </div>
    </div>
  </div>
</template>

<script setup>
defineOptions({name: 'ApiExecutableCaseGenerate'})
import {computed, onMounted, onUnmounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElNotification} from 'element-plus'
import ChatContainer from '@/components/ChatContainer.vue'
import NotificationList from '@/components/NotificationList.vue'
import JsonEditor from '@/components/JsonEditor.vue'
import DependencyManager from '@/components/common/DependencyManager.vue'
import {getBasicCasesList, getInterfaceDetail} from '@/api/interface'
import {getTestEnvironments} from '@/api/environment'
import {useProjectStore, useUserStore} from '@/stores'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const userStore = useUserStore()
const projectId = ref(Number(route.params.projectId))
const baseCaseId = ref(Number(route.params.baseCaseId))
const baseCaseName = ref(route.query.baseCaseName || '')
const interfaceId = ref(route.query.interfaceId ? Number(route.query.interfaceId) : null)
const interfaceInfo = ref({id: interfaceId.value, method: '', path: '', summary: ''})
const testEnvId = ref(null)
const testEnvOptions = ref([])
const generating = ref(false)
const progress = ref(0)
const progressStatus = ref('')
const progressText = ref('准备开始生成...')
const isCompleted = ref(false)
const hasError = ref(false)
const errorMessage = ref('')
const chatMessages = ref([])
const notifications = ref([])
const streamingMessageId = ref('')
const currentStreamingMessage = ref(null)

// 依赖接口数据
const dependencyGroups = ref([])

// 高级配置（additional_info）
const additionalInfoText = ref('')
const isAdditionalInfoValid = computed(() => {
  const t = (additionalInfoText.value || '').trim()
  if (!t) return true
  try {
    JSON.parse(t);
    return true
  } catch {
    return false
  }
})
const isAdditionalInfoConfigured = computed(() => {
  const t = (additionalInfoText.value || '').trim()
  return !!t && isAdditionalInfoValid.value
})

// 基础用例详情（通过列表筛选获取）
const baseCaseDetail = ref({steps: [], expected: []})
const activeTab = ref('interface')
const baseCaseJson = computed(() => ({
  id: baseCaseId.value,
  name: baseCaseName.value || '',
  interface_id: interfaceId.value,
  steps: baseCaseDetail.value.steps || [],
  expected: baseCaseDetail.value.expected || []
}))
const loadBaseCaseDetail = async () => {
  if (!projectId.value) return
  // 优先按 interfaceId 过滤；若缺失，则拉取列表并回填
  let list = []
  if (interfaceId.value) {
    const res = await getBasicCasesList(projectId.value, {interface_id: interfaceId.value, page: 1, page_size: 100})
    list = res?.data?.base_cases || res?.base_cases || []
  } else {
    const res = await getBasicCasesList(projectId.value, {page: 1, page_size: 100})
    list = res?.data?.base_cases || res?.base_cases || []
  }
  const found = list.find(item => Number(item.id) === Number(baseCaseId.value))
  if (found) {
    baseCaseDetail.value = {steps: found.steps || [], expected: found.expected || []}
    // 若未传入名称与接口ID，进行回填
    if (!baseCaseName.value) baseCaseName.value = found.name || ''
    if (!interfaceId.value && found.interface_id) {
      interfaceId.value = Number(found.interface_id)
      // 回填后加载接口详情
      await loadInterfaceDetail()
    }
  }
}

const addMessage = (type, content) => {
  // 兼容旧消息容器
  notifications.value.push({id: `n_${Date.now()}`, type, message: content, timestamp: Date.now(), read: false})
}
const addChatMessage = (role, content, isStreaming = false) => {
  const message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    role,
    content,
    timestamp: Date.now(),
    isStreaming
  }
  chatMessages.value.push(message)
  return message.id
}
const startStreamingMessage = (role, initialContent = '') => {
  const id = `stream_${Date.now()}_${Math.random().toString(36).slice(2)}`
  const msg = {id, role, content: initialContent, timestamp: Date.now(), isStreaming: true}
  chatMessages.value.push(msg)
  currentStreamingMessage.value = msg
  streamingMessageId.value = id
  return id
}
const updateStreamingMessage = (id, content, isComplete = false) => {
  const idx = chatMessages.value.findIndex(m => m.id === id)
  if (idx !== -1) {
    chatMessages.value[idx].content = content
    chatMessages.value[idx].isStreaming = !isComplete
  }
  if (isComplete) {
    streamingMessageId.value = ''
    currentStreamingMessage.value = null
  }
}

const loadInterfaceDetail = async () => {
  if (!interfaceId.value || !projectId.value) return
  const resp = await getInterfaceDetail(projectId.value, interfaceId.value)
  interfaceInfo.value = resp?.data || resp || {}
}

const loadTestEnvironments = async () => {
  if (!projectId.value) return
  const res = await getTestEnvironments(projectId.value, {page: 1, page_size: 50})
  const list = res?.data?.environments || res?.environments || []
  testEnvOptions.value = list.map(e => ({label: e.name, value: e.id}))
  if (testEnvOptions.value.length > 0) testEnvId.value = testEnvOptions.value[0].value
}

const goBack = () => {
  router.push({name: 'ApiTestBaseCase', params: {projectId: projectId.value}})
}

// 处理依赖变化
const handleDependencyChange = (groups) => {
  dependencyGroups.value = groups
}

const clearChat = () => {
  chatMessages.value = []
  streamingMessageId.value = ''
  currentStreamingMessage.value = null
}

const addNotification = (type, message) => {
  notifications.value.push({
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    type,
    message,
    timestamp: Date.now(),
    read: false
  })
}
const markNotificationAsRead = (id) => {
  const n = notifications.value.find(n => n.id === id)
  if (n) n.read = true
}
const markAllNotificationsAsRead = () => {
  notifications.value.forEach(n => n.read = true)
}

// SSE 开始生成
const startGeneration = async () => {
  if (!projectId.value || !baseCaseId.value) {
    ElNotification({
      title: '错误',
      message: '缺少必要参数',
      type: 'error',
      duration: 1500
    })
    return
  }
  if (!testEnvId.value) {
    ElNotification({
      title: '错误',
      message: '请选择测试环境',
      type: 'error',
      duration: 1500
    })
    return
  }
  if (!isAdditionalInfoValid.value) {
    ElNotification({
      title: '错误',
      message: 'additional_info JSON 无效，请修正后再试',
      type: 'error',
      duration: 1500
    })
    return
  }

  generating.value = true
  isCompleted.value = false
  hasError.value = false
  errorMessage.value = ''
  progress.value = 0
  progressStatus.value = ''
  progressText.value = '准备开始生成...'
  clearChat()
  notifications.value = []
  const sseUrl = `${import.meta.env.VITE_BASE_API}/interface/${projectId.value}/base-cases/${baseCaseId.value}/generate-test-cases`
  try {
    const token = userStore.token
    if (!token) throw new Error('用户未登录')
    // 使用POST + SSE
    let additionalInfoObj = {}
    const t = (additionalInfoText.value || '').trim()
    if (t) {
      try {
        additionalInfoObj = JSON.parse(t)
      } catch {
        throw new Error('additional_info 不是合法 JSON')
      }
    }
    const response = await fetch(sseUrl, {
      method: 'POST',
      headers: {
        'Accept': 'text/event-stream',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({test_id: Number(testEnvId.value), additional_info: additionalInfoObj})
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let progressValue = 0
    let currentStreamingId = null
    addChatMessage('system', '🚀 开始生成可执行用例，正在连接服务器...')
    addNotification('start', '开始生成可执行用例')
    while (true) {
      const {done, value} = await reader.read()
      if (done) {
        generating.value = false
        isCompleted.value = true
        progress.value = 100
        progressStatus.value = 'success'
        progressText.value = '生成完成'
        if (currentStreamingId && currentStreamingMessage.value) {
          updateStreamingMessage(currentStreamingId, currentStreamingMessage.value.content, true)
        } else {
          addChatMessage('assistant', '✅ 生成完成！')
        }
        break
      }
      buffer += decoder.decode(value, {stream: true})
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6).trim()
        if (!data) continue
        if (data === '[DONE]') {
          generating.value = false
          isCompleted.value = true
          progress.value = 100
          progressStatus.value = 'success'
          progressText.value = '生成完成'
          if (currentStreamingId && currentStreamingMessage.value) {
            updateStreamingMessage(currentStreamingId, currentStreamingMessage.value.content, true)
          } else {
            addChatMessage('assistant', '✅ 生成完成！')
          }
          return
        }
        try {
          const payload = JSON.parse(data)
          if (payload.type === 'start') {
            if (!currentStreamingId) currentStreamingId = startStreamingMessage('assistant', `🔄 ${payload.message}\n`)
            addNotification('start', payload.message)
          } else if (payload.type === 'info') {
            progressValue = Math.min(progressValue + 10, 90)
            progress.value = progressValue
            progressText.value = payload.message
            addNotification('info', payload.message)
          } else if (payload.type === 'progress') {
            if (!currentStreamingId) currentStreamingId = startStreamingMessage('assistant', payload.message)
            else if (currentStreamingMessage.value) {
              currentStreamingMessage.value.content += payload.message
              updateStreamingMessage(currentStreamingId, currentStreamingMessage.value.content, false)
            }
          } else {
            addMessage(payload.type || 'info', payload.message)
          }
        } catch (err) {
          addMessage('error', `数据解析错误：${err.message}`)
          addChatMessage('system', `❌ 数据解析错误：${err.message}`)
        }
      }
    }
  } catch (error) {
    generating.value = false
    progress.value = 100
    progressStatus.value = 'exception'
    progressText.value = '生成失败'
    hasError.value = true
    errorMessage.value = error.message
    if (currentStreamingMessage.value) {
      currentStreamingMessage.value.content += `
❌ 生成失败：${error.message}`
      updateStreamingMessage(streamingMessageId.value, currentStreamingMessage.value.content, true)
    } else {
      addChatMessage('system', `❌ 生成失败：${error.message}`)
    }
    ElNotification({
      title: '生成失败',
      message: '生成可执行用例失败',
      type: 'error',
      duration: 1500
    })
  }
}

onMounted(() => {
  if (!projectId.value) {
    const p = projectStore.currentProject?.id || JSON.parse(localStorage.getItem('currentProject') || '{}')?.id
    if (p) projectId.value = Number(p)
  }
  loadInterfaceDetail()
  loadTestEnvironments()
  loadBaseCaseDetail()
})

onUnmounted(() => {
  generating.value = false
})

// 额外操作函数
const loadAdditionalInfoExample = () => {
  additionalInfoText.value = JSON.stringify({
    todo: '无额外配置说明',

  }, null, 2)
}
const formatAdditionalInfo = () => {
  const t = (additionalInfoText.value || '').trim()
  if (!t) return
  try {
    additionalInfoText.value = JSON.stringify(JSON.parse(t), null, 2);
    ElNotification({
      title: '成功',
      message: '已格式化',
      type: 'success',
      duration: 1500
    })
  } catch {
    ElNotification({
      title: '错误',
      message: '不是合法 JSON，无法格式化',
      type: 'error',
      duration: 1500
    })
  }
}

</script>

<style scoped>
.api-exec-generate-page {
  padding: 10px;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.title-section h2 {
  color: #303133;
  margin: 0 0 4px 0;
  font-size: 24px;
  font-weight: 600;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.interface-details {
  display: flex;
  flex-direction: row;
}

.detail-item {
  display: flex;
  align-items: center;
  flex: 1;
}

.detail-item label {
  font-weight: 600;
  min-width: 80px;
  margin-right: 12px;
}

.content-section {
  display: flex;
  gap: 20px;
  width: 100%;
  height: 800px;
}

.progress-section {
  width: 30%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 800px;
  overflow-y: auto;
}

.progress-text {
  margin: 8px 0 0 0;
  font-size: 14px;
  color: #606266;
  text-align: center;
}

.generation-section {
  width: 70%;
  display: flex;
  flex-direction: column;
  height: 800px;
  overflow-y: auto;
}

.details-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 16px;
}

.details-tabs {
  margin-top: 8px;
}

.tab-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}
</style>