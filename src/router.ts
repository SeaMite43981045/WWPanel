import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './pages/HomeView.vue'
import LoginView from './pages/LoginView.vue'
import E404Page from './pages/Error/E404Page.vue'
import RegisterView from './pages/RegisterView.vue'
import Logging from './common/logging'
import Cookie from 'js-cookie'
import { useMessage } from 'naive-ui'
import type { MessageApiInjection } from 'naive-ui/es/message/src/MessageProvider'

const logging: Logging = new Logging()
const allowedNames: Array<string> = ['Login', 'Register']
const message: MessageApiInjection = useMessage()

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
      component: HomeView
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
    },
    {
      path: '/:pathMatch(.*)*',
      component: E404Page
    }
  ]
});

router.beforeEach((to, from, next) => {
  const uuid = Cookie.get('uuid');
  if (!uuid) {
    if (allowedNames.includes(to.name as string)) {
      next();
    } else {
      next({ name: 'Login' });
    }
  } else {
    next();
  }
  logging.info(to.name);
});

export default router;