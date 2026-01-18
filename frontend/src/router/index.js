import {createRouter, createWebHistory} from 'vue-router'
import Layout from '../components/Layout.vue'
import {useUserStore} from '../stores'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/Login/Index.vue'),
        meta: {requiresAuth: false}
    },
    {
        path: '/project',
        name: 'Project',
        component: () => import('../views/Project/Index.vue'),
        meta: {requiresAuth: true}
    },
    {
        path: '/',
        component: Layout,
        redirect: '/dashboard',
        meta: {requiresAuth: true},
        children: [
            {
                path: 'dashboard/:projectId?',
                name: 'Dashboard',
                component: () => import('../views/Project/Dashboard/Index.vue'),
                meta: {title: '仪表盘', icon: 'DataBoard'}
            },
            // 项目管理
            {
                path: 'project/module',
                name: 'ProjectModule',
                component: () => import('../views/Project/Module/Index.vue'),
                meta: {title: '模块管理', icon: 'Grid'}
            },
            {
                path: 'project-settings/environment',
                name: 'ProjectEnvironment',
                component: () => import('../views/Project/Environment/Index.vue'),
                meta: {title: '测试环境', icon: 'Platform'}
            },
            {
                path: 'project-settings/environment/:environmentId/edit',
                name: 'EnvironmentEdit',
                component: () => import('../views/Project/Environment/Edit.vue'),
                meta: {title: '编辑测试环境', icon: 'Edit'}
            },
            {
                path: 'project/member',
                name: 'ProjectMember',
                component: () => import('../views/Project/Member/Index.vue'),
                meta: {title: '成员管理', icon: 'User'}
            },
            // 功能测试
            {
                path: 'function-test/requirement',
                name: 'FunctionTestRequirement',
                component: () => import('../views/Function/Requirement/Index.vue'),
                meta: {title: '需求管理', icon: 'Document'}
            },
            {
                path: 'function-test/requirement/create',
                name: 'FunctionTestRequirementCreate',
                component: () => import('../views/Function/Requirement/Create.vue'),
                meta: {title: '新建需求', icon: 'Plus'}
            },
            {
                path: 'function-test/requirement/:id',
                name: 'FunctionTestRequirementDetail',
                component: () => import('../views/Function/Requirement/Detail.vue'),
                meta: {title: '需求详情', icon: 'View'}
            },
            {
                path: 'function-test/requirement/:id/edit',
                name: 'FunctionTestRequirementEdit',
                component: () => import('../views/Function/Requirement/Edit.vue'),
                meta: {title: '编辑需求', icon: 'Edit'}
            },
            {
                path: 'function-test/case/:projectId?',
                name: 'FunctionTestCase',
                component: () => import('../views/Function/Case/Index.vue'),
                meta: {title: '功能用例', icon: 'List'}
            },
            {
                path: 'function-test/case/generate/:requirementId',
                name: 'FunctionTestCaseGenerate',
                component: () => import('../views/Function/Case/Generate.vue'),
                meta: {title: '功能用例生成', icon: 'Magic'}
            },
            // 接口测试
            {
                path: 'api-test/import',
                name: 'ApiTestImport',
                component: () => import('../views/ApiTest/Import/Index.vue'),
                meta: {title: '接口导入', icon: 'Upload'}
            },
            {
                path: 'project/:projectId/api-management',
                name: 'ApiTestManagement',
                component: () => import('../views/ApiTest/Management/Index.vue'),
                meta: {title: '接口管理', icon: 'Setting'}
            },
            {
                path: 'project/:projectId/api-dependency/:interfaceId',
                name: 'ApiDependencyManagement',
                component: () => import('../views/ApiTest/Dependency/Index.vue'),
                meta: {title: '接口依赖设置', icon: 'Connection'}
            },
            {
                path: 'project/:projectId/api-case-generate/:interfaceId',
                name: 'ApiCaseGenerate',
                component: () => import('../views/ApiTest/CaseGenerate/Index.vue'),
                meta: {title: '基础测试点生成', icon: 'Magic'}
            },
            {
                path: 'project/:projectId/api-complete-case-generate/:interfaceId',
                name: 'ApiCompleteCaseGenerate',
                component: () => import('../views/ApiTest/CompleteCaseGenerate/Index.vue'),
                meta: {title: '完整用例生成', icon: 'Magic'}
            },
            {
                path: 'project/:projectId/api-executable-generate/:baseCaseId',
                name: 'ApiExecutableCaseGenerate',
                component: () => import('../views/ApiTest/ExecutableCaseGenerate/Index.vue'),
                meta: {title: '可执行用例生成', icon: 'Magic'}
            },
            {
                path: 'api-test/base-case',
                name: 'ApiTestBaseCase',
                component: () => import('../views/ApiTest/BaseCase/Index.vue'),
                meta: {title: '测试点管理', icon: 'Files'}
            },
            {
                path: 'api-test/auto-case',
                name: 'ApiTestAutoCase',
                component: () => import('../views/ApiTest/AutoCase/Index.vue'),
                meta: {title: '自动化用例', icon: 'VideoPlay'}
            },
            {
                path: 'api-test/test-case/:projectId/:testCaseId/edit',
                name: 'ApiTestCaseEdit',
                component: () => import('../views/ApiTest/AutoCase/Edit.vue'),
                meta: {title: '编辑自动化用例', icon: 'Edit'}
            },
            {
                path: 'api-test/suite',
                name: 'ApiTestSuite',
                component: () => import('../views/ApiTest/Suite/Index.vue'),
                meta: {title: '测试套件', icon: 'Collection'}
            },
            {
                path: 'api-test/suite/:projectId/:suiteId/edit',
                name: 'ApiTestSuiteEdit',
                component: () => import('../views/ApiTest/Suite/Edit.vue'),
                meta: {title: '编辑测试套件', icon: 'Edit'}
            },
            {
                path: 'api-test/plan',
                name: 'ApiTestPlan',
                component: () => import('../views/ApiTest/Plan/Index.vue'),
                meta: {title: '测试计划', icon: 'Calendar'}
            },
            {
                path: 'api-test/plan/:projectId/:taskId/edit',
                name: 'ApiTestPlanEdit',
                component: () => import('../views/ApiTest/Plan/Edit.vue'),
                meta: {title: '编辑测试计划', icon: 'Edit'}
            },
            {
                path: 'test-execution/task-run/:projectId/:runId',
                name: 'TaskRunReport',
                component: () => import('../views/Execution/TaskRunReport.vue'),
                meta: {title: '任务执行报告', icon: 'Document'}
            },
            {
                path: 'suite/run/:projectId/:runId/:suiteId?',
                name: 'SuiteRunReport',
                component: () => import('../views/ApiTest/Suite/SuiteRunReport.vue'),
                meta: {title: '套件运行报告', icon: 'Document'}
            },
            // 用户管理
            {
                path: 'user-management/users',
                name: 'UserManagementUsers',
                component: () => import('../views/User/Index.vue'),
                meta: {title: '用户管理', icon: 'Avatar', requiresAdmin: true}
            },

        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/dashboard'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    const userStore = useUserStore()

    // 检查令牌是否过期
    if (userStore.token && userStore.isTokenExpired) {
        userStore.logout()
        if (to.meta.requiresAuth) {
            next('/login')
        } else {
            next()
        }
        return
    }

    // 检查是否需要认证
    if (to.meta.requiresAuth && !userStore.isLoggedIn) {
        next('/login')
    } else if (to.meta.requiresAdmin && !(userStore.user?.is_superuser === true)) {
        // 非管理员访问管理员页面时，重定向到仪表盘
        next('/dashboard')
    } else if (to.path === '/login' && userStore.isLoggedIn) {
        next('/project')
    } else {
        next()
    }
})

export default router