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
    NGrid,
    NGridItem,
    NTag,
    NStatistic,
    NProgress,
    NSplit,
    NSpin,
    NText,
    NCollapseItem,
    NSkeleton,
    NCollapse,
    NEllipsis,
    useMessage,
    useThemeVars,
    type MessageApi,
} from 'naive-ui'
import { useRouter, type Router } from 'vue-router'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { SystemCpuResponse, SystemGpuResponse, SystemHardwareResponse, SystemMemoryLayoutResponse, SystemDiskLayoutResponse } from '../../common/Interface'

use([
    CanvasRenderer,
    LineChart,
    GridComponent,
    TitleComponent,
    TooltipComponent,
    LegendComponent
])

const themeVars = useThemeVars()
const router: Router = useRouter()
const message: MessageApi = useMessage()
const logging: Logging = new Logging()
const httpRequest: HttpRequest = new HttpRequest()

const hardwareIntervalId = ref<NodeJS.Timeout | null>(null)
const memoryIntervalId = ref<NodeJS.Timeout | null>(null)
const cpuIntervalId = ref<NodeJS.Timeout | null>(null)
const isFetching = ref<boolean>(false)
const fetchStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle')

const cpuLoadArray = ref<Array<number>>([])
const memLoadArray = ref<Array<number>>([])

const hardwareData = ref<SystemHardwareResponse | null>(null)
const memoryLayoutData = ref<SystemMemoryLayoutResponse | null>(null)
const cpuData = ref<SystemCpuResponse | null>(null)
const gpuData = ref<SystemGpuResponse | null>(null)
const diskLayoutData = ref<SystemDiskLayoutResponse | null>(null)

const fetchHardwareoad = async () => {
    if (isFetching.value) return

    isFetching.value = true
    fetchStatus.value = 'loading'

    try {
        const res = await httpRequest.getHardware()
        hardwareData.value = res.data

        if (hardwareData.value != null) {
            const cpuLoad = Number((hardwareData.value.data.cpu.resources.usage * 100).toFixed(2))
            const memLoad = Number((hardwareData.value.data.memory.resources.percent * 100).toFixed(2))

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
    } catch (error: any) {
        if (error.status === 403) {
            message.error(error.response.data.data.error)
            router.push({ name: 'E403Page' })
            return
        }
        message.error('获取硬件信息失败')
        fetchStatus.value = 'error'
        router.push({ path: '/logout' })
    } finally {
        isFetching.value = false
    }
}

const fetchMemoryLayout = async () => {
    try {
        const res = await httpRequest.getMemoryLayout()
        memoryLayoutData.value = res.data
    } catch (error: any) {
        if (error.status === 403) {
            message.error(error.response.data.data.error)
            router.push({ name: 'E403Page' })
            return
        }
        logging.error("Failed to fetch memory layout data: " + error)
        message.error("获取内存布局失败")
        router.push({ path: '/logout' })
    }
}

const fetchCpu = async () => {
    try {
        const res = await httpRequest.getCpu()
        cpuData.value = res.data
    } catch (error: any) {
        if (error.status === 403) {
            message.error(error.response.data.data.error)
            router.push({ name: 'E403Page' })
            return
        }
        logging.error("Failed to fetch cpu data: " + error)
        message.error("获取CPU信息失败")
        router.push({ path: '/logout' })
    }
}

const fetchGpu = async () => {
    try {
        const res = await httpRequest.getGraphics()
        gpuData.value = res.data
    } catch (error: any) {
        if (error.status === 403) {
            message.error(error.response.data.data.error)
            router.push({ name: 'E403Page' })
            return
        }
        logging.error("Failed to fetch gpu data: " + error)
        message.error("获取GPU信息失败")
        router.push({ path: '/logout' })
    }
}

const fetchDiskLayout = async () => {
    try {
        const res = await httpRequest.getDiskLayout()
        diskLayoutData.value = res.data
    } catch (error: any) {
        if (error.status === 403) {
            message.error(error.response.data.data.error)
            router.push({ name: 'E403Page' })
            return
        }
        logging.error("Failed to fetch disk layout data: " + error)
        message.error("获取磁盘布局失败")
        router.push({ path: '/logout' })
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
            data: ['cpu负载 (%)'],
            textStyle: {
                color: 'rgba(255, 255, 255, 0.7)'
            },
            bottom: 0
        },
        xAxis: {
            type: 'category',
            data: Array.from({ length: cpuLoadArray.value.length }, (_, _i) => ''),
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
            data: Array.from({ length: cpuLoadArray.value.length }, (_, _i) => ''),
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
    fetchMemoryLayout()
    fetchDiskLayout()
    fetchCpu()
    fetchGpu()

    hardwareIntervalId.value = setInterval(fetchHardwareoad, 1000)
    memoryIntervalId.value = setInterval(fetchMemoryLayout, 60000)
    cpuIntervalId.value = setInterval(fetchCpu, 60000)
}

const stopPolling = () => {
    if (hardwareIntervalId.value && memoryIntervalId.value && cpuIntervalId.value) {
        clearInterval(hardwareIntervalId.value)
        clearInterval(memoryIntervalId.value)
        clearInterval(cpuIntervalId.value)
        hardwareIntervalId.value = null
        memoryIntervalId.value = null
        cpuIntervalId.value = null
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
    <!-- CPU Card -->
    <n-flex :wrap="false" style="margin-top: 2px;">
        <n-card title="CPU 信息" class="monitor-card" style="flex: 6;">
            <template #header-extra>
                <n-tag size="small" type="info" :bordered="false">
                    实时监控
                </n-tag>
            </template>
            <n-flex>
                <n-split :direction="'horizontal'" :min="0.45" :max="0.55">
                    <template #1>
                        <n-flex style="padding: 0 8px 0 0; gap: 12px;" vertical>
                            <div style="width: 100%">
                                <n-flex :justify="'space-between'">
                                    <n-text>cpu 占用</n-text>
                                    <n-text type="warning">{{ hardwareData?.data.cpu.resources.usage ? (hardwareData.data.cpu.resources.usage * 100).toFixed(2) : 0 }}%</n-text>
                                </n-flex>
                                <n-progress
                                    type="line" :color="themeVars.warningColor" :show-indicator="false" :height="6" style="margin: 4px 0 8px 0;"
                                    :percentage="hardwareData?.data.cpu.resources.usage ? hardwareData.data.cpu.resources.usage * 100 : 0"
                                />
                            </div>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">基准速度:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.speed || '加载中...' }} GHz</n-ellipsis>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">型号:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.brand || '加载中...' }}</n-ellipsis>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">厂家:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.manufacturer || '加载中...' }}</n-ellipsis>
                            </n-flex>
                        </n-flex>
                    </template>
                    <template #2>
                        <n-flex style="padding: 0 0 0 8px; gap: 12px;" vertical>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">内核:</n-text>
                                <n-text type="info">{{ cpuData?.data.cpu.physicalCores || "加载中..." }}</n-text>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">逻辑处理器:</n-text>
                                <n-text type="info">{{ cpuData?.data.cpu.performanceCores || "加载中..." }}</n-text>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">插槽:</n-text>
                                <n-text type="info">{{ cpuData?.data.cpu.processors || "加载中..." }}</n-text>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">插槽类型:</n-text>
                                <n-text type="info">{{ cpuData?.data.cpu.socket || "加载中..." }}</n-text>
                            </n-flex>
                        </n-flex>
                    </template>
                </n-split>
                <hr style="width: 90%;" />
                    <n-grid :cols="2" :y-gap="12" :x-gap="8" style="width: 100%;">
                        <n-grid-item>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">虚拟化:</n-text>
                                <n-text :type="cpuData?.data.cpu.virtualization ? 'success' : 'warning'">{{ cpuData?.data.cpu.virtualization ? '已启用' : '未启用' }}</n-text>
                            </n-flex>
                        </n-grid-item>
                        <n-grid-item>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">L1 缓存:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.cache.l1d && cpuData?.data.cpu.cache.l1i ? (cpuData?.data.cpu.cache.l1d + cpuData?.data.cpu.cache.l1i) / 1024 / 1024 + ' MB' : '加载中...' }}</n-ellipsis>
                            </n-flex>
                        </n-grid-item>
                        <n-grid-item>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">L2 缓存:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.cache.l2 ? cpuData?.data.cpu.cache.l2 / 1024 / 1024 + ' MB' : '加载中...' }}</n-ellipsis>
                            </n-flex>
                        </n-grid-item>
                        <n-grid-item>
                            <n-flex style="justify-content: space-between; width: 100%;" vertical>
                                <n-text :style="{ opacity: themeVars.opacity3 }">L3 缓存:</n-text>
                                <n-ellipsis>{{ cpuData?.data.cpu.cache.l3 ? cpuData?.data.cpu.cache.l3 / 1024 / 1024 + ' MB' : '加载中...' }}</n-ellipsis>
                            </n-flex>
                        </n-grid-item>
                    </n-grid>
            </n-flex>
            
        </n-card>
        <n-card title="CPU 负载监控" embedded :bordered="false" class="monitor-card" style="flex: 14;">
            <v-chart theme="light" style="min-height: 400px" :option="cpuChartOption" autoresize />
        </n-card>
    </n-flex>

    <!-- RAM Card-->
    <n-flex :warp="false" style="margin-top: 2px;">
        <n-card title="RAM 信息" class="monitor-card" style="flex: 6;">
            <template #header-extra>
                <n-tag size="small" type="info" :bordered="false">
                    实时监控
                </n-tag>
            </template>
            <n-flex>
                <n-split direction="horizontal" :min="0.45" :max="0.55">
                    <template #1>
                        <n-flex style="padding: 0 8px 0 0; gap: 12px;">
                            <div style="width: 100%">
                                <n-flex :justify="'space-between'">
                                    <n-text>内存使用</n-text>
                                    <n-text type="warning">{{ hardwareData?.data.memory.resources.usage && hardwareData.data.memory.resources.total ? (hardwareData.data.memory.resources.usage / Number(hardwareData.data.memory.resources.total) * 100).toFixed(2) + '%' : '加载中...' }}</n-text>
                                </n-flex>
                                <n-progress
                                    type="line" :color="themeVars.warningColor" :show-indicator="false" :height="6" style="margin: 4px 0 8px 0;"
                                    :percentage="hardwareData?.data.memory.resources.usage && hardwareData.data.memory.resources.total ? Number((hardwareData.data.memory.resources.usage / Number(hardwareData.data.memory.resources.total) * 100).toFixed(2)) : 0"
                                />
                            </div>
                            <n-flex style="justify-content: space-between; width: 100%;">
                                <n-text :style="{ opacity: themeVars.opacity3 }">已用:</n-text>
                                <n-text>{{ hardwareData?.data.memory.resources.usage ? (hardwareData.data.memory.resources.usage).toFixed(2) + ' MB' : '加载中...' }}</n-text>
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;">
                                <n-text :style="{ opacity: themeVars.opacity3 }">可用:</n-text>
                                <n-text>{{ hardwareData?.data.memory.resources.free ? Number(hardwareData.data.memory.resources.free).toFixed(2) + ' MB' : '加载中...' }}</n-text>
                                <hr style="width: 90%;" />
                            </n-flex>
                            <n-flex style="justify-content: space-between; width: 100%;">
                                <n-text :style="{ opacity: themeVars.opacity3 }">总计:</n-text>
                                <n-text>{{ hardwareData?.data.memory.resources.total ? Number(hardwareData.data.memory.resources.total).toFixed(2) + ' MB' : '加载中...' }}</n-text>
                            </n-flex>
                        </n-flex>
                    </template>
                    <template #2>
                        <n-flex style="width: 100%; margin: 18px; gap: 16px;" justify="left" vertical>
                            <n-statistic label="内存总量" :value="hardwareData?.data.memory.resources.total ? (Number(hardwareData.data.memory.resources.total) / 1024).toFixed(2) + ' GB' : '加载中...'" />
                            <n-statistic label="类型">
                                <template #default>
                                    <n-ellipsis style="max-width: 100%;">
                                        <n-tag v-if="memoryLayoutData?.data?.memory_layout?.[0]" 
                                            :type="memoryLayoutData.data.memory_layout[0].type === 'DDR5' ? 'success' : 
                                                    memoryLayoutData.data.memory_layout[0].type === 'DDR4' ? 'info' : 'default'" 
                                            size="small" 
                                            :bordered="false">
                                            {{ memoryLayoutData.data.memory_layout[0].type || '未知' }}
                                        </n-tag>
                                    </n-ellipsis>
                                </template>
                            </n-statistic>
                        </n-flex>
                    </template>
                </n-split>
                <n-flex vertical style="width: 100%; margin: 16px;">
                    <n-flex :justify="'space-between'">
                        <n-text style="font-weight: bold;">内存插槽详情</n-text>
                        <n-text :style="{ opacity: themeVars.opacity3 }">共 {{ memoryLayoutData?.data.memory_layout.length || 0 }} 个插槽</n-text>
                    </n-flex>
                    <hr style="width: 100%;"/>
                    <n-collapse :default-expanded-names="'0'" accordion>
                        <n-collapse-item
                            v-for="(slot, index) in memoryLayoutData?.data.memory_layout || []" :key="index"
                            :name="index.toString()" :title="`插槽 ${slot.bank}`">
                            <template #header-extra>
                                <n-flex style="gap: 8px;">
                                    <n-tag
                                        :type="slot.type === 'DDR5' ? 'success' : 
                                                slot.type === 'DDR4' ? 'info' : 'default'" 
                                        size="small" >
                                        {{ slot.type || '未知' }}
                                    </n-tag>
                                    <n-text>{{ (slot.size / 1024 / 1024 / 1024).toFixed(2) }} GB</n-text>
                                </n-flex>
                            </template>
                            <n-grid :cols="2" :y-gap="12" :x-gap="8" style="width: 100%;">
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            制造商
                                        </n-text>
                                        <n-text style="font-size: medium;">{{ slot.manufacturer || '未知' }}</n-text>
                                    </n-flex>
                                </n-grid-item>
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            频率
                                        </n-text>
                                        <n-text style="font-size: medium;">{{ slot.clockSpeed || '0' }} MHz</n-text>
                                    </n-flex>
                                </n-grid-item>
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            规格
                                        </n-text>
                                        <n-text style="font-size: medium;">{{ slot.formFactor || '未知' }}</n-text>
                                    </n-flex>
                                </n-grid-item>
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            电压
                                        </n-text>
                                        <n-text style="font-size: medium;">{{ slot.voltageConfigured || '0' }} V</n-text>
                                    </n-flex>
                                </n-grid-item>
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            ECC
                                        </n-text>
                                        <n-text :style="{ color: slot.ecc ? themeVars.successColor : themeVars.warningColor}">
                                            {{ slot.ecc ? '支持' : '不支持' }}
                                        </n-text>
                                    </n-flex>
                                </n-grid-item>
                                <n-grid-item>
                                    <n-flex vertical>
                                        <n-text :style="{ opacity: themeVars.opacity3 }">
                                            序列号
                                        </n-text>
                                        <n-text style="font-size: small;" code>{{ slot.serialNum || '未知' }}</n-text>
                                    </n-flex>
                                </n-grid-item>
                            </n-grid>
                        </n-collapse-item>
                    </n-collapse>
                </n-flex>
            </n-flex>
        </n-card>
        <n-card title="RAM 负载监控" embedded :bordered="false" class="monitor-card" style="flex: 14;">
            <v-chart theme="light" style="min-height: 400px;" :option="memChartOption" autoresize />
        </n-card>
    </n-flex>

    <n-flex :wrap="false" style="margin-top: 2px;">
        <n-card title="GPU 信息" class="monitor-card" style="flex: 1;">
            <template #header-extra>
                <n-tag size="small" type="success" :bordered="false">
                    {{ gpuData?.data.controllers.length || 0 }} 个 GPU
                </n-tag>
            </template>
            <div v-if="gpuData">
                <n-collapse :default-expanded-names="'0'" accordion>
                    <n-collapse-item v-for="(controller, index) in gpuData?.data.controllers" :title="controller.model || '未知 GPU'" :name="`${index}`" :key="index">
                        <n-grid :cols="2" :y-gap="12" :x-gap="8" style="width: 100%;">
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        制造商
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ controller.vendor || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        型号
                                    </n-text>
                                    <n-ellipsis style="font-size: medium;">
                                        {{ controller.model || '未知' }}
                                    </n-ellipsis>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        总线接口类型
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ controller.bus || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        显存
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ controller.vram ? (controller.vram / 1024).toFixed(2) + ' GB' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        动态显存分配
                                    </n-text>
                                    <n-text :type="controller.vramDynamic ? 'success' : 'warning'">
                                        {{ controller.vramDynamic ? '支持' : '不支持' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        子设备ID
                                    </n-text>
                                    <n-text code>
                                        {{ controller.subDeviceId || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                        </n-grid>
                    </n-collapse-item>
                </n-collapse>
            </div>
            <div v-else>
                <n-skeleton size="medium"/>
            </div>
        </n-card>
        <n-card title="显示器信息" class="monitor-card" style="flex: 1;">
            <template #header-extra>
                <n-tag size="small" type="success" :bordered="false">
                    {{ gpuData?.data.displays.length || 0 }} 个显示器
                </n-tag>
            </template>
            <div v-if="gpuData">
                <n-collapse :default-expanded-names="'0'">
                    <n-collapse-item v-for="(display, index) in gpuData?.data.displays" :title="display.deviceName || '未知显示器'" :name="`${index}`" :key="index">
                        <n-grid :cols="3" :y-gap="12" :x-gap="8" style="width: 100%;">
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        当前分辨率
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.currentResX && display.currentResY ? display.currentResX + ' x ' + display.currentResY : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        原生分辨率
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.resolutionX && display.resolutionY ? display.resolutionX + ' x ' + display.resolutionY : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        物理尺寸
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.sizeX && display.sizeY ? display.sizeX + ' x ' + display.sizeY + ' cm' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        桌面空间坐标
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.positionX && display.positionY ? `(${display.positionX}, ${display.positionY})` : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        刷新率
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.currentRefreshRate ? display.currentRefreshRate + ' Hz' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        色深
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.pixelDepth ? display.pixelDepth + ' 位' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        接口类型
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ display.connection ? display.connection : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        主显示器
                                    </n-text>
                                    <n-text :type="display.main ? 'success' : 'warning'">
                                        {{ display.main ? '是' : '否' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        内置显示器
                                    </n-text>
                                    <n-text :type="display.builtin ? 'success' : 'warning'">
                                        {{ display.builtin ? '是' : '否' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                        </n-grid>
                    </n-collapse-item>
                </n-collapse>
            </div>
            <div v-else>
                <n-skeleton size="medium"/>
            </div>
        </n-card>
        <n-card title="磁盘信息" class="monitor-card" style="flex: 1;">
            <template #header-extra>
                <n-tag size="small" type="success" :bordered="false">
                    {{ diskLayoutData?.data.disk_number || 0 }} 个磁盘
                </n-tag>
            </template>
            <div v-if="diskLayoutData">
                <n-collapse :default-expanded-names="'0'" accordion>
                    <n-collapse-item v-for="(disk, index) in diskLayoutData?.data.disk_layout" :name="`${index}`" :key="index" :title="disk.device || '未知磁盘'">
                        <n-grid :cols="3" :y-gap="12" :x-gap="8" style="width: 100%;">
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        名称 / 型号
                                    </n-text>
                                    <n-ellipsis style="font-size: medium;">
                                        {{ disk.name || '未知' }}
                                    </n-ellipsis>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        制造商
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ disk.vendor || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        类型
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        <n-tag size="small" type="info" :bordered="false">
                                            {{ disk.type || '未知' }}
                                        </n-tag>
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        容量
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ disk.size ? (disk.size / 1024 / 1024 / 1024).toFixed(2) + ' GB' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        接口协议
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ disk.interfaceType || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        固件版本
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ disk.firmwareRevision || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        SMART 状态
                                    </n-text>
                                    <n-text :type="disk.smartStatus.toLowerCase() === 'ok' ? 'success' : 'error'" style="font-size: medium;">
                                        {{ disk.smartStatus.toLowerCase() || '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        温度
                                    </n-text>
                                    <n-text style="font-size: medium;">
                                        {{ disk.temperature ? disk.temperature + ' °C' : '未知' }}
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                            <n-grid-item>
                                <n-flex vertical>
                                    <n-text :style="{ opacity: themeVars.opacity3 }">
                                        序列号
                                    </n-text>
                                    <n-text style="font-size: small;" code>
                                        <n-ellipsis>
                                            {{ disk.serialNum || '未知' }}
                                        </n-ellipsis>
                                    </n-text>
                                </n-flex>
                            </n-grid-item>
                        </n-grid>
                    </n-collapse-item>
                </n-collapse>
            </div>
            <div v-else>
                <n-skeleton size="medium"/>
            </div>
        </n-card>
    </n-flex>
</template>

<style scoped>
.monitor-card {
    border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    background: linear-gradient(145deg, var(--n-color-embedded), var(--n-color));
    border: 1px solid rgba(255, 255, 255, 0.1);
    overflow: hidden;
}

.monitor-card:hover {
    transform: translateY(-2px);
}
</style>