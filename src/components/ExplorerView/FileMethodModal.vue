<!-- FileMethodModal.vue -->
<script setup lang="ts">
import { NModal, NButton, NFlex, NIcon, NText, NSpin } from 'naive-ui'
import { Type, Image, FileMusic } from 'lucide-vue-next'
import { ref, watch } from 'vue'

const props = defineProps<{
  show: boolean
  name: string
  path: string
  isImage: boolean
  isAudio: boolean
}>()

const emit = defineEmits(['update:show', 'openAsText', 'openAsImage', 'openAsAudio'])

const localShow = ref(props.show)
const isOpeningFile = ref(false)

watch(() => props.show, (val) => {
  localShow.value = val
})

watch(localShow, (val) => {
  emit('update:show', val)
})

async function handleOpenAsText() {
  try {
    isOpeningFile.value = true
    console.log('FileMethodModal: Open as text clicked for path:', props.path)
    emit('openAsText', props.path)
  } finally {
    setTimeout(() => {
      isOpeningFile.value = false
      localShow.value = false
    }, 500)
  }
}

async function handleOpenAsImage() {
  try {
    isOpeningFile.value = true
    console.log('FileMethodModal: Open as image clicked for path:', props.path)
    emit('openAsImage', props.path)
  } finally {
    setTimeout(() => {
      isOpeningFile.value = false
      localShow.value = false
    }, 500)
  }
}

async function handleOpenAsAudio() {
  try {
    isOpeningFile.value = true
    console.log('FileMethodModal: Open as audio clicked for path:', props.path)
    emit('openAsAudio', props.path)
  } finally {
    setTimeout(() => {
      isOpeningFile.value = false
      localShow.value = false
    }, 500)
  }
}
</script>

<template>
  <NModal
    v-model:show="localShow"
    style="width: 300px"
    preset="card"
    :title="`${name} - 打开方式`"
    :mask-closable="false"
    :bordered="false"
    draggable
  >
    <NFlex justify="start" vertical>
      <NButton 
        text 
        tag="a" 
        @click="handleOpenAsText"
        :loading="isOpeningFile"
        :disabled="isOpeningFile"
      >
        <NFlex justify="space-between" align="center">
          <NIcon :component="Type" />
          <NText>以文本方式打开</NText>
          <NSpin v-if="isOpeningFile" size="small" />
        </NFlex>
      </NButton>
      
      <NButton 
        v-if="isImage"
        text 
        tag="a" 
        @click="handleOpenAsImage"
        :loading="isOpeningFile"
        :disabled="isOpeningFile"
      >
        <NFlex justify="space-between" align="center">
          <NIcon :component="Image" />
          <NText>以图片方式打开</NText>
          <NSpin v-if="isOpeningFile" size="small" />
        </NFlex>
      </NButton>
      
      <NButton 
        v-if="isAudio"
        text 
        tag="a" 
        @click="handleOpenAsAudio"
        :loading="isOpeningFile"
        :disabled="isOpeningFile"
      >
        <NFlex justify="space-between" align="center">
          <NIcon :component="FileMusic" />
          <NText>以音频方式打开</NText>
          <NSpin v-if="isOpeningFile" size="small" />
        </NFlex>
      </NButton>
    </NFlex>
  </NModal>
</template>