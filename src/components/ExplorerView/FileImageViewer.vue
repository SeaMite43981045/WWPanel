<script setup lang="ts">
import { ref, watch } from 'vue'
import { NModal, NButton, NFlex, NText, NSpin, NImage, NScrollbar } from 'naive-ui'

const props = defineProps<{
  show: boolean
  fileName: string
  imageUrl: string
  isLoading: boolean
}>()

const emit = defineEmits(['update:show'])

const showImageModal = ref(props.show)

const closeImageModal = () => {
  showImageModal.value = false
}

watch(() => props.show, (val) => {
  showImageModal.value = val
})

watch(showImageModal, (val) => {
  emit('update:show', val)
})
</script>

<template>
  <n-modal 
    v-model:show="showImageModal" 
    preset="card" 
    :title="`图片查看器 - ${fileName}`" 
    style="width: 80%; height: 85vh"
    :mask-closable="false"
  >
    <template #header-extra>
      <n-flex v-if="isLoading" align="center">
        <n-spin size="small" />
        <n-text depth="3" style="font-size: 12px">
          加载图片中...
        </n-text>
      </n-flex>
    </template>
    
    <div v-if="!isLoading && imageUrl" class="image-viewer-container">
      <div class="image-scroll-container">
        <n-scrollbar class="image-wrapper">
          <n-image
            :src="imageUrl"
            :alt="fileName"
            object-fit="scale-down"
            :img-props="{ style: 'max-width: 100%; height: auto; object-fit: contain;' }"
            preview-disabled
          />
        </n-scrollbar>
      </div>
    </div>
    
    <div v-else class="image-loading-container">
      <n-flex justify="center" align="center" vertical style="height: 70vh">
        <n-spin size="large" />
        <n-text>
          {{ isLoading ? '正在加载图片...' : '图片加载失败' }}
        </n-text>
      </n-flex>
    </div>
    
    <template #footer>
      <n-flex justify="end">
        <n-button 
          @click="closeImageModal()" 
          type="primary"
        >
          关闭
        </n-button>
      </n-flex>
    </template>
  </n-modal>
</template>

<style scoped>
.image-viewer-container {
  height: 70vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  border-radius: 3px;
  overflow: hidden;
}

.image-scroll-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
}

.image-wrapper {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: min-content;
}

.image-loading-container {
  height: 70vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

:deep(.n-image) {
  display: flex;
  justify-content: center;
}

:deep(.n-image img) {
  max-width: 100% !important;
  height: auto !important;
  width: auto !important;
  object-fit: contain !important;
  display: block;
}
</style>