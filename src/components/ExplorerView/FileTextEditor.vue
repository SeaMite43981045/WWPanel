<script setup lang="ts">
import { ref, onBeforeUnmount, watch, nextTick } from 'vue'
import { NModal, NButton, NFlex, NText, NSpin, useMessage } from 'naive-ui'
import loader from '@monaco-editor/loader'

const message = useMessage()

const props = defineProps<{
  show: boolean
  filePath: string
  fileName: string
}>()

const emit = defineEmits(['update:show', 'save'])

const showEditorModal = ref(props.show)
const code = ref<string>('')
const editorContainer = ref<HTMLElement | null>(null)
const isLoadingFile = ref<boolean>(false)
const isInitializingEditor = ref<boolean>(false)

let editor: any = null
let currentFilePath: string = ''

const initEditor = async () => {
  try {
    isInitializingEditor.value = true
    const monaco = await loader.init()

    monaco.editor.defineTheme('naive-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: { 'editor.background': '#1b1b21' }
    })
    monaco.editor.setTheme('naive-dark')

    if (editorContainer.value) {
      editor = monaco.editor.create(editorContainer.value, {
        value: code.value,
        language: 'text',
        automaticLayout: true,
        minimap: { enabled: true }
      })
      console.log('Monaco editor initialized successfully')
    } else {
      console.error('Editor container not found during initialization')
    }
  } catch (error) {
    console.error('Failed to initialize Monaco editor:', error)
    message.error('编辑器初始化失败')
  } finally {
    isInitializingEditor.value = false
  }
}

const destroyEditor = () => {
  if (editor) {
    editor.dispose()
    editor = null
    console.log('Monaco editor destroyed')
  }
}

const save = async () => {
  try {
    const content: string = editor.getValue()
    emit('save', currentFilePath, content)
  } catch (error) {
    console.error('Failed to save file:', error)
    message.error('文件保存失败')
  }
}

const closeEditorModal = () => {
  showEditorModal.value = false
  destroyEditor()
}

watch(() => props.show, (val) => {
  showEditorModal.value = val
  if (val) {
    currentFilePath = props.filePath
  }
})

watch(showEditorModal, (val) => {
  emit('update:show', val)
  if (!val) {
    destroyEditor()
  }
})

watch(showEditorModal, async (visible) => {
  console.log('showEditorModal watch triggered, visible:', visible)
  if (visible) {
    await nextTick()
    console.log('DOM updated, editorContainer:', editorContainer.value)
    if (!editor) {
      console.log('Initializing editor...')
      await initEditor()
    } else {
      console.log('Editor already exists, refreshing...')
      editor.layout()
    }
    window.dispatchEvent(new Event('resize'))
  }
})

onBeforeUnmount(destroyEditor)

const isEditorLoading = ref(false)
watch([isLoadingFile, isInitializingEditor], ([fileLoading, editorLoading]) => {
  isEditorLoading.value = fileLoading || editorLoading
})

defineExpose({
  setContent: (content: string) => {
    code.value = content
    if (editor) {
      editor.setValue(content)
    }
  },
  setLoading: (loading: boolean) => {
    isLoadingFile.value = loading
  }
})
</script>

<template>
  <n-modal 
    v-model:show="showEditorModal" 
    preset="card" 
    :title="`文本编辑器 - ${fileName}`" 
    style="width: 80%; height: 85vh"
    :mask-closable="false"
  >
    <template #header-extra>
      <n-flex v-if="isEditorLoading" align="center">
        <n-spin size="small" />
        <n-text depth="3" style="font-size: 12px">
          {{ isLoadingFile ? '加载文件中...' : '初始化编辑器中...' }}
        </n-text>
      </n-flex>
    </template>
    
    <div ref="editorContainer" class="monaco-editor-container"></div>
    
    <div v-if="isEditorLoading" class="editor-loading-container">
      <n-flex justify="center" align="center" vertical style="height: 100%">
        <n-spin size="large" />
        <n-text>
          {{ isLoadingFile ? '正在加载文件内容...' : '正在初始化编辑器...' }}
        </n-text>
      </n-flex>
    </div>
    
    <template #footer>
      <n-flex justify="end">
        <n-button 
          @click="closeEditorModal()" 
          secondary 
          type="error"
          :disabled="isEditorLoading"
        >
          关闭
        </n-button>
        <n-button 
          @click="save()" 
          type="primary"
          :loading="isEditorLoading"
          :disabled="isEditorLoading"
        >
          保存并关闭
        </n-button>
      </n-flex>
    </template>
  </n-modal>
</template>

<style scoped>
.monaco-editor-container {
  height: 70vh;
  width: 100%;
  border: 1px solid #d9d9d9;
  border-radius: 3px;
}

.editor-loading-container {
  height: 70vh;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>