<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter()

function handleClick() {
  router.push({ name: 'Dashboard' })
}
</script>

<template>
  
  <n-flex justify="center" align="center" style="width: 100%;">
    <n-result status="403" title="403 权限不足" description="总有些门是对你关闭的">
      <template #footer>
        <n-button @click="handleClick">返回首页</n-button>
      </template>
    </n-result>
  </n-flex>
</template>

<style scoped>
</style>