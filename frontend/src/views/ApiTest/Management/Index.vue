<template>
  <div class="api-management-page">
    <!-- 页面头部（与自动化用例页面一致） -->
    <div class="page-header">
      <div class="header-content">
        <div class="title-section">
          <h2>接口管理</h2>
          <p class="subtitle">管理项目中的API接口信息</p>
        </div>
        <div class="action-section">
          <el-button type="primary" @click="handleCreateInterface" icon="Plus" plain>新增接口</el-button>
          <el-button @click="fetchInterfaceList" icon="Refresh" plain type="success">刷新</el-button>
        </div>
      </div>
    </div>

    <!-- 筛选工具栏（与自动化用例页面一致） -->
    <div class="filter-toolbar">
      <el-card>
        <div class="filter-content">
          <div class="filter-left">
            <el-input v-model="searchForm.search" placeholder="搜索接口路径或名称" style="width: 300px" clearable
                      @input="handleSearch">
              <template #prefix>
                <el-icon>
                  <Search/>
                </el-icon>
              </template>
            </el-input>
          </div>
          <div class="filter-right">
            <el-select v-model="searchForm.method" placeholder="请求方法" style="width: 120px" clearable
                       @change="handleSearch">
              <el-option label="GET" value="GET"/>
              <el-option label="POST" value="POST"/>
              <el-option label="PUT" value="PUT"/>
              <el-option label="PATCH" value="PATCH"/>
              <el-option label="DELETE" value="DELETE"/>
            </el-select>
            <el-button @click="handleSearch" style="margin-left: 12px" type="primary" plain icon="Search">搜索
            </el-button>
            <el-button @click="handleReset" style="margin-left: 12px" type="danger" plain icon="Refresh">重置
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <el-card class="content-card">
        <!-- 接口列表表格 -->
        <div class="table-section">
          <template v-if="interfaceList.length > 0">
            <el-table v-loading="loading" :data="interfaceList" style="width: 100%">
              <el-table-column label="ID" prop="id" width="100"/>
              <el-table-column label="接口名称" prop="summary" min-width="150" show-overflow-tooltip>
                <template #default="{ row }">
                  <b>{{ row.summary }}</b>
                </template>
              </el-table-column>
              <el-table-column label="请求方法" prop="method" width="100">
                <template #default="{ row }">
                  <el-tag :type="getMethodTagType(row.method)">{{ row.method }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="接口路径" prop="path" min-width="200"></el-table-column>
              <el-table-column label="更新时间" prop="updated_at" width="160">
                <template #default="{ row }">
                  {{ formatDate(row.updated_at) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="400" fixed="right">
                <template #default="{ row }">
                  <div class="action-buttons">
                    <el-button type="info" size="small" @click="handleViewDetail(row)" icon="View" plain>查看
                    </el-button>
                    <el-button type="primary" size="small" @click="handleEditInterface(row)" icon="Edit" plain>编辑
                    </el-button>
                    <el-button type="success" size="small" @click="handleGenerateCase(row)" icon="MagicStick" plain>
                      生成用例
                    </el-button>
                    <el-button type="danger" size="small" @click="handleDeleteInterface(row)" icon="Delete" plain>删除
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </template>
          <template v-else>
            <div class="empty-state" @click="handleCreateInterface">
              <el-empty description="暂无数据" :image-size="200">
                <el-button type="primary" @click.stop="handleCreateInterface" plain icon="Plus">
                  创建第一个接口
                </el-button>
              </el-empty>
            </div>
          </template>

          <!-- 分页导航 -->
          <div class="pagination-container">
            <el-pagination
                v-model:current-page="pagination.page"
                v-model:page-size="pagination.pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="pagination.total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑接口弹窗 -->
    <el-dialog v-model="formModalVisible" :title="isEditMode ? '编辑接口' : '新增接口'" width="70%"
               :close-on-click-modal="false" class="interface-form-dialog">
      <InterfaceForm ref="interfaceFormRef" v-model="formData" :visible="formModalVisible"
                     :mode="isEditMode ? 'edit' : 'create'" @submit="handleFormSubmit" @cancel="handleFormCancel"/>
    </el-dialog>
    <!-- 接口详情弹窗 -->
    <InterfaceDetailModal v-model:visible="detailModalVisible" :interface-data="currentInterface"/>
    <!-- 用例生成选择弹窗 -->
    <el-dialog v-model="generateCaseDialogVisible" title="选择用例生成类型" width="500px" :close-on-click-modal="false">
      <div class="generate-case-options">
        <div class="option-card" @click="selectedGenerateType = 'basic'"
             :class="{ active: selectedGenerateType === 'basic' }">
          <div class="option-icon">
            <el-icon size="24">
              <Document/>
            </el-icon>
          </div>
          <div class="option-content">
            <h4>生成API测试点</h4>
            <p>基于接口文档生成API测试点，可在测试点管理页面生成测试用例。</p>
          </div>
          <div class="option-radio">
            <el-radio v-model="selectedGenerateType" label="basic"/>
          </div>
        </div>
        <div class="option-card" @click="selectedGenerateType = 'complete'"
             :class="{ active: selectedGenerateType === 'complete' }">
          <div class="option-icon">
            <el-icon size="24">
              <MagicStick/>
            </el-icon>
          </div>
          <div class="option-content">
            <h4>生成API测试用例</h4>
            <p>基于接口文档和测试环境生成测试点和可执行测试用例，包含环境变量和依赖处理，所需时间比较长。</p>
          </div>
          <div class="option-radio">
            <el-radio v-model="selectedGenerateType" label="complete"/>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="generateCaseDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmGenerateCase" :disabled="!selectedGenerateType">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessageBox, ElNotification} from 'element-plus'
import {Document, MagicStick, Search} from '@element-plus/icons-vue'
import {
  createApiInterface,
  deleteApiInterface,
  getInterfaceDetail,
  getProjectInterfaces,
  updateApiInterface
} from '@/api/interface'
import {getTestEnvironments} from '@/api/environment'
import {useProjectStore} from '@/stores'
import InterfaceForm from './components/InterfaceForm.vue'
import InterfaceDetailModal from './components/InterfaceDetailModal.vue'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()

const projectId = computed(() => {
  // 优先从Pinia中获取项目ID
  if (projectStore.currentProject?.id) {
    return projectStore.currentProject.id
  }
  // 如果Pinia中没有，尝试从路由参数获取
  if (route.params.projectId) {
    return route.params.projectId
  }
  // 如果都没有，提示用户选择项目
  ElNotification({
    title: '参数错误',
    message: '请先选择项目',
    type: 'error',
    duration: 1500
  })
  router.push('/project')
  return null
})

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const interfaceList = ref([])
const formModalVisible = ref(false)
const detailModalVisible = ref(false)
const isEditMode = ref(false)
const currentInterface = ref(null)
const interfaceFormRef = ref(null)
// 用例生成相关数据
const generateCaseDialogVisible = ref(false)
const selectedGenerateType = ref('')
const selectedTestEnvId = ref(null)
const testEnvironments = ref([])
const currentGenerateInterface = ref(null)

// 表单数据
const formData = ref({
  method: 'GET',
  path: '',
  summary: '',
  description: '',
  module: '',
  parameters: {
    path: [],
    query: [],
    header: []
  },
  requestBody: {
    content_type: 'application/json',
    body: []
  },
  responses: []
})

// 搜索表单
const searchForm = reactive({
  search: '',
  method: '',
  module: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 获取接口列表
const fetchInterfaceList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.page,
      page_size: pagination.pageSize,
      search: searchForm.search,
      method: searchForm.method,
      module: searchForm.module
    }
    const response = await getProjectInterfaces(projectId.value, params)
    interfaceList.value = response.data.interfaces || []
    pagination.total = response.data.total || 0
    // 已移除顶部统计信息
  } catch (error) {
    ElNotification({
      title: '加载失败',
      message: '获取接口列表失败',
      type: 'error',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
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

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

// 事件处理函数
const handleSearch = () => {
  pagination.page = 1
  fetchInterfaceList()
}

const handleReset = () => {
  searchForm.search = ''
  searchForm.method = ''
  searchForm.module = ''
  pagination.page = 1
  fetchInterfaceList()
}

const handleCreateInterface = (prefilledData = null) => {
  currentInterface.value = null
  isEditMode.value = false
  // 如果有预填充数据，使用预填充数据，否则使用默认数据
  if (prefilledData) {
    formData.value = {
      method: prefilledData.method || 'GET',
      path: prefilledData.path || '',
      summary: prefilledData.summary || '',
      description: prefilledData.description || '',
      module: prefilledData.module || '',
      parameters: prefilledData.parameters || {
        path: [],
        query: [],
        header: []
      },
      requestBody: prefilledData.requestBody || {
        content_type: 'application/json',
        body: []
      },
      request_body: prefilledData.request_body || {},
      responses: prefilledData.responses || []
    }
  } else {
    // 重置表单数据
    formData.value = {
      method: 'GET',
      path: '',
      summary: '',
      description: '',
      parameters: {
        path: [],
        query: [],
        header: []
      },
      request_body: {},
      responses: []
    }
  }
  formModalVisible.value = true
}

const handleEditInterface = async (row) => {
  try {
    // 调用接口详情API获取完整数据
    const response = await getInterfaceDetail(projectId.value, row.id)
    const interfaceDetail = response.data
    currentInterface.value = {...interfaceDetail}
    isEditMode.value = true
    // 设置表单数据，确保数据结构完整
    formData.value = {
      method: interfaceDetail.method || 'GET',
      path: interfaceDetail.path || '',
      summary: interfaceDetail.summary || '',
      description: interfaceDetail.description || '',
      parameters: interfaceDetail.parameters || {
        path: [],
        query: [],
        header: []
      },
      request_body: interfaceDetail.request_body || {},
      responses: Array.isArray(interfaceDetail.responses) ? interfaceDetail.responses : []
    }
    formModalVisible.value = true
  } catch (error) {
    ElNotification({
      title: '加载失败',
      message: '获取接口详情失败，请重试',
      type: 'error',
      duration: 1500
    })
  }
}

const handleViewDetail = async (row) => {
  try {
    // 调用API获取完整的接口详情数据，包括依赖组信息
    const response = await getInterfaceDetail(projectId.value, row.id)
    currentInterface.value = response.data
    detailModalVisible.value = true
  } catch (error) {
    ElNotification({
      title: '加载失败',
      message: '获取接口详情失败',
      type: 'error',
      duration: 1500
    })
  }
}

// 处理删除接口
const handleDeleteInterface = async (row) => {
  if (row.id === currentInterface.value?.id) {
    ElNotification({
      title: '提示',
      message: '正在编辑的接口不能删除',
      type: 'warning',
      duration: 1500
    })
    return
  }
  ElMessageBox.confirm(
      `确定要删除接口 "${row.summary}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(async () => {
    try {
      await deleteApiInterface(projectId.value, row.id)
      ElNotification({
        title: '删除成功',
        message: '接口已成功删除',
        type: 'success',
        duration: 1500
      })
      await fetchInterfaceList()
    } catch (error) {
      ElNotification({
        title: '删除失败',
        message: '接口删除失败，请重试',
        type: 'error',
        duration: 1500
      })
    }
  }).catch(() => {
    // 用户取消删除
    ElNotification({
      title: '操作取消',
      message: '已取消删除操作',
      type: 'info',
      duration: 1500
    })
  })
}

const handleGenerateCase = async (row) => {
  currentGenerateInterface.value = row
  selectedGenerateType.value = ''
  selectedTestEnvId.value = null
  generateCaseDialogVisible.value = true
  // 获取测试环境列表
  try {
    const response = await getTestEnvironments(projectId.value)
    testEnvironments.value = response.data.items || []
  } catch (error) {
    ElNotification({
      title: '加载失败',
      message: '获取测试环境失败',
      type: 'error',
      duration: 1500
    })
  }
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchInterfaceList()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  fetchInterfaceList()
}

// 确认生成用例
const confirmGenerateCase = () => {
  if (!currentGenerateInterface.value || !selectedGenerateType.value) {
    return
  }
  generateCaseDialogVisible.value = false
  // 根据选择的类型跳转到不同的生成页面
  if (selectedGenerateType.value === 'basic') {
    // 跳转到基础用例生成页面
    router.push({
      name: 'ApiCaseGenerate',
      params: {
        projectId: projectId.value,
        interfaceId: currentGenerateInterface.value.id
      },
      query: {
        type: 'basic'
      }
    })
  } else if (selectedGenerateType.value === 'complete') {
    // 完整用例生成 - 跳转到独立页面
    router.push({
      name: 'ApiCompleteCaseGenerate',
      params: {
        projectId: projectId.value,
        interfaceId: currentGenerateInterface.value.id
      }
    })
  }
}

// 表单提交处理
const handleFormSubmit = async (formDataValue) => {
  if (saving.value) return
  saving.value = true
  try {
    // 构建提交数据结构
    const submitData = {
      name: formDataValue.name,
      path: formDataValue.path,
      method: formDataValue.method,
      summary: formDataValue.summary,
      description: formDataValue.description,
      parameters: {
        path: formDataValue.parameters?.path || [],
        query: formDataValue.parameters?.query || [],
        header: formDataValue.parameters?.header || []
      },
      // 请求体采用包装结构：content_type + body（参数数组）
      request_body: formDataValue.request_body || {
        content_type: 'application/json',
        body: []
      },
      responses: formDataValue.responses || []
    }
    if (isEditMode.value) {
      // 编辑接口
      await updateApiInterface(projectId.value, currentInterface.value.id, submitData)
      ElNotification({
        title: '更新成功',
        message: '接口信息更新成功',
        type: 'success',
        duration: 1500
      })
    } else {
      // 创建接口
      await createApiInterface(projectId.value, submitData)
      ElNotification({
        title: '创建成功',
        message: '接口创建成功',
        type: 'success',
        duration: 1500
      })
    }
    // 关闭弹窗并刷新列表
    formModalVisible.value = false
    await fetchInterfaceList()
  } catch (error) {
    ElNotification({
      title: '操作失败',
      message: isEditMode.value ? '接口更新失败' : '接口创建失败',
      type: 'error',
      duration: 1500
    })
  } finally {
    saving.value = false
  }
}

// 表单取消处理
const handleFormCancel = () => {
  formModalVisible.value = false
  interfaceFormRef.value?.resetForm()
}

// 生命周期
onMounted(() => {
  fetchInterfaceList()
  // 检查路由查询参数，如果有action=add，则打开添加接口弹框
  if (route.query.action === 'add' && route.query.data) {
    try {
      const interfaceData = JSON.parse(route.query.data)
      handleCreateInterface(interfaceData)
    } catch (error) {
      ElNotification({
        title: '格式错误',
        message: '接口数据格式错误',
        type: 'error',
        duration: 1500
      })
    }
  }
})

// 监听路由参数变化
watch(() => route.params.projectId, (newProjectId) => {
  if (newProjectId) {
    fetchInterfaceList()
  }
}, {immediate: true})

// 监听路由查询参数变化
watch(() => route.query, (newQuery) => {
  if (newQuery.action === 'add' && newQuery.data) {
    try {
      const interfaceData = JSON.parse(newQuery.data)
      handleCreateInterface(interfaceData)
      // 清除查询参数，避免重复触发
      router.replace({
        path: route.path,
        query: {}
      })
    } catch (error) {
      ElNotification({
        title: '格式错误',
        message: '接口数据格式错误',
        type: 'error',
        duration: 1500
      })
    }
  }
}, {immediate: true})
</script>

<style scoped>
.page-header {
  margin-bottom: 5px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.title-section h1 {
  margin: 0;
  font-size: 22px;
  color: #1f2937;
}

.subtitle {
  color: #606266;
  margin: 0;
  font-size: 14px;
}

/* 筛选工具栏 */
.filter-toolbar {
  margin: 5px 0;
}

.filter-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 主内容区域 */
.main-content {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.filter-left {
  display: flex;
  align-items: center;
}

.filter-right {
  display: flex;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 空状态样式 */
.empty-state {
  padding: 60px 20px;
  text-align: center;
  cursor: pointer;
}

/* 分页区域 */
.pagination-container {
  margin-top: 10px;
}

.content-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* 用例生成选择弹框样式 */
.generate-case-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.option-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
}

.option-card.active {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.option-icon {
  margin-right: 16px;
  color: #409eff;
}

.option-content {
  flex: 1;
}

.option-content h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.option-content p {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.4;
}

.option-radio {
  margin-left: 16px;
}

@media (max-width: 768px) {
  .api-management-page {
    padding: 12px;
  }

  .filter-right {
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>