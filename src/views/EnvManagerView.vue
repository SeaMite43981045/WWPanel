<script setup lang="ts">
import { useRouter, type RouteLocationNormalizedLoadedGeneric, type Router } from 'vue-router'
import EnvironmentManager from '../components/DeployView/EnvironmentManager.vue'

const router: Router = useRouter()
const currentRoute: RouteLocationNormalizedLoadedGeneric = router.currentRoute.value
const env: string = currentRoute.params.env as string
const supportedEnvs: string[] = ['python', 'java', 'nodejs', 'go', 'git']

if (!supportedEnvs.includes(env.toLowerCase())) {
    router.push({ name: 'E404Page' })
}


</script>

<template>
    <suspense>
        <environment-manager :env="env" />
    </suspense>
</template>

<style scoped>
</style>