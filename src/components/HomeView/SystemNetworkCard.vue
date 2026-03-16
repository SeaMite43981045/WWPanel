<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { NetworkStatsResponse } from '../../common/Interface'
import { useRouter, type Router } from 'vue-router'
import Logging from '../../common/logging'
import { useMessage, type MessageApi } from 'naive-ui'
import {
    NFlex,
    NIcon,
    NText,
    NCard
} from 'naive-ui'
import HttpRequest from '../../common/httpRequest'
import { BarChartOutline } from '@vicons/ionicons5'
import { use, graphic } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  TitleComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components'
import VChart from 'vue-echarts'

use([
  CanvasRenderer,
  LineChart,
  GridComponent,
  TitleComponent,
  TooltipComponent,
  LegendComponent
])
const router: Router = useRouter()
const message: MessageApi = useMessage()
const logging: Logging = new Logging()
const httpRequest: HttpRequest = new HttpRequest()

const pollingNetworkIntervalId = ref<NodeJS.Timeout | null>(null)

const txBytesArray = ref<Array<number>>([])
const rxBytesArray = ref<Array<number>>([])

const isFetchingNetwork = ref<boolean>(false)
const fetchNetworkStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle')

const fetchNetworkStats = async () => {
  if (isFetchingNetwork.value) return

  isFetchingNetwork.value = true
  fetchNetworkStatus.value = 'loading'

  try {
    const response = await httpRequest.getNetworkStats()
    const data: NetworkStatsResponse = response.data
    
    logging.debug(JSON.stringify(data))

    const rx = Number((data.data.data[0].rx_bytes / 1000000).toFixed(2))
    const tx = Number((data.data.data[0].tx_bytes / 1000000).toFixed(2))

    rxBytesArray.value.push(rx)
    txBytesArray.value.push(tx)

    logging.info(String(rxBytesArray.value))
    logging.info(String(txBytesArray.value))

    if (rxBytesArray.value.length == 50) {
      rxBytesArray.value.shift()
    }
    if (txBytesArray.value.length == 50) {
      txBytesArray.value.shift()
    }

    fetchNetworkStatus.value = 'success'
  } catch (error: any) {
    if (error.status === 403) {
      message.error(error.response.data.data.error || "权限不足，无法获取网络信息！")
      router.push({ name: 'E403Page' })
      return
    }
    logging.error('Failed to fetch network data: ' + error)
    message.error("获取信息异常，请重新登录！")
    fetchNetworkStatus.value = 'error'
    router.push({ path: '/logout' })
  } finally {
    isFetchingNetwork.value = false
  }
}

const chartOption = computed(() => {
        return {
          backgroundColor: 'transparent',
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            top: '10%',
            containLabel: true
          },
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(20, 20, 30, 0.95)', // 深色背景
            borderColor: 'rgba(100, 100, 150, 0.5)',
            textStyle: {
              color: '#fff',
              fontSize: 14
            },
            axisPointer: {
              type: 'line',
              lineStyle: {
                color: 'rgba(200, 200, 200, 0.3)'
              }
            }
          },
          legend: {
            data: ['发送数据 (MB)', '接收数据 (MB)'],
            textStyle: {
              color: 'rgba(255, 255, 255, 0.7)'
            },
            bottom: 0
          },
          xAxis: {
            type: 'category',
            data: Array.from({ length: txBytesArray.value.length }, (_, _i) => ''),
            axisLine: {
              lineStyle: {
                color: 'rgba(255, 255, 255, 0.3)'
              }
            },
            axisLabel: {
              color: 'rgba(255, 255, 255, 0.7)'
            }
          },
          yAxis: {
            type: 'value',
            min: 0,
            axisLine: {
              lineStyle: {
                color: 'rgba(255, 255, 255, 0.3)'
              }
            },
            splitLine: {
              lineStyle: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            axisLabel: {
              color: 'rgba(255, 255, 255, 0.7)'
            }
          },
          series: [
            {
              name: '发送数据 (MB)',
              type: 'line',
              data: txBytesArray.value,
              smooth: true,
              symbol: 'circle',
              symbolSize: 6,
              showSymbol: txBytesArray.value.length < 10,
              lineStyle: {
                width: 3,
                color: new graphic.LinearGradient(0, 0, 1, 0, [{
                  offset: 0,
                  color: '#3a7bd5'
                }, {
                  offset: 1,
                  color: '#00d2ff'
                }])
              },
              itemStyle: {
                color: '#3a7bd5'
              },
              areaStyle: {
                color: new graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: 'rgba(58, 123, 213, 0.3)'
                }, {
                  offset: 1,
                  color: 'rgba(0, 210, 255, 0.1)'
                }])
              },
              animation: true,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
              animationDelay: (idx: number) => idx * 10
            },
            {
              name: '接收数据 (MB)',
              type: 'line',
              data: rxBytesArray.value,
              smooth: true,
              symbol: 'circle',
              symbolSize: 6,
              showSymbol: rxBytesArray.value.length < 10,
              lineStyle: {
                width: 3,
                color: new graphic.LinearGradient(0, 0, 1, 0, [{
                  offset: 0,
                  color: '#d43a5d'
                }, {
                  offset: 1,
                  color: '#ff6b6b'
                }])
              },
              itemStyle: {
                color: '#d43a5d'
              },
              areaStyle: {
                color: new graphic.LinearGradient(0, 0, 0, 1, [{
                  offset: 0,
                  color: 'rgba(212, 58, 93, 0.3)'
                }, {
                  offset: 1,
                  color: 'rgba(255, 107, 107, 0.1)'
                }])
              },
              animation: true,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
              animationDelay: (idx: number) => idx * 10 + 5
            }
          ]
        }
      })

const startPolling = () => {
  fetchNetworkStats()

  pollingNetworkIntervalId.value = setInterval(fetchNetworkStats, 1000)

}

const stopPolling = () => {
  if (pollingNetworkIntervalId.value) {
    clearInterval(pollingNetworkIntervalId.value)
    pollingNetworkIntervalId.value = null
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
    <n-card title="流量监控" embedded :bordered="false" class="monitor-card">
        <template #header-extra>
            <n-flex align="center" style="gap: 8px">
                <n-icon :component="BarChartOutline" size="20" color="#37A2DA" />
                <n-text style="font-size: 0.9rem; color: #37A2DA">
                    上下行
                </n-text>
            </n-flex>
        </template>
        <v-chart theme="light" style="height: 400px;" :option="chartOption" autoresize />
    </n-card>
</template>

<style scoped>

.monitor-card {
  width: 1840px;
  max-width: 100%;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  margin-bottom: 10px;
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
@media (max-width: 1991px) {
  .monitor-card {
    width: 100%;
    max-width: 1540px;
    transition: 300ms ease-out;
  }
}

@media (max-width: 1700px) {
  .monitor-card {
    width: 100%;
    max-width: 1440px;
    transition: 300ms ease-out;
  }
}

@media (max-width: 1591px) {
  .monitor-card {
    width: 100%;
    max-width: 1120px;
    transition: 300ms ease-out;
  }
}

@media (max-width: 860px) {
  .monitor-card {
    width: 100%;
    max-width: 420px;
    transition: 300ms ease-out;
  }
}

@media (max-width: 480px) {
  .monitor-card {
    width: 340px;
    transition: 300ms ease-out;
  }
}
</style>