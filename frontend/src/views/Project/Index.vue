<template>
  <div class="project-selection-page">
    <!-- 顶部导航 -->
    <div class="top-nav">
      <div class="nav-left">
        <img src="@/assets/images/logo.png" alt="Logo" class="logo-image"/>
        <h1 class="logo">AI测试平台</h1>
      </div>
      <div class="nav-right">
        <el-dropdown @command="handleUserAction">
          <div class="user-info">
            <el-avatar :size="32" :src="userStore.user?.avatar">
              {{ userStore.user?.username?.charAt(0).toUpperCase() }}
            </el-avatar>
            <span class="username">{{ userStore.user?.real_name }}</span>
            <el-icon>
              <ArrowDown/>
            </el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人设置</el-dropdown-item>
              <el-dropdown-item command="changePassword">修改密码</el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <div v-if="projects.length > 0" class="content-header">
        <h2>选择项目</h2>
        <p class="subtitle">请选择一个项目进入平台</p>
        <el-button type="primary" @click="showCreateDialog = true" icon="Plus">新建项目</el-button>
      </div>
      <!-- 项目网格 -->
      <div class="project-grid">
        <div v-for="project in projects" :key="project.id" class="project-card">
          <div class="project-icon" @click="selectProject(project)">
            <el-icon size="40">
              <FolderOpened/>
            </el-icon>
          </div>
          <div class="project-info" @click="selectProject(project)">
            <h3 class="project-name">{{ project.name }}</h3>
            <p class="project-desc">{{ project.description }}</p>
            <div class="project-stats">
              <span class="stat-item">
                <el-icon><Connection/></el-icon>
                {{ project.api_case_count }}个 接口测试
              </span>
              <span class="stat-item">
                <el-icon><Operation/></el-icon>
                {{ project.functional_case_count }}个 功能测试
              </span>
            </div>
            <div class="project-meta">
              <span class="created-date">创建于 {{ formatDate(project.created_at) }}</span>
              <span class="owner-info">负责人: {{ project.owner_name }}</span>
            </div>
          </div>
          <div class="project-actions">
            <el-dropdown @command="(command) => handleProjectAction(command, project)" trigger="click" @click.stop>
              <el-button type="text" class="action-btn">
                <el-icon>
                  <MoreFilled/>
                </el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">编辑项目</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>删除项目</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="projects.length === 0" class="empty-state">
          <el-icon size="80" class="empty-icon">
            <FolderOpened/>
          </el-icon>
          <h3>暂无项目</h3>
          <p>创建您的第一个测试项目并开始使用</p>
          <el-button type="primary" @click="showCreateDialog = true" icon="Plus">创建项目</el-button>
        </div>
      </div>
    </div>

    <!-- 创建/编辑项目对话框 -->
    <el-dialog
        v-model="showCreateDialog"
        :title="editingProject ? '编辑项目' : '新建项目'"
        width="500px"
        @close="resetForm"
    >
      <el-form
          ref="projectFormRef"
          :model="projectForm"
          :rules="projectRules"
          label-width="80px"
      >
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="projectForm.name" placeholder="请输入项目名称"/>
        </el-form-item>
        <el-form-item label="项目描述">
          <el-input
              v-model="projectForm.description"
              type="textarea"
              :rows="3"
              placeholder="请输入项目描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading" class="submit-btn">
          {{ editingProject ? '更新' : '创建' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 个人信息弹窗 -->
    <el-dialog v-model="profileDialogVisible" title="个人信息" width="520px" :close-on-click-modal="false">
      <el-form ref="profileFormRef" :model="profileForm" :rules="profileRules" label-width="110px">
        <el-form-item label="用户名">
          <el-input :value="userStore.user?.username" disabled placeholder="用户名"/>
        </el-form-item>
        <el-form-item label="真实姓名" prop="real_name">
          <el-input v-model="profileForm.real_name" placeholder="请输入真实姓名"/>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="profileForm.email" placeholder="请输入邮箱"/>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="profileForm.phone" placeholder="请输入手机号"/>
        </el-form-item>
        <el-form-item label="头像" prop="avatar">
          <el-input v-model="profileForm.avatar" placeholder="头像URL（可选）"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="profileDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="profileLoading" @click="confirmUpdateProfile">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="changePwdDialogVisible" title="修改密码" width="480px" :close-on-click-modal="false">
      <el-form ref="changePwdFormRef" :model="changePwdForm" :rules="changePwdRules" label-width="110px">
        <el-form-item label="旧密码" prop="old_password">
          <el-input v-model="changePwdForm.old_password" type="password" show-password placeholder="请输入旧密码"/>
        </el-form-item>
        <el-form-item label="新密码" prop="new_password">
          <el-input v-model="changePwdForm.new_password" type="password" show-password placeholder="请输入新密码"/>
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirm_password">
          <el-input v-model="changePwdForm.confirm_password" type="password" show-password
                    placeholder="请再次输入新密码"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="changePwdDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="changePwdLoading" @click="confirmChangePassword">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessageBox, ElNotification} from 'element-plus'
import {ArrowDown, Connection, FolderOpened, MoreFilled, Operation} from '@element-plus/icons-vue'
import {useProjectStore, useUserStore} from '@/stores'
import {createProject, deleteProject, getProjectList, updateProject} from '@/api/project'
import {changePassword, updateUserProfile} from '@/api/user'

const router = useRouter()
const userStore = useUserStore()
const projectStore = useProjectStore()

const showCreateDialog = ref(false)
const loading = ref(false)
const editingProject = ref(null)
const projectFormRef = ref()

const projects = ref([])
const pagination = ref({
  page: 1,
  page_size: 10,
  total: 0,
  total_pages: 0
})

const projectForm = reactive({
  name: '',
  description: ''
})

const projectRules = {
  name: [
    {required: true, message: '请输入项目名称', trigger: 'blur'},
    {min: 2, max: 50, message: '项目名称长度在 2 到 50 个字符', trigger: 'blur'}
  ],
  description: [
    {required: false, message: '请输入项目描述', trigger: 'blur'},
    {max: 200, message: '项目描述不能超过 200 个字符', trigger: 'blur'}
  ]
}

// 个人信息对话框与表单
const profileDialogVisible = ref(false)
const profileLoading = ref(false)
const profileFormRef = ref()
const profileForm = reactive({
  real_name: userStore.user?.real_name || '',
  email: userStore.user?.email || '',
  phone: userStore.user?.phone || '',
  avatar: userStore.user?.avatar || ''
})
const profileRules = {
  email: [
    {required: true, message: '请输入邮箱', trigger: 'blur'},
    {type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur'}
  ],
  real_name: [
    {max: 50, message: '真实姓名长度不能超过50个字符', trigger: 'blur'}
  ],
  phone: [
    {max: 20, message: '手机号长度不能超过20个字符', trigger: 'blur'}
  ]
}

// 修改密码对话框与表单
const changePwdDialogVisible = ref(false)
const changePwdLoading = ref(false)
const changePwdFormRef = ref()
const changePwdForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: ''
})
const changePwdRules = {
  old_password: [
    {required: true, message: '请输入旧密码', trigger: 'blur'}
  ],
  new_password: [
    {required: true, message: '请输入新密码', trigger: 'blur'},
    {min: 6, max: 128, message: '密码长度在 6 到 128 个字符', trigger: 'blur'}
  ],
  confirm_password: [
    {required: true, message: '请再次输入新密码', trigger: 'blur'},
    {
      validator: (_rule, value, callback) => {
        if (value !== changePwdForm.new_password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }, trigger: 'blur'
    }
  ]
}

// 获取项目列表
const fetchProjects = async () => {
  try {
    loading.value = true
    const response = await getProjectList({
      page: pagination.value.page,
      page_size: pagination.value.page_size
    })

    if (response.data) {
      projects.value = response.data.projects || []
      pagination.value = {
        page: response.data.page || 1,
        page_size: response.data.page_size || 10,
        total: response.data.total || 0,
        total_pages: response.data.total_pages || 0
      }
    }
  } catch (error) {
    ElNotification({
      title: '获取项目列表失败',
      message: '请稍后重试',
      type: 'error',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}

// 选择项目
const selectProject = (project) => {
  // 将选中的项目信息存储到Pinia
  projectStore.setCurrentProject(project)
  router.push(`/dashboard/${project.id}`)
}

// 确认修改个人信息
const confirmUpdateProfile = async () => {
  if (!profileFormRef.value) return
  try {
    await profileFormRef.value.validate()
    profileLoading.value = true
    await updateUserProfile({
      real_name: profileForm.real_name,
      email: profileForm.email,
      phone: profileForm.phone,
      avatar: profileForm.avatar
    })

    // 更新用户存储
    const updatedUser = {...userStore.user}
    updatedUser.real_name = profileForm.real_name
    updatedUser.email = profileForm.email
    updatedUser.phone = profileForm.phone
    updatedUser.avatar = profileForm.avatar
    userStore.setUser(updatedUser)

    ElNotification({
      title: '个人信息',
      message: '个人信息修改成功',
      type: 'success',
      duration: 1500
    })
    profileDialogVisible.value = false
  } catch (error) {
    const msg = error?.response?.data?.detail || '修改个人信息失败'
    ElNotification({
      title: '个人信息',
      message: msg,
      type: 'error',
      duration: 1500
    })
  } finally {
    profileLoading.value = false
  }
}

// 确认修改密码
const confirmChangePassword = async () => {
  if (!changePwdFormRef.value) return
  try {
    await changePwdFormRef.value.validate()
    if (changePwdForm.old_password === changePwdForm.new_password) {
      ElNotification({
        title: '修改密码',
        message: '新密码不能与旧密码相同',
        type: 'warning',
        duration: 1500
      })
      return
    }
    changePwdLoading.value = true
    await changePassword({
      old_password: changePwdForm.old_password,
      new_password: changePwdForm.new_password
    })
    ElNotification({
      title: '修改密码',
      message: '密码修改成功',
      type: 'success',
      duration: 1500
    })
    changePwdDialogVisible.value = false
  } catch (error) {
    const msg = error?.response?.data?.detail || '修改密码失败'
    ElNotification({
      title: '修改密码',
      message: msg,
      type: 'error',
      duration: 1500
    })
  } finally {
    changePwdLoading.value = false
  }
}

// 用户操作
const handleUserAction = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    })
  } else if (command === 'profile') {
    // 打开个人信息对话框前，同步用户数据
    profileForm.real_name = userStore.user?.real_name || ''
    profileForm.email = userStore.user?.email || ''
    profileForm.phone = userStore.user?.phone || ''
    profileForm.avatar = userStore.user?.avatar || ''
    profileDialogVisible.value = true
  } else if (command === 'changePassword') {
    // 打开修改密码对话框前，重置表单
    changePwdForm.old_password = ''
    changePwdForm.new_password = ''
    changePwdForm.confirm_password = ''
    if (changePwdFormRef.value) {
      changePwdFormRef.value.clearValidate()
    }
    changePwdDialogVisible.value = true
  }
}

// 项目操作
const handleProjectAction = async (command, project) => {
  if (command === 'edit') {
    editingProject.value = project
    projectForm.name = project.name
    projectForm.description = project.description
    showCreateDialog.value = true
  } else if (command === 'delete') {
    ElMessageBox.confirm(`确定要删除项目"${project.name}"吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        await deleteProject(project.id)
        ElNotification({
          title: '删除成功',
          message: '项目删除成功',
          type: 'success',
          duration: 1500
        })
        await fetchProjects() // 重新获取项目列表
      } catch (error) {
        ElNotification({
          title: '删除失败',
          message: '删除项目失败，请稍后重试',
          type: 'error',
          duration: 1500
        })
      }
    })
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!projectFormRef.value) return
  try {
    await projectFormRef.value.validate()
    loading.value = true
    if (editingProject.value) {
      // 更新项目
      await updateProject(editingProject.value.id, {
        name: projectForm.name,
        description: projectForm.description
      })
      ElNotification({
        title: '更新成功',
        message: '项目更新成功',
        type: 'success',
        duration: 1500
      })
    } else {
      // 创建新项目
      await createProject({
        name: projectForm.name,
        description: projectForm.description
      })
      ElNotification({
        title: '创建成功',
        message: '项目创建成功',
        type: 'success',
        duration: 1500
      })
    }
    showCreateDialog.value = false
    resetForm()
    await fetchProjects() // 重新获取项目列表
  } catch (error) {
    ElNotification({
      title: '操作失败',
      message: '操作失败，请稍后重试',
      type: 'error',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  editingProject.value = null
  projectForm.name = ''
  projectForm.description = ''
  if (projectFormRef.value) {
    projectFormRef.value.clearValidate()
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  // 页面加载时获取项目列表
  fetchProjects()
})
</script>

<style scoped>
.project-selection-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #2d1b69 0%, #1a0f3a 100%);
}

.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;
  height: 64px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-image {
  height: 40px;
  width: auto;
}

.logo {
  color: white;
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.1);
}

.username {
  font-size: 14px;
}

.main-content {
  padding: 40px 32px;
  max-width: 1200px;
  margin: 0 auto;
}

.content-header {
  text-align: center;
  margin-bottom: 48px;
}

.content-header h2 {
  color: white;
  font-size: 32px;
  margin: 0 0 8px 0;
  font-weight: 300;
}

.subtitle {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  margin: 0 0 24px 0;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.project-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  position: relative;
}

.project-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

.project-icon {
  text-align: center;
  margin-bottom: 16px;
  color: #107dec;
}

.project-name {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-desc {
  color: #666;
  font-size: 14px;
  margin: 0 0 16px 0;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  white-space: normal;
}

.project-stats {
  display: flex;
  gap: 16px;
  margin: 12px 0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #888;
}

.project-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  font-size: 12px;
  color: #999;
}

.created-date {
  color: #999;
}

.owner-info {
  color: #107dec;
  font-weight: 500;
}

.project-actions {
  position: absolute;
  top: 16px;
  right: 16px;
}

.action-btn {
  color: #999;
  padding: 4px;
}

.action-btn:hover {
  color: #333;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 80px 20px;
  color: white;
}

.empty-icon {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  margin: 0 0 8px 0;
  font-weight: 400;
}

.empty-state p {
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 24px 0;
}
</style>