<script lang="ts" setup>
import {
    NFlex
} from 'naive-ui'
import HttpRequest from '../common/httpRequest';
import Logging from '../common/logging';
import { useRouter } from 'vue-router';
import type { AxiosError } from 'axios';
import { useMessage } from 'naive-ui';

const httpRequest = new HttpRequest()
const logging = new Logging()
const router = useRouter()
const message = useMessage()

try {
    const checkPermissionResult: boolean = (await httpRequest.checkUrlPermission('/user/get-all-users')).data.data.hasPermission

    if (!checkPermissionResult) {
        logging.warning('Permission denied, redirecting to 403 page.')
        router.push({ name: 'E403Page' })
    }
} catch (error: AxiosError | any) {
    if (error.status === 404) {
        router.push({ name: 'E404Page' })
        message.error('请求的资源不存在, 已跳转到404页面。')
    } else if (error.status === 403) {
        router.push({ name: 'E403Page' })
        message.error('权限不足, 已跳转到403页面。')
    } else {
        message.error('请求发生错误: ' + error.message)
    }
}
</script>

<template>
    <n-flex vertical justify="left" style="padding: 64px 128px;">
        <h1>账户管理</h1>
    </n-flex>
</template>

<style scoped>
</style>