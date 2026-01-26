<script lang="ts">

import type { MenuOption } from 'naive-ui'
import type { Component } from 'vue'
import { defineComponent, h, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  House as HomeIcon,
  Folders as ExplorerIcon,
  Server as NodeIcon,
  Blocks as DeployIcon,
  // Bolt as SettingIcon,
  Activity as ActivityIcon
} from 'lucide-vue-next'

function renderIcon(icon: Component) {
  return () => h(icon)
}

const menuOptions: MenuOption[] = [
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
  } //,
  // {
  //   label: '设置',
  //   key: 'settings',
  //   icon: renderIcon(SettingIcon),
  //   children: [
  //     {
  //       label: () => h(
  //         RouterLink,
  //         {
  //           to: {
  //             name: 'GeneralSettings'
  //           }
  //         },
  //         {default: () => '通用'}
  //       ),
  //       key: 'generalSettings',
  //     },
  //     {
  //       label: () => h(
  //         RouterLink,
  //         {
  //           to: {
  //             name: 'AccountSettings'
  //           }
  //         },
  //         {default: () => '账户'}
  //       ),
  //       key: 'accountSettings',
  //     }
  //   ]
  // }
]

const menuTitleRef = ref('logo')
const collapsed = ref(true)

export default defineComponent({
  setup() {
    menuTitleRef.value = collapsed ? 'logo' : 'collapsed-logo'
    return {
      collapsed: collapsed,
      memuTitleClass: menuTitleRef,
      menuOptions,
    }
  }
})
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
      <div class="logo-container">
        <img 
          src="/wwpanel.png" 
          :class="memuTitleClass"
          alt="Logo"
        >
        <h1 v-if="!collapsed" class="title">WWPanel</h1>
      </div>
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
      />
    </n-layout-sider>
    <router-view></router-view>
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
</style>