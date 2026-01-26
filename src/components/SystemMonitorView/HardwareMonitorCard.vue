<script setup lang="ts">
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
import Logging from '../../common/logging'
import HttpRequest from '../../common/httpRequest'
import {
    NCard,
    NFlex,
    NStatistic,
    useMessage,
    type MessageApi
} from 'naive-ui'
import { useRouter, type Router } from 'vue-router'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { SystemHardwareResponse } from '../../common/Interface'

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

const intervalId = ref<NodeJS.Timeout | null>(null)
const isFetching = ref<boolean>(false)
const fetchStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle')

const cpuLoadArray = ref<Array<number>>([])
const memLoadArray = ref<Array<number>>([])

const data = ref<SystemHardwareResponse | null>(null)

const fetchHardwareoad = async () => {
    if (isFetching.value) return

    isFetching.value = true
    fetchStatus.value = 'loading'

    try {
        const res = await httpRequest.getHardware()
        data.value = res.data

        if (data.value != null) {
            const cpuLoad = Number((data.value.data.cpu.resources.usage * 100).toFixed(2))
            const memLoad = Number((data.value.data.memory.resources.percent * 100).toFixed(2))

            cpuLoadArray.value.push(cpuLoad)
            memLoadArray.value.push(memLoad)
            
            if (cpuLoadArray.value.length > 40) {
                cpuLoadArray.value.shift()
            }
            if (memLoadArray.value.length > 40) {
                memLoadArray.value.shift()
            }

            fetchStatus.value = 'success'
        }
    } catch (error) {
        logging.error('Failed to fetch hardware data: ' + error)
        message.error('获取硬件信息失败')
        fetchStatus.value = 'error'
        router.push({ path: '/logout' })
    } finally {
        isFetching.value = false
    }

}

const cpuChartOption = computed(() => {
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
            data: ['cpu负载 (%)'],
            textStyle: {
            color: 'rgba(255, 255, 255, 0.7)'
            },
            bottom: 0
        },
        xAxis: {
            type: 'category',
            data: Array.from({ length: cpuLoadArray.value.length }, (_, i) => `T-${i}`),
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
                name: 'cpu负载 (%)',
                type: 'line',
                data: cpuLoadArray.value,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                showSymbol: cpuLoadArray.value.length < 10,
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
            }
        ]
    }
})
const memChartOption = computed(() => {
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
            backgroundColor: 'rgba(20, 20, 30, 0.95)',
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
            data: ['内存负载 (%)'],
            textStyle: {
                color: 'rgba(255, 255, 255, 0.7)'
            },
            bottom: 0
        },
        xAxis: {
            type: 'category',
            data: Array.from({ length: cpuLoadArray.value.length }, (_, i) => `T-${i}`),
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
                name: '内存负载 (%)',
                type: 'line',
                data: memLoadArray.value,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                showSymbol: cpuLoadArray.value.length < 10,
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
            }
        ]
    }
})

const startPolling = () => {
    fetchHardwareoad()

    intervalId.value = setInterval(fetchHardwareoad, 1000)
}

const stopPolling = () => {
    if (intervalId.value) {
        clearInterval(intervalId.value)
        intervalId.value = null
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
    <n-flex :wrap="false">
        <n-card title="CPU 信息" class="monitor-card" style="flex: 2;">
            <n-statistic>
                <template #label>
                    处理器
                </template>
                {{ data?.data.cpu.info.model || '加载中...' }}
            </n-statistic>
        </n-card>
        <n-card title="cpu负载监控" embedded :bordered="false" class="monitor-card" style="flex: 8;">
            <v-chart theme="light" style="height: 400px;" :option="cpuChartOption" autoresize />
        </n-card>
    </n-flex>
    <n-flex :warp="false">
        <n-card title="RAM 信息" class="monitor-card" style="flex: 2;">

        </n-card>
        <n-card title="内存负载监控" embedded :bordered="false" class="monitor-card" style="flex: 8;">
            <v-chart theme="light" style="height: 400px;" :option="memChartOption" autoresize />
        </n-card>
    </n-flex>
</template>

<style scoped>
.monitor-card {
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
</style>