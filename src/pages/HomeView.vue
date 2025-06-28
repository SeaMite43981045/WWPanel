<script setup lang="ts">
import { ref } from 'vue';

const cpuPer = ref(50);
</script>

<template>
    <n-space>
        <n-progress type="dashboard" gap-position="bottom" :percentage="cpuPer" />
    </n-space>
</template>

<style scoped>
</style>