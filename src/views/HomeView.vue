<script setup lang="ts">
import SystemHardwareCard from '../components/HomeView/SystemHardwareCard.vue'
import SystemInfoCard from '../components/HomeView/SystemInfoCard.vue'
import SystemNetworkCard from '../components/HomeView/SystemNetworkCard.vue'
</script>

<template>
<n-layout class="home-container">
  <n-flex vertical justify="center" align="center" style="padding: 20px">
    <n-flex justify="center" align="center" style="width: 100%; gap: 24px; margin-bottom: 20px; flex-wrap: wrap">
      <!-- System Hardware Card component -->
      <SystemHardwareCard />
      <!-- System Info Card component -->
      <SystemInfoCard />
      <!-- System Network Card component -->
      <SystemNetworkCard />
      <SystemInfoCard />
    </n-flex>
  </n-flex>
</n-layout>
</template>

<style scoped>
.home-container {
  min-height: 100vh;
  padding: 20px 160px;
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