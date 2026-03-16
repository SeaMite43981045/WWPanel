<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { SystemHardwareResponse } from '../../common/Interface'
import HttpRequest from '../../common/httpRequest'
import Logging from '../../common/logging'
import { useMessage } from 'naive-ui'
import { useRouter } from 'vue-router'
import { 
  NText,
  NProgress,
  NCard,
  NFlex,
  NIcon,
  NStatistic 
} from 'naive-ui'
import {
  HardwareChipOutline as CpuIcon,
  ServerOutline as MemoryIcon
} from '@vicons/ionicons5'

const httpRequest: HttpRequest = new HttpRequest()
const logging: Logging = new Logging()
const message = useMessage()
const router = useRouter()

// Hardware state
const isFetchingHardware = ref<boolean>(false)
const fetchHardwareStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const pollingHardwareIntervalId = ref<NodeJS.Timeout | null>(null)

const cpuUsagePercent = ref<number>(0)
const memoryUsagePercent = ref<number>(0)
const memoryUsageText = ref<string>('0.00 GB / 0.00 GB')
const cpuLoadLevel = ref('空闲')
const cpuModel = ref('-')
const cpuSpeed = ref(0)
const memoryTotal = ref(0)
const memoryUsed = ref(0)

const fetchHardwareData = async () => {
  if (isFetchingHardware.value) return

  isFetchingHardware.value = true
  fetchHardwareStatus.value = 'loading'

  try {
    const response = await httpRequest.getHardware()
    const data: SystemHardwareResponse = response.data
    
    cpuUsagePercent.value = Number((data.data.cpu.resources.usage * 100).toFixed(2))
    cpuModel.value = data.data.cpu.info.model || '-'
    cpuSpeed.value = data.data.cpu.info.speed
    
    const memoryData = data.data.memory.resources
    memoryUsageText.value = `${(memoryData.usage / 1024).toFixed(2)} GB / ${(Number(memoryData.total) / 1024).toFixed(2)} GB`
    memoryUsagePercent.value = Number((memoryData.percent * 100).toFixed(2))
    memoryTotal.value = parseFloat(memoryData.total)
    memoryUsed.value = parseFloat(memoryData.usage.toFixed(2))
    
    if (cpuUsagePercent.value < 30) {
      cpuLoadLevel.value = '空闲'
    } else if (cpuUsagePercent.value < 60) {
      cpuLoadLevel.value = '中等负载'
    } else if (cpuUsagePercent.value < 85) {
      cpuLoadLevel.value = '高负载'
    } else {
      cpuLoadLevel.value = '严重负载'
    }
    
    fetchHardwareStatus.value = 'success'
  } catch (error: any) {
    if (error.status === 403) {
      message.error(error.response.data.data.errors.general || "权限不足，无法获取硬件信息！")
      router.push({ name: 'E403Page' })
      return
    }
    logging.error('Failed to fetch hardware data: ' + error)
    message.error("获取信息异常，请重新登录！")
    fetchHardwareStatus.value = 'error'
    router.push({ path: '/logout' })
  } finally {
    isFetchingHardware.value = false
  }
}

const startPolling = () => {
  fetchHardwareData()
  
  pollingHardwareIntervalId.value = setInterval(fetchHardwareData, 1000)
}

const stopPolling = () => {
  if (pollingHardwareIntervalId.value) {
    clearInterval(pollingHardwareIntervalId.value)
    pollingHardwareIntervalId.value = null
  }
}

watch(cpuUsagePercent, (val) => {
  if (val > 90) {
    message.warning('CPU 使用率过高！', { duration: 3000 })
  }
})

onMounted(() => {
  startPolling()
})

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
    <n-card title="CPU 信息" embedded :bordered="false" class="monitor-card">
        <template #header-extra>
        <n-flex align="center" style="gap: 8px">
            <n-icon 
            :component="CpuIcon" 
            size="20" 
            :color="cpuUsagePercent > 80 ? '#e74c3c' : cpuUsagePercent > 60 ? '#f39c12' : '#2ecc71'" 
            />
            <n-text :style="{ 
            color: cpuUsagePercent > 80 ? '#e74c3c' : cpuUsagePercent > 60 ? '#f39c12' : '#2ecc71',
            fontSize: '0.9rem'
            }">
            {{ cpuLoadLevel }}
            </n-text>
        </n-flex>
        </template>
        
        <n-flex align="center" justify="center" style="gap: 64px">
        <n-progress 
            type="dashboard" 
            gap-position="bottom" 
            :percentage="cpuUsagePercent"
            :color="cpuUsagePercent > 80 ? '#e74c3c' : cpuUsagePercent > 60 ? '#f39c12' : '#2ecc71'"
            :rail-color="'rgba(52, 152, 219, 0.1)'"
            :indicator-text-color="cpuUsagePercent > 80 ? '#e74c3c' : cpuUsagePercent > 60 ? '#f39c12' : '#2ecc71'"
            :stroke-width="8"
            :size="140"
            style="margin-bottom: 16px"
        />
        <n-flex vertical style="gap: 8px">
            <n-statistic label="当前占用" :value="`${cpuUsagePercent}%`" size="small" />
            <n-statistic label="处理器" :value="cpuModel" size="small" />
            <n-statistic label="频率" :value="`${(cpuSpeed / 1000).toFixed(2)} GHz`" size="small" />
        </n-flex>
        </n-flex>
    </n-card>
    
    <n-card title="内存信息" embedded :bordered="false" class="monitor-card">
        <template #header-extra>
        <n-flex align="center" style="gap: 8px">
            <n-icon 
            :component="MemoryIcon" 
            size="20" 
            :color="memoryUsagePercent > 80 ? '#e74c3c' : memoryUsagePercent > 60 ? '#f39c12' : '#2ecc71'" 
            />
            <n-text :style="{ 
            color: memoryUsagePercent > 80 ? '#e74c3c' : memoryUsagePercent > 60 ? '#f39c12' : '#2ecc71',
            fontSize: '0.9rem'
            }">
            {{ memoryUsagePercent > 80 ? '高使用' : memoryUsagePercent > 60 ? '中等使用' : '低使用' }}
            </n-text>
        </n-flex>
        </template>
        
        <n-flex align="center" justify="center" style="gap: 64px">
        <n-progress 
            type="dashboard" 
            gap-position="bottom" 
            :percentage="memoryUsagePercent"
            :color="memoryUsagePercent > 80 ? '#e74c3c' : memoryUsagePercent > 60 ? '#f39c12' : '#2ecc71'"
            :rail-color="'rgba(52, 152, 219, 0.1)'"
            :indicator-text-color="memoryUsagePercent > 80 ? '#e74c3c' : memoryUsagePercent > 60 ? '#f39c12' : '#2ecc71'"
            :stroke-width="8"
            :size="140"
            style="margin-bottom: 16px"
        />
        <n-flex vertical style="gap: 8px">
            <n-statistic label="使用率" :value="`${memoryUsagePercent}%`" size="small" />
            <n-statistic label="已用/总量" :value="memoryUsageText" size="small" />
            <n-statistic 
            label="空闲内存" 
            :value="`${((memoryTotal - memoryUsed) / 1024).toFixed(2)} GB`" 
            size="small" 
            />
        </n-flex>
        </n-flex>
    </n-card>
</template>


<style scoped>
.monitor-card {
  width: 600px;
  max-width: 100%;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  margin-bottom: 10px
}

.monitor-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12)
}

@keyframes pulse {
  0% { opacity: 0.5 }
  50% { opacity: 1 }
  100% { opacity: 0.5 }
}

/* 响应式设计 */
@media (max-width: 1700px) {
  .monitor-card {
    max-width: 550px;
    transition: 200ms;
  }
}

@media (max-width: 860px) {
  .monitor-card {
    max-width: 420px;
    transition: 200ms;
  }
}

@media (max-width: 480px) {
  .monitor-card {
    width: 340px;
    transition: 200ms;
  }
}
</style>