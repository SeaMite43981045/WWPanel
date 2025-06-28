import { createApp } from 'vue'

import App from './App.vue'
import router from './router'

import 'vfonts/Lato.css'
import 'vfonts/FiraCode.css'
import naive from 'naive-ui'

router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = "WWPanel - " + to.meta.title as string;
  }
  next();
});

createApp(App)
    .use(router)
    .use(naive)
    .mount('#app')
