<script setup lang="ts">
import {
    NScrollbar,
    NLayout,
    NFlex
} from 'naive-ui'
import HardwareMonitorCard from '../components/SystemMonitorView/HardwareMonitorCard.vue';
</script>

<template>
    <n-scrollbar style="max-height: 100vh;">
        <n-layout>
            <n-flex justify="center" vertical>
                <!-- System Monitor Card -->
                <hardware-monitor-card />
            </n-flex>
        </n-layout>
    </n-scrollbar>
</template>

<style scoped>
.n-layout {
    padding: 64px 128px;
}
</style>