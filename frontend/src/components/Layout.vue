<template>
  <div class="layout-container">
    <el-container>
      <!-- 侧边栏 -->
      <el-aside :width="sidebarWidth" class="sidebar">
        <div class="logo">
          <h2 v-if="!appStore.sidebarCollapsed">AI测试平台</h2>
          <h2 v-else>AI</h2>
        </div>
        <el-menu
            :default-active="activeMenu"
            :default-openeds="['project-management', 'function-test', 'api-test', 'user-management']"
            class="sidebar-menu"
            :collapse="appStore.sidebarCollapsed"
            router
            background-color="transparent"
            text-color="#ffffff"
            active-text-color="#8b5cf6"
        >
          <!-- 项目管理 -->
          <el-sub-menu index="project-management">
            <template #title>
              <el-icon>
                <Management/>
              </el-icon>
              <span>项目管理</span>
            </template>
            <!-- 仪表盘 -->
            <el-menu-item index="/dashboard">
              <el-icon>
                <DataBoard/>
              </el-icon>
              <template #title>仪表盘</template>
            </el-menu-item>
            <el-menu-item index="/project/module">
              <el-icon>
                <Grid/>
              </el-icon>
              <template #title>模块管理</template>
            </el-menu-item>
            <el-menu-item index="/project-settings/environment">
              <el-icon>
                <Platform/>
              </el-icon>
              <template #title>测试环境</template>
            </el-menu-item>
            <el-menu-item v-if="canManageMembers" index="/project/member">
              <el-icon>
                <User/>
              </el-icon>
              <template #title>成员管理</template>
            </el-menu-item>
          </el-sub-menu>

          <!-- 功能测试 -->
          <el-sub-menu index="function-test">
            <template #title>
              <el-icon>
                <Operation/>
              </el-icon>
              <span>功能测试</span>
            </template>
            <el-menu-item index="/function-test/requirement">
              <el-icon>
                <Document/>
              </el-icon>
              <template #title>需求管理</template>
            </el-menu-item>
            <el-menu-item index="/function-test/case">
              <el-icon>
                <List/>
              </el-icon>
              <template #title>功能用例</template>
            </el-menu-item>
          </el-sub-menu>

          <!-- 接口测试 -->
          <el-sub-menu index="api-test">
            <template #title>
              <el-icon>
                <Connection/>
              </el-icon>
              <span>接口测试</span>
            </template>
            <el-menu-item index="/api-test/import">
              <el-icon>
                <Upload/>
              </el-icon>
              <template #title>接口导入</template>
            </el-menu-item>
            <el-menu-item :index="`/project/${projectStore.currentProject.id}/api-management`">
              <el-icon>
                <Setting/>
              </el-icon>
              <template #title>接口管理</template>
            </el-menu-item>
            <el-menu-item index="/api-test/base-case">
              <el-icon>
                <Files/>
              </el-icon>
              <template #title>测试点管理</template>
            </el-menu-item>
            <el-menu-item index="/api-test/auto-case">
              <el-icon>
                <VideoPlay/>
              </el-icon>
              <template #title>自动化用例</template>
            </el-menu-item>
            <el-menu-item index="/api-test/suite">
              <el-icon>
                <Collection/>
              </el-icon>
              <template #title>测试套件</template>
            </el-menu-item>
            <el-menu-item index="/api-test/plan">
              <el-icon>
                <Calendar/>
              </el-icon>
              <template #title>测试计划</template>
            </el-menu-item>
          </el-sub-menu>

          <!-- 用户管理 -->
          <el-sub-menu v-if="isAdmin" index="user-management">
            <template #title>
              <el-icon>
                <User/>
              </el-icon>
              <span>工作台</span>
            </template>
            <el-menu-item index="/user-management/users">
              <el-icon>
                <Avatar/>
              </el-icon>
              <template #title>用户管理</template>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-aside>

      <!-- 主内容区域 -->
      <el-container>
        <!-- 顶部导航 -->
        <el-header class="header">
          <div class="header-left">
            <el-button type="text" @click="appStore.toggleSidebar" class="collapse-btn" plain>
              <el-icon>
                <Expand v-if="appStore.sidebarCollapsed"/>
                <Fold v-else/>
              </el-icon>
            </el-button>
            <el-button type="primary" @click="goToProjectList" class="back-to-projects-btn" icon="Back" plain>返回项目
            </el-button>
          </div>
          <div class="header-center">
            <h2 class="current-project-name" style="color: #ffffff">当前项目：{{ currentProjectName }}</h2>
          </div>
          <div class="header-right">
            <el-dropdown @command="handleCommand">
              <span class="user-dropdown">
                <el-avatar :size="32" :src="userStore.user?.avatar || ''">
                  {{ userStore.user?.real_name?.charAt(0) || userStore.user?.username?.charAt(0) || 'U' }}
                </el-avatar>
                <span class="username">{{ userStore.user?.real_name || userStore.user?.username || '用户' }}</span>
                <el-icon><ArrowDown/></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit_profile">个人信息</el-dropdown-item>
                  <el-dropdown-item command="change_password">修改密码</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <!-- 标签栏 -->
        <TabBar/>

        <!-- 主内容 -->
        <el-main class="main-content">
          <router-view>
          </router-view>
        </el-main>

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
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useAppStore, useProjectStore, useTabStore, useUserStore} from '../stores'
import {ElNotification} from 'element-plus'
import {getProjectDetail} from '../api/project'
import {changePassword, updateUserProfile} from '@/api/user'
import TabBar from './TabBar.vue'
import {
  ArrowDown,
  Avatar,
  Calendar,
  Collection,
  Connection,
  DataBoard,
  Document,
  Expand,
  Files,
  Fold,
  Grid,
  List,
  Management,
  Operation,
  Platform,
  Setting,
  Upload,
  User,
  VideoPlay
} from "@element-plus/icons-vue";

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const userStore = useUserStore()
const projectStore = useProjectStore()
const tabStore = useTabStore()

// 仅管理员可见的菜单控制（以后端 is_superuser 字段为准）
const isAdmin = computed(() => {
  const u = userStore.user || {}
  return u.is_superuser === true
})

// 判断是否为项目负责人（当前项目 owner_id 与当前用户 id 一致）
const isProjectOwner = computed(() => {
  const u = userStore.user || {}
  const userId = u.id ?? u.user_id
  const ownerId = projectStore.currentProject?.owner_id
  if (userId == null || ownerId == null) return false
  return Number(userId) === Number(ownerId)
})

// 成员管理菜单显示：管理员或项目负责人
const canManageMembers = computed(() => {
  return isAdmin.value || isProjectOwner.value
})

// 从Pinia获取当前项目名称，如果没有则显示默认名称
const currentProjectName = computed(() => {
  return projectStore.currentProject?.name || 'AI测试平台'
})

const sidebarWidth = computed(() => {
  return appStore.sidebarCollapsed ? '64px' : '240px'
})

const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/dashboard')) return '/dashboard'
  if (path.startsWith('/project/module')) return '/project/module'
  if (path.startsWith('/project-settings/environment')) return '/project-settings/environment'
  if (path.startsWith('/project/member')) return '/project/member'
  if (path.startsWith('/function-test/requirement')) return '/function-test/requirement'
  if (path.startsWith('/function-test/case')) return '/function-test/case'
  if (path.startsWith('/api-test/import')) return '/api-test/import'
  if (path.startsWith('/project/') && path.includes('/api-management')) {
    return `/project/${projectStore.currentProject.id}/api-management`
  }
  if (path.startsWith('/project/') && path.includes('/api-dependency')) {
    return `/project/${projectStore.currentProject.id}/api-management`
  }
  if (path.startsWith('/project/') && path.includes('/api-case-generate')) {
    return `/project/${projectStore.currentProject.id}/api-management`
  }
  if (path.startsWith('/project/') && path.includes('/api-complete-case-generate')) {
    return `/project/${projectStore.currentProject.id}/api-management`
  }
  if (path.startsWith('/project/') && path.includes('/api-executable-generate')) {
    return `/project/${projectStore.currentProject.id}/api-management`
  }
  if (path.startsWith('/api-test/base-case')) return '/api-test/base-case'
  if (path.startsWith('/api-test/auto-case')) return '/api-test/auto-case'
  if (path.startsWith('/api-test/test-case')) return '/api-test/auto-case'
  if (path.startsWith('/api-test/suite')) return '/api-test/suite'
  if (path.startsWith('/api-test/plan')) return '/api-test/plan'
  if (path.startsWith('/test-execution/task-run')) return '/api-test/plan'
  if (path.startsWith('/suite/run')) return '/api-test/suite'
  if (path.startsWith('/user-management/users')) return '/user-management/users'
  return path
})

// 获取当前项目信息
const fetchCurrentProject = async () => {
  try {
    // 多种方式获取项目ID
    let projectId = route.params.projectId

    // 如果路由参数中没有项目ID，尝试从Pinia store获取
    if (!projectId && projectStore.currentProject?.id) {
      projectId = projectStore.currentProject.id
    }

    // 如果还是没有，尝试从localStorage获取
    if (!projectId) {
      try {
        const projectStr = localStorage.getItem('currentProject')
        if (projectStr) {
          const project = JSON.parse(projectStr)
          projectId = project.id
        }
      } catch (error) {
      }
    }

    // 确保项目ID存在且有效
    if (projectId && projectId !== 'undefined' && projectId !== undefined) {
      const response = await getProjectDetail(projectId)
      if (response.data) {
        // 将项目信息存储到Pinia中
        projectStore.setCurrentProject(response.data)
      }
    }
  } catch (error) {
    // 如果是404错误，说明项目不存在，清除本地存储的项目信息
    if (error.response?.status === 404) {
      projectStore.clearCurrentProject()
    }
  }
}

// 返回项目列表
const goToProjectList = () => {
  // 清除Pinia中的项目信息
  projectStore.clearCurrentProject()
  router.push('/project')
}

// 监听路由变化，更新项目信息和标签
watch(() => route.params.projectId, () => {
  fetchCurrentProject()
})

// 监听路由变化，自动添加标签
watch(route, (newRoute) => {
  // 排除登录页面
  if (newRoute.path !== '/login' && newRoute.path !== '/') {
    const pageInfo = tabStore.getPageInfo(newRoute)
    tabStore.addTab({
      title: pageInfo.title,
      path: newRoute.path,
      icon: pageInfo.icon
    })
  }
}, {immediate: true})

onMounted(() => {
  fetchCurrentProject()
  // 从本地存储恢复标签状态
  tabStore.loadFromStorage()
})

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

const handleCommand = (command) => {
  switch (command) {
    case 'edit_profile':
      // 打开个人信息对话框前，同步用户数据
      profileForm.real_name = userStore.user?.real_name || ''
      profileForm.email = userStore.user?.email || ''
      profileForm.phone = userStore.user?.phone || ''
      profileForm.avatar = userStore.user?.avatar || ''
      profileDialogVisible.value = true
      break
    case 'change_password':
      changePwdForm.old_password = ''
      changePwdForm.new_password = ''
      changePwdForm.confirm_password = ''
      changePwdDialogVisible.value = true
      break
    case 'logout':
      userStore.logout()
      router.push('/login')
      ElNotification({
        title: '退出登录',
        message: '退出登录成功',
        type: 'success',
        duration: 1500
      })
      break
  }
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
</script>

<style scoped>
.layout-container {
  height: 100vh;
  background: linear-gradient(180deg, #2d1b69 0%, #1a0f3a 100%);
}

.sidebar {
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(139, 92, 246, 0.2);
  transition: width 0.3s ease;
  overflow-y: auto;
  height: 100vh;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.logo h2 {
  color: #8b5cf6;
  margin: 0;
  font-weight: bold;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sidebar-menu {
  border: none;
}

.header {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(139, 92, 246, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  color: #ffffff;
  font-size: 18px;
}

.collapse-btn:hover {
  color: #8b5cf6;
}

.back-to-projects-btn {
  font-weight: normal;
  background-color: rgba(139, 92, 246, 0.15);
  border-color: rgba(139, 92, 246, 0.3);
  margin-left: 12px;
}

.back-to-projects-btn:hover {
  background-color: rgba(139, 92, 246, 0.25);
  border-color: rgba(139, 92, 246, 0.5);
}

.header-right {
  display: flex;
  align-items: center;
}

.user-dropdown {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #ffffff;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.user-dropdown:hover {
  background: rgba(139, 92, 246, 0.2);
}

.username {
  margin: 0 8px;
  font-size: 14px;
}

.main-content {
  background: #ffffff;
  border-radius: 12px;
  margin: 5px;
  padding: 10px;
  height: calc(100vh - 160px);
  overflow-y: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>