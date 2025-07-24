<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter()

function handleClick() {
  router.push({ name: 'Dashboard' })
}
</script>

<template>
  
  <n-flex justify="center" align="center" style="width: 100%;">
    <n-result status="404" title="404 资源不存在" description="生活总归带点荒谬">
      <template #footer>
        <n-button @click="handleClick">返回首页</n-button>
      </template>
    </n-result>
  </n-flex>
</template>

<style scoped>
</style>