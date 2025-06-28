<script setup lang="ts">
import { darkTheme } from 'naive-ui';
import Nav from './components/Nav.vue';
</script>

<template>
  <n-config-provider :theme="darkTheme">
    <Nav></Nav>
  </n-config-provider>
</template>

<style>
body {
  background-color: #111010;
}
</style>
