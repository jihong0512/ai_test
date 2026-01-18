<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>AI自动化测试平台</h1>
      </div>
      <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login-form" @keyup.enter="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" size="large" prefix-icon="User" clearable/>
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" size="large"
                    prefix-icon="Lock" show-password clearable/>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" class="login-btn" @click="handleLogin">
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import {reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {ElNotification} from 'element-plus'
import {useUserStore} from '@/stores'
import {login} from '@/api/user'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: '',
  remember: false
})

const loginRules = {
  username: [
    {required: true, message: '请输入用户名', trigger: 'blur'},
    {min: 3, max: 50, message: '用户名长度在 3 到 50 个字符', trigger: 'blur'}
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    {min: 6, max: 128, message: '密码长度在 6 到 128 个字符', trigger: 'blur'}
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
    loading.value = true
    // 调用真实的登录API
    const response = await login({
      username: loginForm.username,
      password: loginForm.password
    })
    // 从响应中提取token和用户信息
    const {access_token, user} = response.data
    // 保存token到localStorage和用户信息到pinia
    userStore.setToken(access_token)
    userStore.setUser(user)
    ElNotification({
      title: '登录成功',
      message: '欢迎回来',
      type: 'success',
      duration: 1500
    })
    await router.push('/project')
  } catch (error) {
    ElNotification({
      title: '登录失败',
      message: error.response?.data?.detail || '请检查用户名和密码',
      type: 'error',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background-image: url('@/assets/images/login_bg.png');
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-card {
  width: 500px;
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
  background-color: rgb(255, 255, 255);
  position: relative;
  z-index: 2;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  margin: 0 0 8px 0;
  font-size: 30px;
}

.login-btn {
  width: 100%;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  transition: all 0.3s ease;
}

</style>