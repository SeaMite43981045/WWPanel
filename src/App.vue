<script setup lang="ts">
import { 
  darkTheme, 
  NConfigProvider, 
  NModalProvider, 
  NMessageProvider
} from 'naive-ui'
import Nav from './components/Nav.vue'
</script>

<template>
  <Suspense>
    <n-config-provider :theme="darkTheme">
      <n-modal-provider>
        <n-message-provider placement="bottom-right">
          <Nav></Nav>
        </n-message-provider>
      </n-modal-provider>
    </n-config-provider>
  </Suspense>
</template>

<style>
body {
  background-color: #111010;
}
</style>
