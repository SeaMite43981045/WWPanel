<script lang="ts">

import type { MenuOption } from 'naive-ui'
import type { Component } from 'vue'
import {
  Home,
  FileTrayFull,
  SettingsSharp,
} from '@vicons/ionicons5'
import { NIcon } from 'naive-ui'
import { defineComponent, h, ref } from 'vue'
import { RouterLink } from 'vue-router'

function renderIcon(icon: Component) {
  return () => h(NIcon, null, { default: () => h(icon) })
}

const menuOptions: MenuOption[] = [
  {
    label: () => h(
      RouterLink,
      {
        to: {
          path: '/'
        }
      },
      { default: () => '主页' }
    ),
    key: 'home',
    icon: renderIcon(Home)
  },
  {
    label: () => h(
      RouterLink,
      {
        to: {
          path: '/explorer'
        }
      },
      {default: () => '文件管理器'}
    ),
    key: 'explorer',
    icon: renderIcon(FileTrayFull)
  },
  {
    label: '设置',
    key: 'settings',
    icon: renderIcon(SettingsSharp),
    children: [
      {
        label: '通用',
        key: 'generalSettings'
      },
      {
        label: '账户',
        key: 'accountSettings'
      },
    ]
  }
]

export default defineComponent({
  setup() {
    return {
      collapsed: ref(true),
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
          v-if="!collapsed" 
          src="/wwpanel.png" 
          class="logo"
          alt="Logo"
        >
        <h1 v-if="!collapsed" class="title">WWPanel</h1>
        <img 
          v-else 
          src="/wwpanel.png" 
          class="collapsed-logo"
          alt="Logo"
        >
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
  border-bottom: 1px solid var(--n-divider-color);
}

.logo {
  height: 32px;
  margin-right: 12px;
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
}
</style>