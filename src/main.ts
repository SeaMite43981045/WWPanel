import { createApp } from 'vue'

import 'bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'

import App from './App.vue'
import router from './router'

router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = "WWPanel - " + to.meta.title as string;
  }
  next();
});

createApp(App)
    .use(router)
    .mount('#app')
