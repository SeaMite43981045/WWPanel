<script setup lang="ts">
import { ref } from 'vue'
import HttpRequest, { type SysemHardwareResponse } from '../common/httpRequest'

const httpRequest = new HttpRequest()

const cpuPer = ref(50)

httpRequest.getCpu().then((response) => {
    const data: SysemHardwareResponse = response.data

    cpuPer.value = data.data.cpu.resources.usage
})


</script>

<template>
    <n-layout>
        <n-flex justify="center" align="center" style="height: 200px; padding: 30px;">
            <n-card>
                <n-flex justify="center" align="center" style="padding: 0; gap: 32px;">
                    <n-progress type="dashboard" gap-position="bottom" :percentage="cpuPer" />
                    <n-flex style="width: 105px;">
                        <n-text style="font-size: medium;">CPU 信息</n-text>
                        <n-text style="font-size: medium;">当前占用：</n-text>
                    </n-flex>
                </n-flex>
            </n-card>
        </n-flex>
    </n-layout>
</template>

<style scoped>
.n-card {
  max-width: 340px;
}
</style>