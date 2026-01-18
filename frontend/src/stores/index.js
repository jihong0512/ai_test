import {defineStore} from 'pinia'
import {computed, ref} from 'vue'

// 导出标签Store
export {useTabStore} from './tabStore'

// 令牌过期时间（毫秒）
const TOKEN_EXPIRATION_TIME = 3600 * 1000 // 1小时

export const useUserStore = defineStore('user', () => {
    // 从localStorage恢复用户信息
    const getUserFromStorage = () => {
        try {
            const userStr = localStorage.getItem('user')
            return userStr ? JSON.parse(userStr) : null
        } catch (error) {
            localStorage.removeItem('user')
            return null
        }
    }

    // 从localStorage恢复令牌和过期时间
    const getTokenFromStorage = () => {
        try {
            const tokenValue = localStorage.getItem('token')
            const tokenCreatedAt = localStorage.getItem('tokenCreatedAt')
            return {tokenValue, tokenCreatedAt: tokenCreatedAt ? parseInt(tokenCreatedAt, 10) : null}
        } catch (error) {
            localStorage.removeItem('token')
            localStorage.removeItem('tokenCreatedAt')
            return {tokenValue: '', tokenCreatedAt: null}
        }
    }

    const user = ref(getUserFromStorage())
    const {tokenValue, tokenCreatedAt} = getTokenFromStorage()
    const token = ref(tokenValue)
    const tokenCreationTime = ref(tokenCreatedAt)

    // 检查令牌是否过期
    const isTokenExpired = computed(() => {
        if (!token.value || !tokenCreationTime.value) {
            return true
        }
        return Date.now() - tokenCreationTime.value > TOKEN_EXPIRATION_TIME
    })

    const isLoggedIn = computed(() => {
        return !!token.value && !!user.value && !isTokenExpired.value
    })

    const setUser = (userData) => {
        user.value = userData
        if (userData) {
            localStorage.setItem('user', JSON.stringify(userData))
        } else {
            localStorage.removeItem('user')
        }
    }

    const setToken = (tokenValue) => {
        token.value = tokenValue
        if (tokenValue) {
            const now = Date.now()
            tokenCreationTime.value = now
            localStorage.setItem('token', tokenValue)
            localStorage.setItem('tokenCreatedAt', now.toString())
        } else {
            tokenCreationTime.value = null
            localStorage.removeItem('token')
            localStorage.removeItem('tokenCreatedAt')
        }
    }

    const logout = () => {
        user.value = null
        token.value = ''
        tokenCreationTime.value = null
        localStorage.removeItem('token')
        localStorage.removeItem('tokenCreatedAt')
        localStorage.removeItem('user')
    }

    // 检查并处理令牌过期
    const checkTokenExpiration = () => {
        if (isTokenExpired.value && token.value) {
            logout()
            return true
        }
        return false
    }

    return {
        user,
        token,
        tokenCreationTime,
        isLoggedIn,
        isTokenExpired,
        setUser,
        setToken,
        logout,
        checkTokenExpiration
    }
})

export const useAppStore = defineStore('app', () => {
    const sidebarCollapsed = ref(false)
    const theme = ref('dark')

    const toggleSidebar = () => {
        sidebarCollapsed.value = !sidebarCollapsed.value
    }

    const setSidebarCollapsed = (collapsed) => {
        sidebarCollapsed.value = collapsed
    }

    const setTheme = (newTheme) => {
        theme.value = newTheme
    }

    return {
        sidebarCollapsed,
        theme,
        toggleSidebar,
        setSidebarCollapsed,
        setTheme
    }
})

export const useProjectStore = defineStore('project', () => {
    // 从localStorage恢复项目信息
    const getProjectFromStorage = () => {
        try {
            const projectStr = localStorage.getItem('currentProject')
            return projectStr ? JSON.parse(projectStr) : null
        } catch (error) {
            localStorage.removeItem('currentProject')
            return null
        }
    }

    const currentProject = ref(getProjectFromStorage())

    const setCurrentProject = (project) => {
        currentProject.value = project
        if (project) {
            localStorage.setItem('currentProject', JSON.stringify(project))
        } else {
            localStorage.removeItem('currentProject')
        }
    }

    const clearCurrentProject = () => {
        currentProject.value = null
        localStorage.removeItem('currentProject')
    }

    return {
        currentProject,
        setCurrentProject,
        clearCurrentProject
    }
})