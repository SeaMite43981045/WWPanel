import { createRouter, createWebHistory } from 'vue-router'
import Logging from './common/logging'
import Cookie from 'js-cookie'
import HttpRequest from './common/httpRequest'

import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import E404Page from './views/Error/E404Page.vue'
import RegisterView from './views/RegisterView.vue'
import ExplorerView from './views/ExplorerView.vue'
import NodeView from './views/NodeView.vue'
import SystemMonitorView from './views/SystemMonitorView.vue'
import DeployView from './views/DeployView.vue'
import EnvManagerView from './views/EnvManagerView.vue'
import AccountManageView from './views/AccountManageView.vue'
import E403Page from './views/Error/E403Page.vue'

const logging: Logging = new Logging()
const httpRequest: HttpRequest = new HttpRequest()
const authNames: Array<string> = ['Login', 'Register']

const PermissionLevel = {
  GUEST: 0,
  NORMAL: 1,
  OPERATOR: 2,
  ADMINISTRATOR: 3
}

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
        requireLogin: true,
        priority: PermissionLevel.NORMAL
      }
    },
    {
      path: '/system-monitor',
      name: 'SystemMonitor',
      component: SystemMonitorView,
      meta: {
        title: "系统监控",
        requireLogin: true,
        priority: PermissionLevel.NORMAL
      }
    },
    {
      path: '/explorer',
      name: 'Explorer',
      component: ExplorerView,
      meta: {
        title: "资源管理器",
        requireLogin: true,
        priority: PermissionLevel.NORMAL
      }
    },
    {
      path: '/node',
      name: 'Node',
      component: NodeView,
      meta: {
        title: "节点管理",
        requireLogin: true,
        priority: PermissionLevel.OPERATOR
      }
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
      meta: {
        title: "登录",
        requireLogin: false,
        priority: PermissionLevel.GUEST
      }
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
      meta: {
        title: "注册",
        requireLogin: false,
        priority: PermissionLevel.GUEST
      }
    },
    {
      path: '/deploy',
      name: 'Deploy',
      component: DeployView,
      meta: {
        title: "部署",
        requireLogin: true,
        priority: PermissionLevel.NORMAL
      }
    },
    {
      name: "EnvManager",
      path: "/deploy/:env",
      component: EnvManagerView,
      meta: {
        title: "部署",
        requireLogin: true,
        priority: PermissionLevel.NORMAL
      }
    },
    {
      name: 'Settings',
      path: '/settings',
      children: [
        {
          name: 'AccountSettings',
          path: 'account',
          component: AccountManageView,
          meta: {
            title: "用户管理",
            requireLogin: true,
            priority: PermissionLevel.ADMINISTRATOR
          }
        }
      ]
    },
    {
      name: 'E403Page',
      path: '/403',
      component: E403Page,
      meta: {
        title: "权限不足",
        requireLogin: false,
        priority: PermissionLevel.GUEST
      }
    },
    {
      name: 'E404Page',
      path: '/:pathMatch(.*)*',
      component: E404Page,
      meta: {
        title: "页面不存在",
        requireLogin: false,
        priority: PermissionLevel.GUEST
      }
    }
  ]
})

function clearAuthInfo() {
  Cookie.remove('auth_token')
}

router.beforeEach((to, _from, next) => {
  if (to.path === '/logout') {
    Cookie.remove('auth_token');
    logging.debug('User logged out');
    return next({ name: 'Login' });
  }

  const pageTitle = to.meta.title as string || 'Unknown Page';
  document.title = `WWPanel - ${pageTitle}`;

  const uuid = Cookie.get('auth_token');
  const requiresAuth = to.meta.requireLogin as boolean ?? true;

  if (!uuid) {
    if (!requiresAuth) {
      return next();
    }
    return next({ name: 'Login' });
  } 
  else {
    if (!requiresAuth && authNames.includes(to.name as string)) {
      return next({ name: 'Dashboard' });
    }
    return next();
  }
});

export default router