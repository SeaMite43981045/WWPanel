<script setup lang="ts">
import { ref } from 'vue'
import SystemHardwareCard from '../components/HomeView/SystemHardwareCard.vue'
import SystemInfoCard from '../components/HomeView/SystemInfoCard.vue'
import SystemNetworkCard from '../components/HomeView/SystemNetworkCard.vue'
import { 
  NFlex,
  NLayout,
  NScrollbar
} from 'naive-ui'
import Logging from '../common/logging'

const logging = new Logging()
const greet = ref<string>('')
const hours = new Date().getHours()

logging.info(hours)

if (hours <= 2) {
  greet.value = "这么晚了，赶紧去睡觉吧。"
} else if (hours <= 6) {
  greet.value = "起这么早？再去睡会吧。"
} else if (hours <= 10) {
  greet.value = "早上好，欢迎登录 WWPanel! "
} else if (hours <= 12) {
  greet.value = "中午好，欢迎登录 WWPanel! "
} else if (hours <= 16) {
  greet.value = "下午好，欢迎登录 WWPanel! "
} else if (hours <= 19) {
  greet.value = "傍晚了，还没吃饭就赶紧去吧！"
} else if (hours <= 22) {
  greet.value = "晚上好，欢迎登录 WWPanel! "
} else if (hours <= 24) {
  greet.value = "这么晚了，赶紧去睡觉吧。"
}
</script>

<template>
<n-scrollbar style="max-height: 100vh;">
  <n-layout class="home-container">
      <n-flex vertical justify="left" align="lleft" style="padding: 20px">
        <h1 style="width: auto;margin: 0px; padding: 0px;">{{ greet }}</h1>
        <n-flex justify="center" align="center" style="width: 100%; gap: 24px; margin-bottom: 20px; flex-wrap: wrap">
          <!-- System Hardware Card component -->
          <SystemHardwareCard />
          <!-- System Info Card component -->
          <SystemInfoCard />
          <!-- System Network Card component -->
          <SystemNetworkCard />
        </n-flex>
      </n-flex>
  </n-layout>
</n-scrollbar>
</template>

<style scoped>
.home-container {
  min-height: 100vh;
  padding: 20px 160px;
  transition: 500ms;
}

.n-layout .n-flex {
  transition: 500ms;
}

@media (max-width: 2400px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}

@media (max-width: 1600px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}

@media (max-width: 860px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}

@media (max-width: 480px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}
</style>