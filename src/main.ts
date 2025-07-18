import { createApp } from 'vue'
import VueCookies from 'vue-cookies'
import axios from 'axios'

import App from './App.vue'
import router from './router'

import 'vfonts/Lato.css'
import 'vfonts/FiraCode.css'
import naive from 'naive-ui'
import Logging, { LoggingLevel } from './common/logging.ts'


const logging: Logging = new Logging()

logging.setListenedLevel(LoggingLevel.debug);
axios.defaults.withCredentials = true

router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = "WWPanel - " + to.meta.title as string;
  }
  next();
});

const app = createApp(App)
app.use(router)
   .use(naive)
   .use(VueCookies)
app.config.globalProperties.$cookies = VueCookies as any
app.mount('#app')
