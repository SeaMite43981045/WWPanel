import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './components/HomeView.vue'
import LoginView from './components/LoginView.vue'
import E404Page from './components/Error/E404Page.vue'
import RegisterView from './components/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
      meta: { public: true }
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
      meta: { public: true }
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login'
    }
  ]
});

router.beforeEach(async (to, from, next) => {
  // 获取系统初始化状态
  let systemInitialized = false;
  try {
    const response = await fetch('/api/system/status');
    systemInitialized = (await response.json()).initialized;
  } catch {
    return next();
  }

  // 未初始化时强制跳转注册页
  if (!systemInitialized && to.name !== 'Register') {
    return next('/register');
  }

  // 已初始化后禁止访问注册页
  if (systemInitialized && to.name === 'Register') {
    return next('/login');
  }

  // 检查认证状态
  const isAuthenticated = !!localStorage.getItem('user');
  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/login');
  }

  next();
});

export default router;