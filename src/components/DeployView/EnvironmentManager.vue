<script setup lang="ts">
import {
    NCard,
    NAvatar,
    NThing,
    NIcon,
    NSpace,
    NButton,
    NSteps,
    NStep,
    NProgress,
    NModal,
    NSelect,
    NFlex,
    NText,
    NTooltip,
    NGrid,
    NGi,
    NStatistic,
    NSkeleton,
    NSpin,
    NTabs,
    NTabPane,
    NInput,
    NRadio,
    NRadioGroup,
    NTag,
    NSwitch,
    NScrollbar,
    NDivider,
    NAlert,
    useThemeVars,
    useMessage,
    type ProgressStatus
} from 'naive-ui'
import {
    Code,
    Download,
    Trash,
    Blocks,
    Info,
    CheckCircle,
    Settings,
    FolderOpen,
    Type,
    List,
    CheckSquare,
    AlertCircle,
    HardDrive,
    Package,
    FileText,
    Globe,
    Shield,
    Bell,
    RefreshCw,
    XCircle,
    PlayCircle,
    FileSearch
} from 'lucide-vue-next'
import HttpRequest from '../../common/httpRequest'
import { ref, watch, type Ref, computed } from 'vue'
import { CornerDownLeft } from 'lucide-vue-next'
import type { DownloadTask, InstallOption, InstallTask } from '../../common/Interface'
import { useRouter } from 'vue-router'

const props = defineProps<{
    env: string
}>()

const router = useRouter()
const httpRequest = new HttpRequest()
const theme = useThemeVars()
const message = useMessage()

try {
    await httpRequest.getEnvVersion('java')
} catch (error) {
    router.push({ path: "/logout" })
}

interface EnvOptionValue {
    value: string,
    enable: boolean
}

const env = props.env
const envInfo = {
    title: "环境部署：" + env,
    stats: (await httpRequest.getEnvVersion(env)).data["data"]
}

const deployStatus = ref<'prepare' | 'download' | 'install' | 'complete'>('complete')

const deployStepsCurrent = ref<number>(1)
const deployStepsStatus = ref<"error" | "process" | "finish" | "wait" | undefined>("process")

const prepareModalVisible = ref(false)
const prepareSelectorOptions = []
const prepareSelectorValue = ref('选择一个版本')
const prepareSelectorButtonDisabled = ref(true)

const downloadButtonVisible = ref<boolean>(true)
const downloadSpinVisible = ref<boolean>(false)
const downloadTaskId = ref<string>("")
const downloadProgress = ref<number>(0)
const downloadProgressVisible = ref<boolean>(false)
const downloadProgressStatus = ref<ProgressStatus>('default')
const downloadProgressProcessing = ref<boolean>(true)
const downloadProgressIntervalId = ref<NodeJS.Timeout | null>(null)
const downloadProgressDetail = ref<boolean>(false)
const downloadProgressPending = ref<boolean>(true)

const installButtonVisible = ref<boolean>(false)
const installIntervalId = ref<NodeJS.Timeout | null>(null)
const installTaskId = ref<string>("")
const installSpinVisible = ref<boolean>(false)
const installOptionsData = ref<InstallOption>()
const installEasyOptionsValues = ref<Record<string, EnvOptionValue>>({})
const installCustomOptionsValues = ref<Record<string, EnvOptionValue>>({})

const installModalVisible = ref<boolean>(false)
const installConfirmLoading = ref<boolean>(false)
    
const currentDownload: Ref<DownloadTask | null> = ref<DownloadTask | null>(null)
const currentInstall: Ref<InstallTask | null> = ref<InstallTask | null>(null)

const activeTab = ref('简单安装')

const switchFinishStep = () => {
    deployStatus.value = "complete"
    deployStepsStatus.value = "process"
    deployStepsCurrent.value = 4
    downloadProgressVisible.value = false
}

const switchDownloadStep = () => {
    deployStatus.value = "download"
    deployStepsCurrent.value = 2
    deployStepsStatus.value = "process"
    downloadProgressVisible.value = true
    downloadSpinVisible.value = true
}

const switchInstallStep = () => {
    deployStatus.value = "install"
    deployStepsStatus.value = "process"
    deployStepsCurrent.value = 3
    downloadProgressVisible.value = false
}

const switchDownloadPending = () => {
    downloadProgressPending.value = true
}

const switchDownloadDownloading = () => {
    downloadProgressPending.value = false
}

const switchDownloadFail = () => {
    deployStepsStatus.value = "error"
    downloadProgressPending.value = false
    downloadProgress.value = 100
    downloadProgressStatus.value = "error"
    downloadProgressProcessing.value = false
}

const switchDownloadComplete = async () => {
    deployStepsStatus.value = "process"
    deployStepsCurrent.value = 3
    downloadProgressPending.value = false
    downloadProgress.value = 100
    downloadProgressProcessing.value = false
    downloadButtonVisible.value = false
    installButtonVisible.value = true
    downloadProgressStatus.value = 'success'
    
    const data = (await httpRequest.getEnvOptions(env)).data
    const options: InstallOption = data["data"]["options"]
    installOptionsData.value = options

    for (let option of options.default) {
        let initialValue = option.default || ""
        
        if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !initialValue) {
            initialValue = option.choices[0].value
        }
        
        installEasyOptionsValues.value[option.name] = {
            value: initialValue,
            enable: true
        }
        installCustomOptionsValues.value[option.name] = {
            value: initialValue,
            enable: true
        }
    }
    
    for (let option of options.custom) {
        let initialValue = option.default || ""
        
        if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !initialValue) {
            initialValue = option.choices[0].value
        }
        
        installCustomOptionsValues.value[option.name] = {
            value: initialValue,
            enable: false
        }
    }
}

const switchInstallComplete = async () => {
    deployStepsStatus.value = "finish"
    deployStepsCurrent.value = 4
    installButtonVisible.value = false
    installSpinVisible.value = false
}

const switchInstallFail = () => {
    deployStepsStatus.value = "error"
    installSpinVisible.value = false
}

const startFreshDownloadProgress = () => {
    downloadProgressIntervalId.value = setInterval(async () => {
        const res = (await httpRequest.deploy_downloadQuery(downloadTaskId.value)).data
        const download: DownloadTask = res["data"]

        currentDownload.value = download
        downloadProgress.value = download.progress
        downloadSpinVisible.value = true

        if (download.status !== "pending") {
            downloadProgressPending.value = false
        }

        if (download.progress == 100) {
            if (download.error !== null) {
                switchDownloadFail()
                message.error(download.error)
            } else {
                await switchDownloadComplete()
                message.success("下载完成，正在准备安装！")
            }

            if (downloadProgressIntervalId.value !== null) {
                clearInterval(downloadProgressIntervalId.value)
            }
        }
    }, 1000)
}

const startFreshInstallProgress = () => {
    installIntervalId.value = setInterval(async () => {
        const res = (await httpRequest.deploy_installQuery(installTaskId.value)).data
        const installs: InstallTask = res["data"]

        currentInstall.value = installs
        installSpinVisible.value = true

        if (installs.status === "completed" || installs.status === "failed") {
            if (installs.error !== null) {
                switchInstallFail()
                message.error(installs.error)
            } else {
                await switchInstallComplete()
                message.success("安装完成！")
            }

            if (installIntervalId.value !== null) {
                clearInterval(installIntervalId.value)
            }
        }
    }, 1000)
}

const deployStatusChecker = async () => {
    const downloads: DownloadTask[] = (await httpRequest.deploy_downloadQueryAll()).data["data"]["downloads"]

    if (envInfo.stats.installed) {
        switchFinishStep()
    } else {
        for (let download of downloads) {
            if (download.type === env) {
                switchDownloadStep()
                downloadTaskId.value = download.taskId || download.id || ""
                prepareSelectorValue.value = download.version || '选择一个版本'
                switch (download.status) {
                    case "pending":
                        switchDownloadPending()
                        break
                    case "downloading":
                        if (download.progress === 100 && download.error !== null){
                            switchDownloadFail()
                            break
                        }
                        switchDownloadDownloading()
                        startFreshDownloadProgress()
                        break
                    case "failed":
                        switchDownloadFail()
                        break
                    case "completed":
                        currentDownload.value = download
                        await switchDownloadComplete()
                        break
                }
            }
        }
    }
}

deployStatusChecker()

for (let version of (await httpRequest.getEnvList(env)).data["data"]["versions"]) {
    prepareSelectorOptions.push({
        label: version,
        value: version
    })
}

const enabledEasyOptionsCount = computed(() => {
    return Object.values(installEasyOptionsValues.value).filter(v => v.enable).length
})

const enabledCustomOptionsCount = computed(() => {
    return Object.values(installCustomOptionsValues.value).filter(v => v.enable).length
})

const optionTypeStats = computed(() => {
    const stats = { Input: 0, Radio: 0, FileSelector: 0 }
    if (installOptionsData.value?.default) {
        installOptionsData.value.default.forEach(option => {
            if (stats.hasOwnProperty(option.type)) {
                stats[option.type as keyof typeof stats]++
            }
        })
    }
    return stats
})

const prepareDownload = async () => {
    prepareModalVisible.value = true
}

const prepareInstall = async () => {
    installModalVisible.value = true
    activeTab.value = '简单安装'
    
    if (!installOptionsData.value) {
        const data = (await httpRequest.getEnvOptions(env)).data
        const options: InstallOption = data["data"]["options"]
        installOptionsData.value = options
        
        for (let option of options.default) {
            let initialValue = option.default || ""
            if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !initialValue) {
                initialValue = option.choices[0].value
            }
            
            installEasyOptionsValues.value[option.name] = {
                value: initialValue,
                enable: true
            }
            installCustomOptionsValues.value[option.name] = {
                value: initialValue,
                enable: true
            }
        }
        
        for (let option of options.custom) {
            let initialValue = option.default || ""
            if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !initialValue) {
                initialValue = option.choices[0].value
            }
            
            installCustomOptionsValues.value[option.name] = {
                value: initialValue,
                enable: false
            }
        }
    }
}

const showDetailModal = () => {
    downloadProgressDetail.value = true
}

const startDownloadEnvSetup = async () => {
    const res = (await httpRequest.downloadEnv(env, prepareSelectorValue.value)).data
    prepareModalVisible.value = false
    downloadTaskId.value = res["data"]["taskId"]
    message.info("开始下载, 进程ID: " + downloadTaskId.value)
    deployStepsCurrent.value = 2
    downloadProgressVisible.value = true
    startFreshDownloadProgress()
}

const startInstallEnvSetup = async () => {
    installConfirmLoading.value = true
    
    try {
        const enabledOptions = []
        const valuesToUse = activeTab.value === '简单安装' 
            ? installEasyOptionsValues.value 
            : installCustomOptionsValues.value
        
        for (const [key, value] of Object.entries(valuesToUse)) {
            if (value.enable && value.value !== undefined && value.value !== '') {
                const allOptions = [
                    ...(installOptionsData.value?.default || []),
                    ...(installOptionsData.value?.custom || [])
                ]
                const optionConfig = allOptions.find(opt => opt.name === key)
                
                if (optionConfig) {
                    let formattedValue = optionConfig.prompt
                    if (formattedValue.includes('%s')) {
                        formattedValue = formattedValue.replace('%s', value.value)
                    } else if (formattedValue.includes('%d')) {
                        formattedValue = formattedValue.replace('%d', value.value)
                    } else {
                        formattedValue = `${optionConfig.prompt}${value.value}`
                    }
                    enabledOptions.push(formattedValue)
                }
            }
        }

        for (const option of installOptionsData.value?.require || []) {
            enabledOptions.push(option.prompt)
        }
        
        console.log('开始安装，使用选项:', enabledOptions)
        

        const res = (await httpRequest.installEnv(env, prepareSelectorValue.value, enabledOptions)).data
        installModalVisible.value = false
        installTaskId.value = res["data"]["taskId"]
        message.success('开始安装, 进程ID: ' + installTaskId.value)

        switchInstallStep()
        startFreshInstallProgress()
    } catch (error) {
        message.error('安装失败: ' + (error as Error).message)
    } finally {
        installConfirmLoading.value = false
    }
}

const resetInstallOptions = () => {
    if (activeTab.value === '简单安装') {
        for (const key in installEasyOptionsValues.value) {
            const option = [
                ...(installOptionsData.value?.default || []),
                ...(installOptionsData.value?.custom || [])
            ].find(opt => opt.name === key)
            
            if (option) {
                let defaultValue = option.default || ""
                if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !defaultValue) {
                    defaultValue = option.choices[0].value
                }
                
                installEasyOptionsValues.value[key] = {
                    value: defaultValue,
                    enable: true
                }
            }
        }
        message.success('已重置简单安装选项')
    } else {
        for (const key in installCustomOptionsValues.value) {
            const option = [
                ...(installOptionsData.value?.default || []),
                ...(installOptionsData.value?.custom || [])
            ].find(opt => opt.name === key)
            
            if (option) {
                let defaultValue = option.default || ""
                if (option.type === 'Radio' && option.choices && option.choices.length > 0 && !defaultValue) {
                    defaultValue = option.choices[0].value
                }
                
                installCustomOptionsValues.value[key] = {
                    value: defaultValue,
                    enable: false
                }
            }
        }
        message.success('已重置自定义安装选项')
    }
}

const getOptionIcon = (option: any) => {
    if (option.name.includes('目录') || option.name.includes('路径') || option.name.includes('文件夹')) {
        return FolderOpen
    } else if (option.name.includes('组件') || option.name.includes('模块')) {
        return Package
    } else if (option.name.includes('语言') || option.name.includes('区域')) {
        return Globe
    } else if (option.name.includes('日志') || option.name.includes('记录')) {
        return FileText
    } else if (option.name.includes('安全') || option.name.includes('密码')) {
        return Shield
    } else if (option.name.includes('静默') || option.name.includes('安静')) {
        return Bell
    } else if (option.name.includes('重启') || option.name.includes('重新')) {
        return RefreshCw
    } else if (option.name.includes('错误') || option.name.includes('失败')) {
        return XCircle
    } else if (option.name.includes('运行') || option.name.includes('执行')) {
        return PlayCircle
    } else if (option.name.includes('文件') || option.name.includes('文档')) {
        return FileSearch
    }
    
    switch(option.type) {
        case 'Input': return List
        case 'Radio': return Type
        default: return Settings
    }
}

const getOptionColor = (option: any) => {
    if (option.name.includes('目录') || option.name.includes('路径') || option.name.includes('文件夹')) {
        return theme.value.successColor
    } else if (option.name.includes('组件') || option.name.includes('模块')) {
        return theme.value.warningColor
    } else if (option.name.includes('语言') || option.name.includes('区域')) {
        return theme.value.infoColor
    } else if (option.name.includes('安全') || option.name.includes('密码')) {
        return theme.value.errorColor
    }
    
    switch(option.type) {
        case 'Input': return theme.value.successColor
        case 'Radio': return theme.value.infoColor
        default: return theme.value.primaryColor
    }
}

watch(prepareSelectorValue, (newValue: string) => {
    if (newValue !== '选择一个版本') {
        prepareSelectorButtonDisabled.value = false
    }
})
</script>

<template>
    <n-card class="info-card">
        <n-thing>
            <template #avatar>
                <n-avatar>
                    <n-icon :component="Code" />
                </n-avatar>
            </template>
            <template #header>
                {{ envInfo.title }}
            </template>
            <template #header-extra>
                <n-button quaternary type="info">
                    <router-link to="/deploy">
                        <n-flex align="center" style="gap: 8px;">
                            <n-icon :color="theme.infoColor" size="16px" :component="CornerDownLeft"/>
                            <n-text :style="{ color: theme.infoColor }">返回</n-text>
                        </n-flex>
                    </router-link>
                </n-button>
            </template>
            <template #description>
                版本信息：{{ envInfo.stats.version }} &nbsp; | &nbsp; 已安装：
                <n-text :style="{ color: envInfo.stats.installed ? theme.successColor : theme.errorColor }">
                    {{ envInfo.stats.installed ? '√' : 'X' }}
                </n-text>
            </template>
            <n-steps :current="deployStepsCurrent" :status="deployStepsStatus">
                <n-step title="准备" />
                <n-step title="下载">
                    <n-grid :cols="10" x-gap="0" style="width: 100%;">
                        <n-gi span="8">
                            <n-skeleton v-if="downloadProgressVisible && downloadProgressPending" round width="90%"/>
                            <n-progress v-if="downloadProgressVisible && !downloadProgressPending" type="line" :percentage="downloadProgress" :processing="downloadProgressProcessing" :status="downloadProgressStatus"/>
                        </n-gi>
                        <n-gi>
                            <n-tooltip v-if="downloadProgressVisible" trigger="hover">
                                <template #trigger>
                                    <n-button size="tiny" tertiary @click="showDetailModal">>>></n-button>
                                </template>
                                详细信息
                            </n-tooltip>
                        </n-gi>
                    </n-grid>
                </n-step>
                <n-step title="安装" />
                <n-step title="完成" />
            </n-steps>
            <template #action>
                <n-space>
                    <n-button v-if="downloadButtonVisible" type="success" secondary :disabled="envInfo.stats.installed || downloadSpinVisible" @click="prepareDownload">
                        <template #icon>
                            <Download />
                        </template>
                        <n-text v-if="!downloadSpinVisible" :style="{color: theme.primaryColor}">下载</n-text>
                        <n-spin v-if="downloadSpinVisible" size="small" />
                    </n-button>
                    <n-button v-if="installButtonVisible" type="success" secondary :disabled="envInfo.stats.installed || installSpinVisible" @click="prepareInstall">
                        <template #icon>
                            <Blocks />
                        </template>
                        <n-text v-if="!installSpinVisible" :style="{color: theme.primaryColor}">安装</n-text>
                        <n-spin v-if="installSpinVisible" size="small" />
                    </n-button>
                    <n-button type="error" secondary :disabled="!envInfo.stats.installed">
                        <template #icon>
                            <Trash />
                        </template>
                        卸载
                    </n-button>
                </n-space>
            </template>
        </n-thing>
    </n-card>
    
    <n-modal
        v-model:show="prepareModalVisible"
        preset="card" 
        :title="`准备下载 / 安装 - ${env}`"
        style="width: 30vw;" 
        closable>
        <n-grid :cols="10" x-gap="8px" item-responsive>
            <n-gi span="8">
                <n-select v-model:value="prepareSelectorValue" :options="prepareSelectorOptions"/>
            </n-gi>
            <n-gi>
                <n-button type="primary" v-bind:disabled="prepareSelectorButtonDisabled" @click="startDownloadEnvSetup">下载</n-button>
            </n-gi>
        </n-grid>
    </n-modal>
    
    <n-modal
        v-model:show="downloadProgressDetail"
        preset="card" 
        :title="`详细信息 - ${currentDownload?.taskId || currentDownload?.id}`"
        style="width: 30vw;" 
        closable 
        draggable>
        <n-flex vertical>
            <n-statistic label="当前进度">
                {{ currentDownload?.progress }}
            </n-statistic>
            <n-statistic label="已下载 / 总大小">
                {{ `${currentDownload?.downloadedSize} / ${currentDownload?.totalSize}` }}
            </n-statistic>
            <n-statistic label="状态">
                {{ currentDownload?.status }}
            </n-statistic>
            <n-statistic label="错误信息">
                {{ currentDownload?.error || "无" }}
            </n-statistic>
            <n-statistic label="文件路径">
                {{ currentDownload?.filePath || "无" }}
            </n-statistic>
        </n-flex>
    </n-modal>
    
    <n-modal
        v-model:show="installModalVisible"
        preset="card" 
        :title="`安装配置 - ${env}`"
        style="width: 45vw; max-width: 900px;" 
        closable 
        draggable
        :mask-closable="false"
        :bordered="false"
        :segmented="{
            content: 'soft',
            footer: 'soft'
        }"
        @after-enter="activeTab = '简单安装'">
        
        <template #header-extra>
            <n-flex align="center" :size="8">
                <n-tag v-if="activeTab === '简单安装'" type="info" size="small" round>
                    <template #icon>
                        <n-icon :component="CheckCircle" size="12" />
                    </template>
                    {{ enabledEasyOptionsCount }} / {{ installOptionsData?.default?.length || 0 }} 已启用
                </n-tag>
                <n-tag v-else type="warning" size="small" round>
                    <template #icon>
                        <n-icon :component="Settings" size="12" />
                    </template>
                    {{ enabledCustomOptionsCount }} / {{ (installOptionsData?.default?.length || 0) + (installOptionsData?.custom?.length || 0) }} 已启用
                </n-tag>
            </n-flex>
        </template>
        
        <n-tabs 
            v-model:value="activeTab"
            animated 
            type="segment"
            size="medium"
            :bar-width="100"
            style="margin-bottom: 20px;">
            
            <n-tab-pane name="简单安装" tab="简单安装">
                <template #tab>
                    <n-flex align="center" :size="4">
                        <n-icon :component="CheckCircle" size="16" :color="theme.successColor" />
                        <span>简单安装</span>
                    </n-flex>
                </template>
                
                <n-flex vertical :size="20" style="width: 100%;">
                    <n-alert type="info" :bordered="false" :show-icon="true">
                        <template #icon>
                            <n-icon :component="Info" />
                        </template>
                        使用推荐的默认配置，适合大多数用户
                    </n-alert>
                    
                    <n-flex justify="space-between" align="center">
                        <n-text type="primary" strong>基本配置选项</n-text>
                        <n-button 
                            size="small" 
                            tertiary 
                            type="primary"
                            @click="resetInstallOptions">
                            <template #icon>
                                <n-icon :component="RefreshCw" size="14" />
                            </template>
                            重置所有
                        </n-button>
                    </n-flex>
                    
                    <n-scrollbar style="max-height: 55vh; width: 100%;">
                        <n-flex vertical :size="16">
                            <n-card 
                                v-for="option in installOptionsData?.default" 
                                :key="option.name"
                                :bordered="true"
                                size="small"
                                :style="{
                                    backgroundColor: installEasyOptionsValues[option.name]?.enable ? 
                                        'rgba(var(--n-color-primary-rgb), 0.05)' : 
                                        'var(--n-color-disabled)',
                                    borderColor: installEasyOptionsValues[option.name]?.enable ? 
                                        getOptionColor(option) : 
                                        'var(--n-border-color)',
                                    borderLeftWidth: '4px',
                                    borderLeftColor: installEasyOptionsValues[option.name]?.enable ? 
                                        getOptionColor(option) : 
                                        'transparent',
                                    transition: 'all 0.2s ease',
                                    opacity: installEasyOptionsValues[option.name]?.enable ? 1 : 0.8
                                }"
                                content-style="padding: 16px;">
                                
                                <n-flex vertical :size="12">
                                    <n-flex justify="space-between" align="center">
                                        <n-flex align="center" :size="8">
                                            <n-icon 
                                                :component="getOptionIcon(option)" 
                                                size="20" 
                                                :color="installEasyOptionsValues[option.name]?.enable ? getOptionColor(option) : theme.textColorDisabled" />
                                            <n-flex vertical :size="2">
                                                <n-text strong style="font-size: 15px;">
                                                    {{ option.name }}
                                                </n-text>
                                                <n-text depth="3" size="small">
                                                    <n-tag 
                                                        v-if="option.prompt" 
                                                        size="tiny" 
                                                        :type="option.type === 'Input' ? 'success' : option.type === 'Radio' ? 'info' : 'warning'"
                                                        :bordered="false">
                                                        {{ option.prompt }}
                                                    </n-tag>
                                                </n-text>
                                            </n-flex>
                                        </n-flex>
                                        
                                        <n-switch 
                                            v-model:value="installEasyOptionsValues[option.name].enable" 
                                            :round="false"
                                            size="medium"
                                            :style="{
                                                backgroundColor: installEasyOptionsValues[option.name]?.enable ? 
                                                    getOptionColor(option) : 
                                                    'var(--n-color-disabled)'
                                            }">
                                            <template #checked-icon>
                                                <n-icon :component="CheckSquare" size="14" />
                                            </template>
                                            <template #unchecked-icon>
                                                <n-icon :component="XCircle" size="14" />
                                            </template>
                                        </n-switch>
                                    </n-flex>
                                    
                                    <n-text depth="3" style="line-height: 1.5; font-size: 13px; padding-left: 28px;">
                                        {{ option.description }}
                                    </n-text>
                                    
                                    <div v-if="installEasyOptionsValues[option.name]?.enable" style="margin-top: 8px; padding-left: 28px;">
                                        <div v-if="option.type === 'Input'" class="option-input">
                                            <n-input 
                                                v-model:value="installEasyOptionsValues[option.name].value"
                                                :placeholder="option.default || '请输入配置值'"
                                                clearable
                                                round
                                                :status="installEasyOptionsValues[option.name].value ? 'success' : undefined"
                                                :style="{
                                                    borderColor: getOptionColor(option)
                                                }"
                                                @focus="(e: any) => e.target.style.boxShadow = `0 0 0 2px ${getOptionColor(option)}40`"
                                                @blur="(e: any) => e.target.style.boxShadow = 'none'">
                                                <template #prefix>
                                                    <n-icon :component="List" size="16" :color="getOptionColor(option)" />
                                                </template>
                                            </n-input>
                                        </div>
                                        
                                        <div v-else-if="option.type === 'Radio'" class="option-radio">
                                            <n-radio-group 
                                                v-model:value="installEasyOptionsValues[option.name].value"
                                                :name="option.name"
                                                :style="{
                                                    '--n-radio-checked-color': getOptionColor(option)
                                                }">
                                                <n-space :size="12" wrap>
                                                    <n-radio
                                                        v-for="choice in option.choices"
                                                        :key="choice.value"
                                                        :value="choice.value"
                                                        :style="{
                                                            padding: '6px 12px',
                                                            borderRadius: '6px',
                                                            border: `1px solid ${installEasyOptionsValues[option.name].value === choice.value ? getOptionColor(option) : 'var(--n-border-color)'}`,
                                                            backgroundColor: installEasyOptionsValues[option.name].value === choice.value ? 
                                                                `${getOptionColor(option)}20` : 'transparent'
                                                        }">
                                                        {{ choice.label }}
                                                    </n-radio>
                                                </n-space>
                                            </n-radio-group>
                                        </div>
                                    </div>
                                </n-flex>
                            </n-card>
                        </n-flex>
                    </n-scrollbar>
                </n-flex>
            </n-tab-pane>
            
            <n-tab-pane name="自定义安装" tab="自定义安装">
                <template #tab>
                    <n-flex align="center" :size="4">
                        <n-icon :component="Settings" size="16" :color="theme.warningColor" />
                        <span>自定义安装</span>
                    </n-flex>
                </template>
                
                <n-flex vertical :size="20" style="width: 100%;">
                    <n-alert type="warning" :bordered="false" :show-icon="true">
                        <template #icon>
                            <n-icon :component="AlertCircle" />
                        </template>
                        完全自定义所有安装选项，适合高级用户
                    </n-alert>
                    
                    <n-flex justify="space-between" align="center">
                        <n-text type="warning" strong>高级配置选项</n-text>
                        <n-button 
                            size="small" 
                            tertiary 
                            type="warning"
                            @click="resetInstallOptions">
                            <template #icon>
                                <n-icon :component="RefreshCw" size="14" />
                            </template>
                            重置所有
                        </n-button>
                    </n-flex>
                    
                    <n-scrollbar style="max-height: 55vh; width: 100%;">
                        <n-flex vertical :size="16">
                            <n-divider title-placement="left" style="margin: 8px 0;">
                                <n-text type="primary" strong>基本选项</n-text>
                            </n-divider>
                            
                            <n-card 
                                v-for="option in installOptionsData?.default" 
                                :key="'default-' + option.name"
                                :bordered="true"
                                size="small"
                                :style="{
                                    backgroundColor: installCustomOptionsValues[option.name]?.enable ? 
                                        'rgba(var(--n-color-primary-rgb), 0.05)' : 
                                        'var(--n-color-disabled)',
                                    borderColor: installCustomOptionsValues[option.name]?.enable ? 
                                        getOptionColor(option) : 
                                        'var(--n-border-color)',
                                    borderLeftWidth: '4px',
                                    borderLeftColor: installCustomOptionsValues[option.name]?.enable ? 
                                        getOptionColor(option) : 
                                        'transparent',
                                    transition: 'all 0.2s ease',
                                    opacity: installCustomOptionsValues[option.name]?.enable ? 1 : 0.8
                                }"
                                content-style="padding: 16px;">
                                
                                <n-flex vertical :size="12">
                                    <n-flex justify="space-between" align="center">
                                        <n-flex align="center" :size="8">
                                            <n-icon 
                                                :component="getOptionIcon(option)" 
                                                size="20" 
                                                :color="installCustomOptionsValues[option.name]?.enable ? getOptionColor(option) : theme.textColorDisabled" />
                                            <n-flex vertical :size="2">
                                                <n-text strong style="font-size: 15px;">
                                                    {{ option.name }}
                                                </n-text>
                                                <n-text depth="3" size="small">
                                                    <n-tag 
                                                        v-if="option.prompt" 
                                                        size="tiny" 
                                                        :type="option.type === 'Input' ? 'success' : option.type === 'Radio' ? 'info' : 'warning'"
                                                        :bordered="false">
                                                        {{ option.prompt }}
                                                    </n-tag>
                                                </n-text>
                                            </n-flex>
                                        </n-flex>
                                        
                                        <n-switch 
                                            v-model:value="installCustomOptionsValues[option.name].enable" 
                                            :round="false"
                                            size="medium"
                                            :style="{
                                                backgroundColor: installCustomOptionsValues[option.name]?.enable ? 
                                                    getOptionColor(option) : 
                                                    'var(--n-color-disabled)'
                                            }">
                                            <template #checked-icon>
                                                <n-icon :component="CheckSquare" size="14" />
                                            </template>
                                            <template #unchecked-icon>
                                                <n-icon :component="XCircle" size="14" />
                                            </template>
                                        </n-switch>
                                    </n-flex>
                                    
                                    <n-text depth="3" style="line-height: 1.5; font-size: 13px; padding-left: 28px;">
                                        {{ option.description }}
                                    </n-text>
                                    
                                    <div v-if="installCustomOptionsValues[option.name]?.enable" style="margin-top: 8px; padding-left: 28px;">
                                        <div v-if="option.type === 'Input'" class="option-input">
                                            <n-input 
                                                v-model:value="installCustomOptionsValues[option.name].value"
                                                :placeholder="option.default || '请输入配置值'"
                                                clearable
                                                round
                                                :status="installCustomOptionsValues[option.name].value ? 'success' : undefined"
                                                :style="{
                                                    borderColor: getOptionColor(option)
                                                }"
                                                @focus="(e: any) => e.target.style.boxShadow = `0 0 0 2px ${getOptionColor(option)}40`"
                                                @blur="(e: any) => e.target.style.boxShadow = 'none'">
                                                <template #prefix>
                                                    <n-icon :component="List" size="16" :color="getOptionColor(option)" />
                                                </template>
                                            </n-input>
                                        </div>
                                        
                                        <div v-else-if="option.type === 'Radio'" class="option-radio">
                                            <n-radio-group 
                                                v-model:value="installCustomOptionsValues[option.name].value"
                                                :name="option.name"
                                                :style="{
                                                    '--n-radio-checked-color': getOptionColor(option)
                                                }">
                                                <n-space :size="12" wrap>
                                                    <n-radio
                                                        v-for="choice in option.choices"
                                                        :key="choice.value"
                                                        :value="choice.value"
                                                        :style="{
                                                            padding: '6px 12px',
                                                            borderRadius: '6px',
                                                            border: `1px solid ${installCustomOptionsValues[option.name].value === choice.value ? getOptionColor(option) : 'var(--n-border-color)'}`,
                                                            backgroundColor: installCustomOptionsValues[option.name].value === choice.value ? 
                                                                `${getOptionColor(option)}20` : 'transparent'
                                                        }">
                                                        {{ choice.label }}
                                                    </n-radio>
                                                </n-space>
                                            </n-radio-group>
                                        </div>
                                    </div>
                                </n-flex>
                            </n-card>
                            
                            <n-divider title-placement="left" style="margin: 16px 0 8px 0;">
                                <n-text type="warning" strong>高级选项</n-text>
                            </n-divider>
                            
                            <n-card 
                                v-for="option in installOptionsData?.custom" 
                                :key="'custom-' + option.name"
                                :bordered="true"
                                size="small"
                                :style="{
                                    backgroundColor: installCustomOptionsValues[option.name]?.enable ? 
                                        'rgba(var(--n-color-warning-rgb), 0.05)' : 
                                        'var(--n-color-disabled)',
                                    borderColor: installCustomOptionsValues[option.name]?.enable ? 
                                        theme.warningColor : 
                                        'var(--n-border-color)',
                                    borderLeftWidth: '4px',
                                    borderLeftColor: installCustomOptionsValues[option.name]?.enable ? 
                                        theme.warningColor : 
                                        'transparent',
                                    transition: 'all 0.2s ease',
                                    opacity: installCustomOptionsValues[option.name]?.enable ? 1 : 0.8
                                }"
                                content-style="padding: 16px;">
                                
                                <n-flex vertical :size="12">
                                    <n-flex justify="space-between" align="center">
                                        <n-flex align="center" :size="8">
                                            <n-icon 
                                                :component="getOptionIcon(option)" 
                                                size="20" 
                                                :color="installCustomOptionsValues[option.name]?.enable ? theme.warningColor : theme.textColorDisabled" />
                                            <n-flex vertical :size="2">
                                                <n-text strong style="font-size: 15px;">
                                                    {{ option.name }}
                                                </n-text>
                                                <n-text depth="3" size="small">
                                                    <n-tag 
                                                        v-if="option.prompt" 
                                                        size="tiny" 
                                                        type="warning"
                                                        :bordered="false">
                                                        {{ option.prompt }}
                                                    </n-tag>
                                                </n-text>
                                            </n-flex>
                                        </n-flex>
                                        
                                        <n-switch 
                                            v-model:value="installCustomOptionsValues[option.name].enable" 
                                            :round="false"
                                            size="medium"
                                            :style="{
                                                backgroundColor: installCustomOptionsValues[option.name]?.enable ? 
                                                    theme.warningColor : 
                                                    'var(--n-color-disabled)'
                                            }">
                                            <template #checked-icon>
                                                <n-icon :component="CheckSquare" size="14" />
                                            </template>
                                            <template #unchecked-icon>
                                                <n-icon :component="XCircle" size="14" />
                                            </template>
                                        </n-switch>
                                    </n-flex>
                                    
                                    <n-text depth="3" style="line-height: 1.5; font-size: 13px; padding-left: 28px;">
                                        {{ option.description }}
                                    </n-text>
                                    
                                    <div v-if="installCustomOptionsValues[option.name]?.enable" style="margin-top: 8px; padding-left: 28px;">
                                        <div v-if="option.type === 'Input'" class="option-input">
                                            <n-input 
                                                v-model:value="installCustomOptionsValues[option.name].value"
                                                :placeholder="option.default || '请输入配置值'"
                                                clearable
                                                round
                                                :status="installCustomOptionsValues[option.name].value ? 'warning' : undefined"
                                                :style="{
                                                    borderColor: theme.warningColor
                                                }"
                                                @focus="(e: any) => e.target.style.boxShadow = `0 0 0 2px ${theme.warningColor}40`"
                                                @blur="(e: any) => e.target.style.boxShadow = 'none'">
                                                <template #prefix>
                                                    <n-icon :component="List" size="16" :color="theme.warningColor" />
                                                </template>
                                            </n-input>
                                        </div>
                                        
                                        <div v-else-if="option.type === 'Radio'" class="option-radio">
                                            <n-radio-group 
                                                v-model:value="installCustomOptionsValues[option.name].value"
                                                :name="option.name"
                                                :style="{
                                                    '--n-radio-checked-color': theme.warningColor
                                                }">
                                                <n-space :size="12" wrap>
                                                    <n-radio
                                                        v-for="choice in option.choices"
                                                        :key="choice.value"
                                                        :value="choice.value"
                                                        :style="{
                                                            padding: '6px 12px',
                                                            borderRadius: '6px',
                                                            border: `1px solid ${installCustomOptionsValues[option.name].value === choice.value ? theme.warningColor : 'var(--n-border-color)'}`,
                                                            backgroundColor: installCustomOptionsValues[option.name].value === choice.value ? 
                                                                `${theme.warningColor}20` : 'transparent'
                                                        }">
                                                        {{ choice.label }}
                                                    </n-radio>
                                                </n-space>
                                            </n-radio-group>
                                        </div>
                                    </div>
                                </n-flex>
                            </n-card>
                        </n-flex>
                    </n-scrollbar>
                </n-flex>
            </n-tab-pane>
        </n-tabs>
        
        <template #footer>
            <n-flex justify="space-between" align="center" style="width: 100%;">
                <n-flex align="center" :size="8">
                    <n-text depth="3" size="small">
                        <n-flex align="center" :size="4">
                            <n-icon :component="Info" size="14" />
                            <span>配置完成后点击安装</span>
                        </n-flex>
                    </n-text>
                    <n-text v-if="activeTab === '简单安装'" depth="3" size="small">
                        {{ enabledEasyOptionsCount }} 个选项已启用
                    </n-text>
                    <n-text v-else depth="3" size="small">
                        {{ enabledCustomOptionsCount }} 个选项已启用
                    </n-text>
                </n-flex>
                <n-flex :size="12">
                    <n-button @click="installModalVisible = false">
                        取消
                    </n-button>
                    <n-button 
                        type="primary" 
                        @click="startInstallEnvSetup"
                        :loading="installConfirmLoading"
                        :disabled="activeTab === '简单安装' ? enabledEasyOptionsCount === 0 : enabledCustomOptionsCount === 0">
                        <template #icon>
                            <n-icon :component="PlayCircle" />
                        </template>
                        开始安装
                    </n-button>
                </n-flex>
            </n-flex>
        </template>
    </n-modal>
</template>

<style scoped>
    .info-card {
        margin: 20vh 20vw;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        border-radius: 12px;
    }
    
    :deep(.n-card):hover {
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    :deep(.n-card[style*="opacity: 0.8"]) {
        cursor: not-allowed;
    }
    
    :deep(.n-card[style*="opacity: 0.8"]) .n-text {
        color: var(--n-text-color-disabled);
    }
    
    .option-input :deep(.n-input:focus) {
        box-shadow: 0 0 0 2px var(--n-color-focus-border);
        transition: box-shadow 0.2s ease;
    }
    
    .option-radio :deep(.n-radio) {
        transition: all 0.2s ease;
    }
    
    .option-radio :deep(.n-radio:hover) {
        background-color: rgba(var(--n-color-primary-rgb), 0.05);
    }
    
    .option-radio :deep(.n-radio__label) {
        font-size: 14px;
        font-weight: 500;
    }
    
    :deep(.n-tabs .n-tabs-tab) {
        padding: 12px 24px;
        font-weight: 500;
        transition: all 0.2s ease;
    }
    
    :deep(.n-tabs .n-tabs-tab.n-tabs-tab--active) {
        background-color: var(--n-color-embedded);
        border-radius: 8px;
    }
    
    :deep(.n-modal .n-card__content) {
        padding: 20px;
    }
    
    :deep(.n-progress .n-progress-bar) {
        border-radius: 10px;
    }
    
    :deep(.n-button):hover {
        transform: translateY(-1px);
        transition: transform 0.2s ease;
    }
    
    :deep(.n-statistic .n-statistic-value) {
        font-size: 18px;
        font-weight: 600;
    }
    
    :deep(.n-scrollbar .n-scrollbar-rail) {
        background-color: rgba(0, 0, 0, 0.04);
    }
    
    :deep(.n-scrollbar .n-scrollbar-rail .n-scrollbar-rail__scrollbar) {
        background-color: rgba(0, 0, 0, 0.2);
    }
</style>