<script setup lang="ts">

import type {
  MenuOption
} from 'naive-ui'
import {
  NMenu,
  NLayout,
  NLayoutSider,
  NAvatar,
  NFlex,
  NEllipsis
} from 'naive-ui'
import type { Component, Ref } from 'vue'
import { h, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  House as HomeIcon,
  Folders as ExplorerIcon,
  Server as NodeIcon,
  Blocks as DeployIcon,
  Bolt as SettingIcon,
  Activity as ActivityIcon,
  User,
  UserPen
} from 'lucide-vue-next'
import HttpRequest from '../common/httpRequest'

const httpRequest = new HttpRequest()
const router = useRouter()

const username = ref()

function renderIcon(icon: Component) {
  return () => h(icon)
}

const menuOptions: Ref<MenuOption[]> = ref([
  {
    label: () => h(
      RouterLink,
      {
        to: {
          name: 'Dashboard'
        }
      },
      { default: () => '主页' }
    ),
    key: 'home',
    icon: renderIcon(HomeIcon)
  },
  {
    label: () => h(
      RouterLink,
      {
        to: {
          name: 'SystemMonitor'
        }
      },
      { default: () => '系统监控' }
    ),
    key: 'systemMonitor',
    icon: renderIcon(ActivityIcon)
  },
  {
    label: () => h(
      RouterLink,
      {
        to: {
          name: 'Explorer'
        }
      },
      {default: () => '资源管理器'}
    ),
    key: 'explorer',
    icon: renderIcon(ExplorerIcon)
  },
  {
    label: () => h(
      RouterLink,
      {
        to: {
          name: 'Deploy'
        }
      },
      {default: () => '环境部署'}
    ),
    key: 'deploy',
    icon: renderIcon(DeployIcon)
  },
  {
    label: () => h(
      RouterLink,
      {
        to: {
          name: 'Node'
        }
      },
      {default: () => '节点管理'}
    ),
    key: 'node',
    icon: renderIcon(NodeIcon)
  },
  {
    label: '设置',
    key: 'settings',
    icon: renderIcon(SettingIcon),
    children: [
      {
        label: () => h(
          RouterLink,
          {
            to: {
              name: 'AccountSettings'
            }
          },
          {default: () => '用户管理'}
        ),
        icon: renderIcon(User),
        key: 'accountSettings',
      }
    ]
  }
])

try {
  const currentUser = (await httpRequest.getCurrentUserInfo()).data.data.user
  username.value = currentUser.username
} catch {
  username.value = '未登录'
}

setInterval(async () => {
  if (router.currentRoute.value.name === 'Login' || router.currentRoute.value.name === 'Register') {
    username.value = '未登录'
    return;
  }
  try {
    const currentUser = (await httpRequest.getCurrentUserInfo()).data.data.user
    username.value = currentUser.username
  } catch {
    username.value = '未登录'
  }
}, 1000);

const menuTitleRef = ref('logo')
const collapsed = ref(true)
</script>

<template>
  <n-layout has-sider>
    <n-layout-sider
      style="height: 100vh;"
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="240"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
    >
      <div style="display: flex; flex-direction: column; height: 100%;">
        <div class="logo-container">
          <img 
            src="/wwpanel.png" 
            :class="menuTitleRef"
            alt="Logo"
          >
          <h1 v-if="!collapsed" class="title">WWPanel</h1>
        </div>
        
        <n-menu
          style="flex-grow: 1;"
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
        />
        
        <n-flex style="margin: 8px;">
          <n-flex justify="center" align="center" style="width: 100%; padding: 16px 0; flex-wrap: nowrap; cursor: pointer;" :class="collapsed ? '' : 'profile-flex'">
            <n-avatar round>
              <user-pen />
            </n-avatar>
            
              <n-ellipsis 
                v-if="!collapsed" 
                style="font-size: large; max-width: 80%;"
              >
                {{ username }}
              </n-ellipsis>
          </n-flex>
        </n-flex>
      </div>
    </n-layout-sider>
    <router-view />
  </n-layout>
</template>

<style lang="css" scoped>
.logo-container {
  display: flex;
  align-items: center;
  height: 64px; 
  padding: 0 24px;
  gap: 12px;
  border-bottom: 1px solid var(--n-divider-color);
  transition: 0.5s;
}

.logo {
  height: 32px;
}

.collapsed-logo {
  height: 32px;
  width: 32px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  margin: 0;
  white-space: nowrap;
}

.n-layout-sider--collapsed .logo-container {
  justify-content: center;
  padding: 0;
  transition: 0.5s;
}

.profile-flex {
  background-color: rgba(0, 0, 0, 0.3);
  transition: 0.5s ease;
}
</style>