<script lang="ts" setup>
import {
    type DataTableColumns,
    NFlex,
    NIcon,
    NText
} from 'naive-ui'
import HttpRequest from '../common/httpRequest';
import Logging from '../common/logging';
import { useRouter } from 'vue-router';
import { type AxiosError } from 'axios';
import {
    NSpace,
    NButton,
    NCard,
    NStatistic,
    NDataTable,
    useMessage,
    useModal
} from 'naive-ui';
import { type AllUsersPagination, type AllUser, type AllUsersResponse } from '../common/Interface';
import { h, ref } from 'vue';
import { PencilLine } from 'lucide-vue-next';

const httpRequest = new HttpRequest()
const logging = new Logging()
const router = useRouter()
const modal = useModal()
const message = useMessage()

try {
    const checkPermissionResult: boolean = (await httpRequest.checkUrlPermission('/user/get-all-users')).data.data.hasPermission

    if (!checkPermissionResult) {
        logging.warning('Permission denied, redirecting to 403 page.')
        router.push({ name: 'E403Page' })
    }
} catch (error: AxiosError | any) {
    if (error.status === 401) {
        router.push({ name: 'E404Page' })
        message.error('你还没有登录！')
    } else if (error.status === 403) {
        router.push({ name: 'E403Page' })
        message.error('权限不足, 已跳转到403页面。')
    } else {
        message.error('请求发生错误: ' + error.message)
    }
}

const allUsersResponse = ref<AllUsersResponse | null>(null)
const users = ref<AllUser[] | null>()
const pagination = ref<AllUsersPagination | null>()
const adminAmount = ref<number>(0)
const userTableData = ref<DataTableColumns<AllUser> | null>()

const showUserEditingModal = (row: AllUser) => {

}

try {
    allUsersResponse.value = (await httpRequest.getAllUsers()).data
    users.value = allUsersResponse.value?.data.users
    pagination.value = allUsersResponse.value?.data.pagination

    for (let user of users.value || []) {
        if ((user.priority || 0) === 3) {
            adminAmount.value += 1
        }
    }
    
    userTableData.value = [
        {
            title: "ID",
            key: "id",
            sorter: (row1, row2) => row1.id - row2.id
        },
        {
            title: "用户名",
            key: "username"
        },
        {
            title: "身份",
            key: "role",
            render: (row) => {
                switch (row.priority) {
                    case 0: return '游客';
                    case 1: return '普通用户';
                    case 2: return '操作员';
                    case 3: return '管理员';
                }
            }
        },
        {
            title: "邮箱",
            key: "email"
        },
        {
            title: "是否启用",
            key: "enable",
            render: (row) => {
                return row.enable === 1 ?
                h(NText, { type: 'success', strong: true }, '√') : 
                h(NText, { type: 'error', strong: true }, '×')
            }
        },
        {
            title: "注册时间",
            key: "time"
        },
        {
            title: "操作",
            key: "actions",
            render: (row) => h(
            NButton,
            {
              strong: true,
              tertiary: true,
              onClick: () => { showUserEditingModal(row) },
              size: 'small',
              renderIcon: () => {
                return h(
                  NIcon,
                  null,
                  {
                    default: () => h(PencilLine)
                  }
                )
              }
            }
          )
        }
    ]

} catch (error: any) {
    if (error.status === 401) {
        router.push({ name: 'E404Page' })
        message.error('你还没有登录！')
    } else if (error.status === 403) {
        router.push({ name: 'E403Page' })
        message.error('权限不足, 已跳转到403页面。')
    } else {
        message.error('请求发生错误: ' + error.message)
    }
}

const paginationConfig = { pageSize: 10 }
</script>

<template>
    <n-flex vertical justify="left" style="padding: 64px 128px; width: 100%;">
        <n-flex style="width: 100%" align="center" :justify="'space-between'">
            <h1>账户管理</h1>
            <n-space>
                <n-button type="success" secondary>添加</n-button>
            </n-space>
        </n-flex>
        <n-flex :wrap="false">
            <n-card style="flex: 1;">
                <n-statistic label="总用户数量" :value="pagination?.total || '加载中...'"/>
            </n-card>
            <n-card style="flex: 1;">
                <n-statistic label="封禁用户数量" :value="
                    pagination?.total && pagination?.enabled ?
                    pagination.total - pagination.enabled :
                    '加载中...'" />
            </n-card>
            <n-card style="flex: 1;">
                <n-statistic label="管理员数量" :value="adminAmount" />
            </n-card>
        </n-flex>
        <n-data-table
            v-if="userTableData && users"
            :columns="userTableData"
            :data="users"
            :bordered="false"
            :pagination="paginationConfig"
        />
        <n-spin v-else>
            加载中...
        </n-spin>
    </n-flex>
</template>

<style scoped>
</style>