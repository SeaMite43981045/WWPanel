<script setup lang="ts">
import { darkTheme } from 'naive-ui'
import Nav from './components/Nav.vue'
</script>

<template>
  <n-config-provider :theme="darkTheme">
    <n-message-provider placement="bottom-right">
      <Nav></Nav>
    </n-message-provider>
  </n-config-provider>
</template>

<style>
body {
  background-color: #111010;
}
</style>
