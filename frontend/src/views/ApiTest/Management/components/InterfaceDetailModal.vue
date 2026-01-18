<template>
  <div class="interface-detail-modal">
    <el-dialog :model-value="visible" @update:model-value="$emit('update:visible', $event)" title="接口详情" width="70%"
               top="5vh" :close-on-click-modal="false" :close-on-press-escape="false">
      <div v-if="interfaceData" class="interface-detail-content">
        <!-- 头部信息卡片 -->
        <div class="interface-header-card">
          <div class="header-left">
            <div class="interface-title">
              <el-icon class="title-icon">
                <Document/>
              </el-icon>
              <span>{{ interfaceData.summary || interfaceData.path }}</span>
            </div>
            <div class="interface-path">
              <el-tag :type="getMethodTagType(interfaceData.method)">
                {{ interfaceData.method }}
              </el-tag>
              <code>{{ interfaceData.path }}</code>
            </div>
          </div>
          <div class="header-right">
            <div class="time-info">
              <div class="time-item">
                <el-icon>
                  <Clock/>
                </el-icon>
                <span>创建时间：{{ formatDate(interfaceData.created_at) }}</span>
              </div>
              <div class="time-item">
                <el-icon>
                  <Refresh/>
                </el-icon>
                <span>更新时间：{{ formatDate(interfaceData.updated_at) }}</span>
              </div>
            </div>
          </div>
        </div>
        <!-- 接口详情网格布局 -->
        <div class="interface-details-grid">
          <!-- 基本信息 -->
          <div class="detail-card">
            <div class="detail-header">
              <el-icon class="detail-icon">
                <InfoFilled/>
              </el-icon>
              <h4>基本信息</h4>
            </div>
            <div class="detail-content">
              <div class="info-item">
                <label>接口名称：</label>
                <span>{{ interfaceData.summary || '-' }}</span>
              </div>
              <div class="info-item">
                <label>接口描述：</label>
                <span>{{ interfaceData.description || '-' }}</span>
              </div>
              <div class="info-item">
                <label>所属模块：</label>
                <span>{{ interfaceData.module || '-' }}</span>
              </div>
            </div>
          </div>
          <!-- 请求参数 -->
          <div class="detail-card full-width">
            <div class="detail-header">
              <el-icon class="detail-icon">
                <Setting/>
              </el-icon>
              <h4>路径参数和请求头</h4>
            </div>
            <div class="detail-content">
              <el-tabs v-model="activeTab" class="parameter-tabs">
                <el-tab-pane label="路径参数" name="path">
                  <div v-if="interfaceData.parameters?.path?.length > 0" class="parameter-list">
                    <div v-for="param in interfaceData.parameters.path" :key="param.name" class="parameter-item">
                      <div class="param-name">{{ param.name }}</div>
                      <div class="param-type">{{ param.type || 'string' }}</div>
                      <div class="param-required">{{ param.required ? '必填' : '可选' }}</div>
                      <div class="param-description">{{ param.description || '-' }}</div>
                    </div>
                  </div>
                  <div v-else class="empty-state">
                    <el-empty description='暂无数据'></el-empty>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="查询参数" name="query">
                  <div v-if="interfaceData.parameters?.query?.length > 0" class="parameter-list">
                    <div v-for="param in interfaceData.parameters.query" :key="param.name" class="parameter-item">
                      <div class="param-name">{{ param.name }}</div>
                      <div class="param-type">{{ param.type || 'string' }}</div>
                      <div class="param-required">{{ param.required ? '必填' : '可选' }}</div>
                      <div class="param-description">{{ param.description || '-' }}</div>
                    </div>
                  </div>
                  <div v-else class="empty-state">
                    <el-empty description='暂无数据'></el-empty>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="请求头参数" name="header">
                  <div v-if="interfaceData.parameters?.header?.length > 0" class="parameter-list">
                    <div v-for="param in interfaceData.parameters.header" :key="param.name" class="parameter-item">
                      <div class="param-name">{{ param.name }}</div>
                      <div class="param-type">{{ param.type || 'string' }}</div>
                      <div class="param-required">{{ param.required ? '必填' : '可选' }}</div>
                      <div class="param-description">{{ param.description || '-' }}</div>
                    </div>
                  </div>
                  <div v-else class="empty-state">
                    <el-empty description='暂无数据'></el-empty>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </div>
          </div>
          <!-- 请求体 -->
          <div class="detail-card full-width">
            <div class="detail-header">
              <el-icon class="detail-icon">
                <Document/>
              </el-icon>
              <h4>请求体参数</h4>
            </div>
            <div class="detail-content">
              <div v-if="interfaceData.request_body && Object.keys(interfaceData.request_body).length > 0"
                   class="request-body-content">
                <div class="json-content">
                  <pre class="json-text">{{ formattedRequestBody }}</pre>
                </div>
              </div>
              <div v-else class="empty-state">
                <el-empty description='暂无数据'></el-empty>
              </div>
            </div>
          </div>
          <!-- 响应信息 -->
          <div class="detail-card full-width">
            <div class="detail-header">
              <el-icon class="detail-icon">
                <DataLine/>
              </el-icon>
              <h4>响应示例</h4>
            </div>
            <div class="detail-content">
              <div v-if="interfaceData.responses && interfaceData.responses.length > 0" class="responses-content">
                <div v-for="(response, index) in interfaceData.responses" :key="index" class="response-item">
                  <div class="response-header">
                    <el-tag :type="getStatusTagType(response.status_code)">
                      {{ response.status_code }}
                    </el-tag>
                    <span class="response-description">{{ response.description || '-' }}</span>
                  </div>
                  <div v-if="response.content" class="response-content">
                    <div class="json-content">
                      <pre class="json-text">{{ formatJson(response.content) }}</pre>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <el-empty description='暂无数据'></el-empty>
              </div>
            </div>
          </div>
          <!-- 依赖组信息 -->
          <div class="detail-card full-width">
            <div class="detail-header">
              <el-icon class="detail-icon">
                <Connection/>
              </el-icon>
              <h4>接口前置依赖</h4>
            </div>
            <div class="detail-content">
              <div v-if="interfaceData.dependency_groups && interfaceData.dependency_groups.length > 0"
                   class="dependency-groups-content">
                <div v-for="group in interfaceData.dependency_groups" :key="group.id" class="dependency-group-item">
                  <div class="group-header">
                    <div class="group-title">
                      <el-icon class="group-icon">
                        <FolderOpened/>
                      </el-icon>
                      <span class="group-name">{{ group.name }}</span>
                      <el-tag size="small" type="info">{{ group.dependencies?.length || 0 }} 个依赖</el-tag>
                    </div>
                    <div class="group-description">{{ group.description || '暂无描述' }}</div>
                  </div>
                  <div v-if="group.dependencies && group.dependencies.length > 0" class="dependencies-list">
                    <div class="dependencies-header">
                      <div class="dep-col-name">依赖名称</div>
                      <div class="dep-col-type">类型</div>
                      <div class="dep-col-source">源接口</div>
                      <div class="dep-col-field">源字段路径</div>
                      <div class="dep-col-target">目标字段</div>
                      <div class="dep-col-status">状态</div>
                    </div>
                    <div v-for="dependency in group.dependencies" :key="dependency.id" class="dependency-item">
                      <div class="dep-col-name">
                        <span class="dependency-name">{{ dependency.name }}</span>
                        <div class="dependency-desc">{{ dependency.description || '-' }}</div>
                      </div>
                      <div class="dep-col-type">
                        <el-tag :type="getDependencyTypeTagType(dependency.dependency_type)" size="small">
                          {{ getDependencyTypeLabel(dependency.dependency_type) }}
                        </el-tag>
                      </div>
                      <div class="dep-col-source">
                        <span v-if="dependency.source_interface_id" class="source-interface">
                          接口 #{{ dependency.source_interface_id }}
                        </span>
                        <span v-else class="no-source">-</span>
                      </div>
                      <div class="dep-col-field">
                        <code v-if="dependency.source_field_path" class="field-path">
                          {{ dependency.source_field_path }}
                        </code>
                        <span v-else class="no-field">-</span>
                      </div>
                      <div class="dep-col-target">
                        <code class="target-field">{{ dependency.target_field_name }}</code>
                      </div>
                      <div class="dep-col-status">
                        <el-tag :type="dependency.is_active ? 'success' : 'danger'" size="small">
                          {{ dependency.is_active ? '启用' : '禁用' }}
                        </el-tag>
                      </div>
                    </div>
                  </div>
                  <div v-else class="empty-state">
                    <el-empty description='暂无数据'></el-empty>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <el-empty description='暂无数据'></el-empty>
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="$emit('update:visible', false)">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {
  Clock,
  Connection,
  DataLine,
  Document,
  FolderOpened,
  InfoFilled,
  Refresh,
  Setting
} from '@element-plus/icons-vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  interfaceData: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:visible'])

// 响应式数据
const activeTab = ref('path')

// 格式化JSON - 添加缓存机制避免重复格式化
const formatJsonCache = new Map()
const formatJson = (obj) => {
  if (!obj) return ''
  try {
    const cacheKey = JSON.stringify(obj)
    if (formatJsonCache.has(cacheKey)) {
      return formatJsonCache.get(cacheKey)
    }
    const formatted = JSON.stringify(obj, null, 2)
    formatJsonCache.set(cacheKey, formatted)
    return formatted
  } catch (error) {
    return String(obj)
  }
}

// 缓存格式化后的请求体JSON
const formattedRequestBody = computed(() => {
  return formatJson(props.interfaceData.request_body)
})

// 缓存格式化后的响应JSON
const getFormattedResponseContent = (content) => {
  return formatJson(content)
}

// 获取方法标签类型
const getMethodTagType = (method) => {
  const typeMap = {
    'GET': 'primary',
    'POST': 'success',
    'PUT': 'warning',
    'PATCH': 'warning',
    'DELETE': 'danger'
  }
  return typeMap[method] || 'info'
}

// 获取状态码标签类型
const getStatusTagType = (statusCode) => {
  if (statusCode >= 200 && statusCode < 300) return 'success'
  if (statusCode >= 300 && statusCode < 400) return 'warning'
  if (statusCode >= 400) return 'danger'
  return 'info'
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

// 获取依赖类型标签类型
const getDependencyTypeTagType = (type) => {
  const typeMap = {
    'field_mapping': 'primary',
    'response_extraction': 'success',
    'parameter_injection': 'warning',
    'header_injection': 'info'
  }
  return typeMap[type] || 'info'
}

// 获取依赖类型标签文本
const getDependencyTypeLabel = (type) => {
  const labelMap = {
    'field_mapping': '字段映射',
    'response_extraction': '响应提取',
    'parameter_injection': '参数注入',
    'header_injection': '请求头注入'
  }
  return labelMap[type] || type
}

// 监听弹窗显示状态
watch(() => props.visible, (newVal) => {
  if (newVal) {
    activeTab.value = 'path'
  }
})
</script>

<style scoped>
/* 接口详情内容 */
.interface-detail-content {
  padding: 24px;
  background: #f8fafc;
}

/* 头部信息卡片 */
.interface-header-card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.header-left {
  flex: 1;
}

.interface-title {
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16px;
}

.title-icon {
  font-size: 24px;
  color: #409eff;
  margin-right: 12px;
}

.interface-path {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.time-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #6b7280;
}

/* 详情网格布局 */
.interface-details-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.detail-card.full-width {
  grid-column: 1 / -1;
}

/* 详情卡片头部 */
.detail-header {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-icon {
  font-size: 18px;
  color: #409eff;
}

.detail-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

/* 详情卡片内容 */
.detail-content {
  padding: 20px;
}

.info-item {
  display: flex;
  margin-bottom: 12px;
  align-items: flex-start;
}

.info-item label {
  font-weight: 600;
  color: #374151;
  min-width: 80px;
  margin-right: 12px;
}

.info-item span {
  color: #6b7280;
  line-height: 1.5;
  word-break: break-word;
}

/* 参数列表 */
.parameter-list {
  display: flex;
  flex-direction: column;
}

.parameter-item {
  display: grid;
  grid-template-columns: 1fr 100px 80px 2fr;
  padding: 12px;
  border-radius: 6px;
  border-left: 3px solid #409eff;
}

.param-name {
  font-weight: 600;
  color: #374151;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.param-type {
  color: #e6a23c;
  font-size: 13px;
  font-weight: 500;
}

.param-required {
  color: #f56c6c;
  font-size: 13px;
  font-weight: 500;
}

.param-description {
  color: #6b7280;
  font-size: 14px;
}

/* JSON内容样式 */
.json-content,
.request-body-content {
  background: #1f2937;
  border-radius: 8px;
  overflow: hidden;
}

.json-text {
  color: #e5e7eb;
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
  padding: 16px;
  background: transparent;
  overflow-x: auto;
}

/* 响应内容 */
.responses-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.response-item {
  border-radius: 8px;
  overflow: hidden;
}

.response-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
}

.response-description {
  color: #6b7280;
  font-size: 14px;
}

.response-content {
  background: #1f2937;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .interface-header-card {
    flex-direction: column;
    gap: 20px;
  }

  .header-right {
    align-items: flex-start;
    width: 100%;
  }
}

@media (max-width: 768px) {
  .interface-detail-content {
    padding: 16px;
  }

  .interface-header-card {
    padding: 20px;
  }

  .detail-content {
    padding: 16px;
  }

  .parameter-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}

/* 依赖组响应式设计 */
@media (max-width: 1200px) {
  .dependencies-header,
  .dependency-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .dependencies-header {
    display: none;
  }

  .dependency-item {
    display: flex;
    flex-direction: column;
    padding: 16px;
  }

  .dep-col-name,
  .dep-col-type,
  .dep-col-source,
  .dep-col-field,
  .dep-col-target,
  .dep-col-status {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .dep-col-name::before {
    content: "名称: ";
    font-weight: 600;
  }

  .dep-col-type::before {
    content: "类型: ";
    font-weight: 600;
  }

  .dep-col-source::before {
    content: "源接口: ";
    font-weight: 600;
  }

  .dep-col-field::before {
    content: "源字段: ";
    font-weight: 600;
  }

  .dep-col-target::before {
    content: "目标字段: ";
    font-weight: 600;
  }

  .dep-col-status::before {
    content: "状态: ";
    font-weight: 600;
  }
}
</style>