import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import E404Page from './views/Error/E404Page.vue'
import RegisterView from './views/RegisterView.vue'

import Logging from './common/logging'
import Cookie from 'js-cookie'
import ExplorerView from './views/ExplorerView.vue'
import NodeView from './views/NodeView.vue'

const logging: Logging = new Logging()
const allowedNames: Array<string> = ['Login', 'Register']

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: HomeView,
      meta: {
        title: "仪表盘",
        requireLogin: true
      }
    },
    {
      path: '/explorer',
      name: 'Explorer',
      component: ExplorerView,
      meta: {
        title: "资源管理器",
        requireLogin: true
      }
    },
    {
      path: '/node',
      name: 'Node',
      component: NodeView,
      meta: {
        title: "节点管理",
        requireLogin: true
      }
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
      meta: {
        title: "登录",
        requireLogin: false
      }
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
      meta: {
        title: "注册",
        requireLogin: false
      }
    },
    {
      path: '/:pathMatch(.*)*',
      component: E404Page,
      meta: {
        title: "页面不存在",
        requireLogin: true
      }
    }
  ]
});

router.beforeEach((to, _from, next) => {
  if (to.path === '/logout') {
    Cookie.remove('uuid');
    logging.debug('User logged out');
    return next({ name: 'Login' });
  }

  const pageTitle = to.meta.title as string || 'Unknown Page';
  document.title = `WWPanel - ${pageTitle}`;

  const uuid = Cookie.get('uuid');
  const requiresAuth = to.meta.requireLogin as boolean ?? true;

  if (!uuid) {
    if (!requiresAuth) {
      return next();
    }
    return next({ name: 'Login' });
  } 
  else {
    if (!requiresAuth && allowedNames.includes(to.name as string)) {
      return next({ name: 'Dashboard' });
    }
    return next();
  }
});

export default router;