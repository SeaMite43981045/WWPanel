<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import type { NodeConfig } from '../common/Interface'
import { 
    NLayout,
    NFlex,
    NCard,
    NStatistic,
    NText,
    NSpace,
    NSpin,
    NButton,
    NForm,
    NFormItem,
    NInput,
    NScrollbar
} from 'naive-ui'
import { useMessage, useModal } from 'naive-ui'
import NodeUtil from '../common/node'
import global from '../global'
import Logging from '../common/logging'
import Utils from '../common/utils'

interface NodeWithStatus extends NodeConfig {
  online: boolean;
}

const nodeUtil = new NodeUtil()
const logging = new Logging()
const utils = new Utils()
const modal = useModal()
const message = useMessage()

const currentNode = ref<NodeConfig>(global.getCurrentNode())
const nodesRef = ref<NodeWithStatus[]>([])
const isLoading = ref<boolean>(false)
const nodeFormValue = ref({
    name: '',
    host: '',
    port: '',
    key: ''
})
const fetchNodeData = async () => {
    try {
        const data = await nodeUtil.getNodes()
        if (!data) {
            nodesRef.value = []
            return
        }
        
        isLoading.value = true
        const nodeStatusPromises = data.map(async (node) => {
            try {
                const online = await nodeUtil.isNodeOnline(node.name)
                return { ...node, online }
            } catch (e) {
                return { ...node, online: false }
            }
        })

        nodesRef.value = await Promise.all(nodeStatusPromises)
        isLoading.value = false
    } catch (e) {
        console.error("加载节点失败", e)
        nodesRef.value = []
    }
}

onMounted(async () => {
    await fetchNodeData()
})

const modifyNodeModal = (node: NodeConfig | undefined, modify: boolean) => {
    if (node) {
        nodeFormValue.value = { name: node.name.toString(), host: node.host.toString(), port: node.port.toString(), key: node.key.toString() }
    } else {
        nodeFormValue.value = { name: '', host: '', port: '', key: '' }
    }
    
    const oldNodeName: string = node?.name.toString() || ''
    
    const m = modal.create({
        title: modify ? '修改节点' : '新增节点',
        preset: 'card',
        maskClosable: false,
        content: () => {
            return h(
                NForm,
                {},
                () => {
                    return [
                        h(
                            NFormItem,
                            { label: "名称" },
                            () => h(
                                NInput, 
                                {
                                    defaultValue: node?.name.toString(),
                                    onUpdateValue: (v) => { nodeFormValue.value.name = v }
                                }
                            )
                        ),
                        h(
                            NFormItem,
                            { label: "主机名" },
                            () => h(
                                NInput, 
                                {
                                    defaultValue: node?.host.toString(),
                                    onUpdateValue: (v) => { nodeFormValue.value.host = v }
                                }
                            )
                        ),
                        h(
                            NFormItem,
                            { label: "端口" },
                            () => h(
                                NInput,
                                {
                                    defaultValue: node?.port.toString(),
                                    onUpdateValue: (v) => { nodeFormValue.value.port = v },
                                    placeholder: "23794"
                                }
                            )
                        ),
                        h(
                            NFormItem,
                            { label: "密钥 (可以从后端配置文件中获取)" },
                            () => h(
                                NInput,
                                {
                                    onUpdateValue: (v) => { nodeFormValue.value.key = v },
                                    placeholder: modify ? "留空则视为不修改" : undefined
                                }
                            )
                        ),
                        h(
                            NFormItem,
                            {},
                            () => h(
                                NButton,
                                {
                                    type: 'primary',
                                    onClick: async () => {
                                        const node: NodeConfig = {
                                            name: nodeFormValue.value.name,
                                            host: nodeFormValue.value.host,
                                            port: Number(nodeFormValue.value.port),
                                            key: nodeFormValue.value.key
                                        }
                                        let validate: boolean = true

                                        if (node.name == '') {
                                            message.error('名称不能为空！')
                                        } else {
                                            const cNode = await nodeUtil.getNode(node.name)

                                            if (cNode != undefined) {
                                                logging.info(node.name == oldNodeName)
                                                if (node.name != oldNodeName) {
                                                    message.error('该名称已被使用！')
                                                    validate = false
                                                }
                                            }
                                        }

                                        if (!node.host) {
                                            message.error('请输入主机名！')
                                            validate = false
                                        }

                                        if (!node.port) {
                                            message.error('请输入端口！')
                                            validate = false
                                        } else {
                                            if (Number(node.port == null)) {
                                                message.error('请输入正确的端口')
                                                validate = false
                                            }
                                        }

                                        if (!node.key) {
                                            message.error('请输入密钥！')
                                            validate = false
                                        } else {
                                            if (node.key.length != 48) {
                                                message.error('请输入正确长度的密钥！(48)')
                                                validate = false
                                            }
                                        }

                                        if (validate) {
                                            try {
                                                if (modify) {
                                                    await nodeUtil.modifyNode(oldNodeName, node)
                                                    message.success('成功修改节点：' + node.name)
                                                } else {
                                                    await nodeUtil.addNode(node)
                                                    message.success('成功添加节点：' + node.name)
                                                }

                                                m.destroy()
                                                await utils.sleep(100)
                                                fetchNodeData()
                                            } catch (e) {
                                                message.error('发生了错误！(' + e + ')')
                                                logging.error(e)
                                            }
                                        }
                                    }
                                },
                                () => '提交'
                            )
                        )
                    ]
                }
            )
        },
        draggable: true,
        style: {
            width: '512px'
        }
    })
}

const deleteNodeConfirm = async (node: NodeConfig) => {
    modal.create({
        title: '你确定吗？',
        preset: 'dialog',
        type: 'warning',
        maskClosable: false,
        draggable: true,
        positiveText: '确定',
        onPositiveClick: async () => {
            await nodeUtil.deleteNode(node.name.toString())
            window.location.reload()
        },
        negativeText: '算了'
    })
}

const selectNode = async (node: NodeConfig) => {
    global.setCurrentNode(node)
    currentNode.value = node
    message.success('已切换到节点：' + node.name)
    setTimeout(() => {
        window.location.reload()
    }, 2000);
}

</script>

<template>
    <n-scrollbar style="max-height: 100vh;">
        <n-layout>
            <h1>所有节点</h1>
            <n-flex justify="end">
                <n-button type="primary" @click="modifyNodeModal(undefined, false)">新增</n-button>
            </n-flex>
            <n-space justify="center">
                <n-flex v-if="!isLoading" align="center" class="container">
                    <n-card
                        v-for="(node, index) in nodesRef" 
                        :key="index"
                        :class="node.online ? 'online-node-card' : 'node-card'"
                        embedded
                    >
                        <n-flex vertical>
                            <n-flex justify="space-between">
                                <n-text style="font-size: 42px;">{{ node.name }}</n-text>
                                <n-text v-if="node.name == currentNode?.name" style="font-size: 16px;">当前节点</n-text>
                            </n-flex>
                            <n-statistic label="主机名" :value="node.host.toString()" />
                            <n-statistic label="端口" :value="String(node.port)" />
                        </n-flex>
                        <template #footer>
                            <n-flex justify="end">
                                <n-button type="success" secondary @click="selectNode(node)" :disabled="currentNode?.name == node.name || !node.online">选择</n-button>
                                <n-button type="info" secondary @click="modifyNodeModal(node, true)">编辑</n-button>
                                <n-button type="error" secondary @click="deleteNodeConfirm(node)">删除</n-button>
                            </n-flex>
                        </template>
                    </n-card>
                </n-flex>
                <n-flex
                    v-if="isLoading"
                    justify="center"
                    align="center"
                    style="height: 300px;"
                >
                    <n-spin size="large" />
                    <n-text>加载中...</n-text>
                </n-flex>
            </n-space>
        </n-layout>
    </n-scrollbar>
</template>

<style scoped>
.n-layout {
    padding: 16px 128px;
}

.container {
    width: 80vw;
    max-width: 1434px;
}

.node-card {
    max-width: 450px;
    margin: 20px 10px;
    border-radius: 16px;
    transition: 300ms ease-out;
}

.online-node-card {
    max-width: 450px;
    margin: 20px 10px;
    border-top-color: green;
    border-top-width: 4px;
    border-radius: 16px;
    transition: 300ms ease-out;
}

@media (max-width: 2113px) {
    .container{
        padding: 16px 32px;
    }
}

@media (max-width: 1621px) {
    .container {
        justify-content: left;
    }
}
</style>