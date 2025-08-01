<!-- FileMethodModal.vue -->
<script setup lang="ts">
import { NModal, NButton, NFlex, NIcon, NText } from 'naive-ui'
import { Type } from 'lucide-vue-next'
import { ref, watch } from 'vue'

const props = defineProps<{
  show: boolean
  name: string
  path: string
}>()

const emit = defineEmits(['update:show', 'openAsText'])

const localShow = ref(props.show)

watch(() => props.show, (val) => {
  localShow.value = val
})

watch(localShow, (val) => {
  emit('update:show', val)
})

function handleOpenAsText() {
  emit('openAsText', props.path)
  localShow.value = false
}
</script>

<template>
  <NModal
    v-model:show="localShow"
    style="width: 280px"
    preset="card"
    :title="`${name} - 打开方式`"
    :mask-closable="false"
    :bordered="false"
    draggable
  >
    <NFlex justify="start" vertical>
      <NButton text tag="a" @click="handleOpenAsText">
        <NFlex justify="space-between">
          <NIcon :component="Type" />
          <NText>以文本方式打开</NText>
        </NFlex>
      </NButton>
    </NFlex>
  </NModal>
</template>