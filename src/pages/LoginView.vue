<script lang="ts">
import type { FormInst } from 'naive-ui'
import { useMessage } from 'naive-ui'
import { defineComponent, ref } from 'vue'
import { KeyOutline } from '@vicons/ionicons5'
// import Cookies from 'js-cookie'
import axios, { AxiosError } from 'axios'
import type ResponseData from '../common/Interface.ts'
import Logging from '../common/logging.ts'
import Utils from '../common/utils.ts'

const logging = new Logging()
const headers = new Headers()
const utils = new Utils()

headers.append("Content-Type", "application/json")
headers.append("Accept", "*/*")
headers.append("Connection", "keep-alive")


export default defineComponent({
    components: {
        KeyOutline
    },
    setup() {
        const buttonLoadingRef = ref(false)
        const formRef = ref<FormInst | null>(null)
        const message = useMessage()
        const formValue= ref({
            username: '',
            password: ''
        })


        message.warning(
            '请先登录！',
            {
                closable: true
            }
        )
        return { 
            KeyOutline,
            formRef,
            loading: buttonLoadingRef,
            formValue: formValue,
            rules: {
                username: {
                    required: true,
                    message: '请输入用户名',
                    trigger: ['input', 'blur']
                },
                password: {
                    required: true,
                    message: '请输入密码',
                    trigger: ['input', 'blur']
                }
            },
            handleValidateClick(e: MouseEvent) {
                e.preventDefault()
                formRef.value?.validate((errors) => {
                    if (!errors) {
                        buttonLoadingRef.value=true

                        const raw = JSON.stringify({
                            "username": formValue.value.username,
                            "password": formValue.value.password
                        })

                        // const requestOptions: RequestInit = {
                        //     method: 'POST',
                        //     headers: headers,
                        //     body: raw,
                        //     redirect: 'follow'
                        // };

                        // const nodeKey: String = utils.getNode("default")?.key || ''.toString()

                        const config = {
                            method: 'post',
                            url: 'http://localhost:23794/api/auth/login',
                            headers: { 
                                'Content-Type': 'application/json', 
                                'Accept': '*/*',
                                // 'Authorization': nodeKey || ''
                            },
                            data : raw
                        }

                        axios(config)
                            .then(function (response) {
                                const data: ResponseData = response.data
                                if (data.status == 200) {
                                    buttonLoadingRef.value = false
                                    logging.info(document.cookie)
                                    // const uuid = data.data.cookie.uuid
                                    // Cookies.set('uuid', uuid)
                                    message.info("登录成功！")
                                } else {
                                    message.error(data.data.errors.general)
                                }
                            })
                            .catch(function (error: AxiosError) {
                                if (error.status == 401) {
                                    buttonLoadingRef.value = false
                                    message.error("用户名或密码错误!")
                                }
                                error.code
                            });
                    }
                })
            }
        }
    }
})
</script>

<template>
    <n-flex
    align="center"
    justify="center"
    style="width:100vw; height: 100vh;"
    >
        <n-card hoverable>
            <n-flex>
                <n-icon size="36" :component="KeyOutline" :depth="2" />
                <h1 style="margin: 0;">账户登录</h1>
                <n-flex justify="bottom">
                    <n-form
                        ref="formRef"
                        inline
                        :label-width="80"
                        :model="formValue"
                        :rules="rules"
                        :size="'medium'"
                    >
                        <n-form-item label="用户名" path="username">
                            <n-input v-model:value="formValue.username" placeholder="请输入用户名" />
                        </n-form-item>
                        <n-form-item label="密码" path="password">
                            <n-input type="password" v-model:value="formValue.password" placeholder="请输入密码" />
                        </n-form-item>
                        <n-form-item>
                            <n-button
                                attr-type="button"
                                @click="handleValidateClick"
                                :loading="loading"
                            >登录
                            </n-button>
                        </n-form-item>
                    </n-form>
                </n-flex>
            </n-flex>
        </n-card>
    </n-flex>
</template>

<style scoped>
.n-card {
    width: 500px;
    height: 200px;
}
</style>