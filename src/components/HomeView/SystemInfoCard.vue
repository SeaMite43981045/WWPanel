<script setup lang="ts">

import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useMessage } from 'naive-ui'
import { 
  NText,
  NCard,
  NFlex,
  NIcon,
} from 'naive-ui'
import {
  LaptopOutline as SystemIcon,
  TimeOutline as UptimeIcon,
  CubeOutline as PlatformIcon,
  LogoMicrosoft as WindowsIcon,
  LogoApple as AppleIcon,
  LogoTux as LinuxIcon
} from '@vicons/ionicons5'

import HttpRequest from '../../common/httpRequest'
import Logging from '../../common/logging'
import type { 
  SystemInfoResponse 
} from '../../common/Interface'
import { useRouter } from 'vue-router'


const httpRequest = new HttpRequest()
const logging = new Logging()
const message = useMessage()
const router = useRouter()

const pollingUpdateUptimeIntervalId = ref<NodeJS.Timeout | null>(null)

const systemInfoData = ref<SystemInfoResponse | null>(null)

const uptimeInSeconds = ref(systemInfoData.value?.data.info.uptime)

const platformIcons = {
  win32: WindowsIcon,
  darwin: AppleIcon,
  linux: LinuxIcon
}

const formattedUptime = computed(() => {
  if (!systemInfoData.value?.data?.info?.uptime) return '0天 0小时 0分钟'
  
  const seconds = uptimeInSeconds.value || 0
  const days = Math.floor(seconds / (3600 * 24))
  const hours = Math.floor((seconds % (3600 * 24)) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  return `${days}天 ${hours}小时 ${minutes}分钟`
})

const updateUptime = () => {
  uptimeInSeconds.value = uptimeInSeconds.value ? uptimeInSeconds.value + 60 : 60
}

const fetchSystemInfo = async () => {
  try {
    const response = await httpRequest.getSystemInfo()
    systemInfoData.value = response.data
    uptimeInSeconds.value = systemInfoData.value?.data.info.uptime || 0
  } catch (error: any) {
    if (error.status === 403) {
      message.error(error.response.data.data.errors.general || "权限不足，无法获取系统信息！")
      router.push({ name: 'E403Page' })
      return
    }
    logging.error('Failed to fetch system info: ' + error)
    message.error("获取系统信息失败")
  }
}

const startPolling = () => {
  fetchSystemInfo()

  pollingUpdateUptimeIntervalId.value = setInterval(updateUptime, 60000)

}

const stopPolling = () => {
  if (pollingUpdateUptimeIntervalId.value) {
    clearInterval(pollingUpdateUptimeIntervalId.value)
    pollingUpdateUptimeIntervalId.value = null
  }
}

onMounted(() => {
  startPolling()
})

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
  <n-card title="系统信息" embedded :bordered="false" class="monitor-card">
    <template #header-extra>
      <n-flex align="center" style="gap: 8px">
        <n-icon :component="SystemIcon" size="20" color="#9b59b6" />
        <n-text style="font-size: 0.9rem; color: #9b59b6">
          系统状态
        </n-text>
      </n-flex>
    </template>
    
    <n-flex vertical style="width: 100%; gap: 16px; padding: 8px 0">
      <n-flex align="center" style="gap: 12px">
        <n-icon 
          :component="systemInfoData?.data?.info?.platform && platformIcons[systemInfoData.data.info.platform as keyof typeof platformIcons] 
            ? platformIcons[systemInfoData.data.info.platform as keyof typeof platformIcons] 
            : PlatformIcon" 
          size="24" 
          color="#3498db" 
        />
        <n-flex vertical style="gap: 4px">
          <n-text depth="3" style="font-size: 0.85rem">操作系统</n-text>
          <n-flex align="center" style="gap: 8px">
            <n-text strong>{{ systemInfoData?.data?.info?.os || '-' }}</n-text>
            <n-tag :bordered="false" size="small" type="info">
              {{ systemInfoData?.data?.info?.type || '-' }}
            </n-tag>
          </n-flex>
        </n-flex>
      </n-flex>
      
      <n-flex align="center" style="gap: 12px">
        <n-icon :component="PlatformIcon" size="24" color="#e67e22" />
        <n-flex vertical style="gap: 4px">
          <n-text depth="3" style="font-size: 0.85rem">平台</n-text>
          <n-text strong>{{ systemInfoData?.data?.info?.platform || '-' }}</n-text>
        </n-flex>
      </n-flex>
      
      <n-flex align="center" style="gap: 12px">
        <n-icon :component="SystemIcon" size="24" color="#2ecc71" />
        <n-flex vertical style="gap: 4px">
          <n-text depth="3" style="font-size: 0.85rem">机器类型</n-text>
          <n-text strong>{{ systemInfoData?.data?.info?.machine || '-' }}</n-text>
        </n-flex>
      </n-flex>
      
      <n-flex align="center" style="gap: 12px">
        <n-icon :component="UptimeIcon" size="24" color="#e74c3c" />
        <n-flex vertical style="gap: 4px">
          <n-text depth="3" style="font-size: 0.85rem">运行时间</n-text>
          <n-text strong>{{ formattedUptime }}</n-text>
        </n-flex>
      </n-flex>
    </n-flex>
  </n-card>
</template>

<style scoped>
.monitor-card {
  width: 100%;
  max-width: 600px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  margin-bottom: 10px
}

.monitor-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12)
}

.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #95a5a6
}

.status-indicator.idle {
  background: #95a5a6
}

.status-indicator.loading {
  background: #3498db;
  animation: pulse 1.5s infinite
}

.status-indicator.success {
  background: #2ecc71
}

.status-indicator.error {
  background: #e74c3c
}

@keyframes pulse {
  0% { opacity: 0.5 }
  50% { opacity: 1 }
  100% { opacity: 0.5 }
}

/* 响应式设计 */
@media (max-width: 1991px) {
  .monitor-card {
    max-width: 300px;
    transition: 100ms ease-out;
  }
  
  .status-card {
    padding: 10px 15px;
  }
}

@media (max-width: 1600px) {
  .monitor-card {
    max-width: 300px;
    transition: 100ms ease-out;
  }
  
  .status-card {
    padding: 10px 15px;
  }
}

@media (max-width: 1591px) {
  .monitor-card {
    max-width: 1120px;
    transition: 100ms ease-out;
  }
  
  .status-card {
    padding: 10px 15px;
  }
}
</style>