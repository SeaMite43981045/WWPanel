<script setup lang="ts">
import {
    NButton,
    NDataTable,
    NText
} from 'naive-ui'
import HttpRequest from '../../common/httpRequest'
import { h } from 'vue'
import { useRouter } from 'vue-router'

interface EnvItem {
    name: string
    status: boolean
    version: string
}

interface EnvStatus {
    installed: boolean
    version: string
}

const httpRequest = new HttpRequest()
const router = useRouter()

try {
    await httpRequest.accessTest()
} catch (error) {
    router.push({ path: '/logout' })
}

const pythonVersion: EnvStatus = (await httpRequest.getEnvVersion("python")).data["data"]
const javaVersion: EnvStatus = (await httpRequest.getEnvVersion("java")).data["data"]
const nodeJsVersion: EnvStatus = (await httpRequest.getEnvVersion("nodejs")).data["data"]
const gitVersion: EnvStatus = (await httpRequest.getEnvVersion("git")).data["data"]

const columns = [
    {
        title: '名称',
        key: 'name'
    },
    {
        title: '状态',
        key: 'status',
        render(row: EnvItem) {
            return h(
                NText,
                {
                    size: 'large',
                    type: row.status ? 'success' : 'error',
                    ghost: true
                },
                { default: () => row.status ? '√' : 'X' }
            )
        }
    },
    {
        title: '已安装版本',
        key: 'version',
        render(row: EnvItem) {
            return h(
                NText,
                {},
                { default: () => row.version ? row.version : '未安装' }
            )
        }
    },
    {
        title: '更多',
        key: 'more',
        render(_row: EnvItem) {
            return h(
                NButton,
                {
                    size: 'small',
                    ghost: true,
                    onClick: () => {
                        router.push({ name: 'EnvManager', params: { env: _row.name.toLowerCase() } })
                    }
                },
                { default: () => '...'
                }
            )
        }
    }
]

const data: EnvItem[] = [
    {
        name: 'Python',
        status: pythonVersion.installed,
        version: pythonVersion.version
    },
    {
        name: 'NodeJs',
        status: nodeJsVersion.installed,
        version: nodeJsVersion.version
    },
    {
        name: 'Java',
        status: javaVersion.installed,
        version: javaVersion.version
    },
    {
        name: 'Git',
        status: gitVersion.installed,
        version: gitVersion.version
    }
]
</script>

<template>
    <NDataTable
    :columns="columns"
    :data="data"
    row-class-name="env-data-table-item">

    </NDataTable>
</template>

<style scoped>
.env-data-table-item {
    background-color: #101014;
}
</style>