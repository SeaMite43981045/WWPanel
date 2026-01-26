<script setup lang="ts">
import { NLayout } from 'naive-ui'
import EnvironmentList from '../components/DeployView/EnvironmentList.vue'
</script>

<template>
  <n-layout class="home-container">
    <Suspense>
        <EnvironmentList />
    </Suspense>
  </n-layout>
</template>

<style scoped>
.home-container {
    min-height: 100vh;
    padding: 64px 160px;
    transition: 300ms;
}

@media (max-width: 2400px) {
  .home-container {
    padding: 64px 160px;
  }
}

@media (max-width: 1600px) {
  .home-container {
    padding: 32px 80px;
  }
}

@media (max-width: 860px) {
  .home-container {
    padding: 20px 20px;
  }
}

@media (max-width: 480px) {
  .home-container {
    padding: 20px 20px;
  }
}
</style>