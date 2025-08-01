<script setup lang="ts">
import { pinyin } from 'pinyin-pro'
import {
  Wrench as PropIcon
} from 'lucide-vue-next'
import { useRouter, type Router } from 'vue-router'
import loader from '@monaco-editor/loader'
import { computed, h, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import { NButton, NEllipsis, NFlex, NIcon, NText, useMessage, type InputInst, type MessageApi } from 'naive-ui'
import Utils from '../../common/utils'
import Logging from '../../common/logging'
import type { DirectoryResponse, DiskPropertiesResponse, ExplorerTableColumn, FileContentResponse } from '../../common/Interface'
import HttpRequest from '../../common/httpRequest'
import FileType from './FileType'
import { useModal } from 'naive-ui'
import { showPropertiesModal } from './PropsModalRenderer'
import FileMethodModal from './FileMethodModal.vue'

const httpRequest: HttpRequest = new HttpRequest()
const utils: Utils = new Utils()
const logging: Logging = new Logging()
const message: MessageApi = useMessage()
const router: Router = useRouter()
const modal = useModal()
const fileType: { [key: string]: { name: string, icon: Component } } = FileType.fileType

const error = ref<string | null>(null)
const isLoadingDirectory = ref<boolean>(false)
const isLoadingFile = ref<boolean>(false)
const currentPath = ref<string>('\\')
const inputInst = ref<InputInst | null>(null)
const isBreadcrumb = ref<boolean>(true)
const inputPath = ref<string>('')
const showEditorModal = ref<boolean>(false)
const code = ref<string>('')
const modalContent = ref(null)
const editorContainer = ref(null)
const showFileMethodModal = ref(false)
const selectedFileName = ref('')
const selectedFilePath = ref('')

let currentFilePath: string = ''
let editor: any = null

const typePriority: Record<string, number> = {
  '硬盘': 1,
  '文件夹': 2,
  '快捷方式': 3,
  '可执行文件': 4,
  '文件': 5,
  '未知': 6
}

const initEditor = async () => {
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
  }
}

const save = async () => {
  const content: string = editor.getValue()
  await httpRequest.writeFileContent(currentFilePath, content)
}

const destroyEditor = () => {
  if (editor) {
    editor.dispose()
    editor = null
  }
}

onBeforeUnmount(destroyEditor)

watch(code, (newVal) => {
  if (editor && editor.getValue() !== newVal) {
    editor.setValue(newVal)
  }
})

const containsChinese = (str: string): boolean => {
  return /[\u4e00-\u9fa5]/.test(str)
}

const getSortKey = (str: string): string => {
  if (containsChinese(str)) {
    return pinyin(str, { pattern: 'first', toneType: 'none' }).toUpperCase()
  }
  return str.toLowerCase()
}

const processData = (data: ExplorerTableColumn[]): ExplorerTableColumn[] => {
  const grouped: Record<string, ExplorerTableColumn[]> = {}
  
  data.forEach(item => {
    const type = item.type
    if (!grouped[type]) {
      grouped[type] = []
    }
    grouped[type].push(item)
  })
  
  Object.keys(grouped).forEach(type => {
    grouped[type].sort((a, b) => {
      const pathCompare = a.path.localeCompare(b.path, 'zh-CN')
      if (pathCompare !== 0) return pathCompare
      
      const aIsChinese = containsChinese(a.name)
      const bIsChinese = containsChinese(b.name)
      
      if (aIsChinese && !bIsChinese) return -1
      if (!aIsChinese && bIsChinese) return 1
      
      return getSortKey(a.name).localeCompare(getSortKey(b.name), 'zh-CN')
    })
  })
  
  return Object.keys(grouped)
    .sort((a, b) => (typePriority[a] || 99) - (typePriority[b] || 99))
    .flatMap(type => grouped[type])
}

function changeCurrentPath(target: string) {
  currentPath.value = target
}

function switchNavInput() {
  inputPath.value = currentPath.value
  isBreadcrumb.value = false

  inputInst.value?.select()
}

function switchNavBread() {
  isBreadcrumb.value = true
  currentPath.value = inputPath.value
}
const columns = [
  {
    title: '名称',
    key: 'name',
    sorter: {
      compare: (row1: any, row2: any) => row1.name.localeCompare(row2.name, 'zh-Hans-CN', { sensitivity: 'accent' }),
      multiple: 1
    },
    render(row: any) {
      if (row.typeText == '文件夹' || row.typeText == '硬盘') {
        return h(
          NButton,
          {
            text: true,
            type: "info",
            tag: "a",
            onClick: () => changeCurrentPath(row.path)
          },
          { default: () => row.name }
        )
      } else {
        return h(
          NButton,
          {
            text: true,
            type: "default",
            tag: "a",
            onClick: async () => {
              selectedFileName.value = row.name
              selectedFilePath.value = row.path
              showFileMethodModal.value = true
            }
          },
          { default: () => row.name }
        )
      }
    }
  },
  {
    title: '路径',
    key: 'path',
    render(row: any) {
      return h(
        NEllipsis,
        {
          style: "max-width: 240px"
        },
        { default: () => row.path }
      )
    }
  },
  {
    title: '类型',
    key: 'typeText',
    sorter: (row1: any, row2: any) => row1.type.localeCompare(row2.type, 'zh-Hans-CN', { sensitivity: 'accent' })
  },
  {
    title: '修改时间',
    key: 'mtime',
    sorter: {
      compare: (a: any, b: any) => new Date(a.time).getTime() - new Date(b.time).getTime(),
      multiple: 1
    }
  },
  {
    title: '属性',
    key: 'prop',
    render: (row: any) => {
      return h(
        NButton,
        {
          strong: true,
          tertiary: true,
          size: 'small',
          renderIcon: () => {
            return h(
              NIcon,
              null,
              {
                default: () => h(PropIcon)
              }
            )
          },
          onclick: async () => {
            await showPropertiesModal(modal, message, row.name, row.type, row.path)
          }
        }
      )
    }
  }
]


const tableData = ref<Array<ExplorerTableColumn>>([])

const renderTable = async (_val: string, __val: string) => {
  tableData.value = []
  logging.debug(currentPath.value)
  if (currentPath.value === '\\') {
    try {
      isLoadingDirectory.value = true
      const res = await httpRequest.getDiskProperties()
      isLoadingDirectory.value = false
      if (res.status === 200) {
        const data: DiskPropertiesResponse = res.data
        const rawData: ExplorerTableColumn[] = []
        
        for (let properties of data.data.data) {
          const path: string = properties.identifier + '\\'
          let size: number = Number((Number(properties.size) / 1024 / 1024 / 1024).toFixed(2))
          let sizeText: string = size.toFixed(2) + " GB"

          if (size >= 1024) {
            size = size / 1024
            sizeText = size.toFixed(2) + " TB"
          }
          if (size >= 1024) {
            size = size / 1024
            sizeText = size.toFixed(2) + " PB"
          }

          rawData.push({ path: path, name: properties.label, typeText: fileType[properties.type].name, type: properties.type, size: sizeText, time: '', mtime: ''})
        }
        
        tableData.value = processData(rawData)
      } else {
          throw new Error(res.data.message || '获取分区信息失败')
      }
    } catch (err: any) {
        error.value = err.message || '请求失败'
        logging.error('Failed to fetch hardware data: ' + error)
        message.error("获取信息异常，请重新登录！")
        router.push({ path: '/logout' })
    }
  } else {
    try {
      isLoadingDirectory.value = true
      const res = await httpRequest.getDirectory(currentPath.value)
      isLoadingDirectory.value = false
      if (res.status == 200) {
        const data: DirectoryResponse = res.data
        const rawData: ExplorerTableColumn[] = []

        for (let properties of data.data.files) {
          let typeText: string = ''
          let type: string = ''
          let name: string = properties.name
          let size: number = properties.size / 1024 / 1024
          let sizeText: string = size.toFixed(2) + ' KB'
          let time: string = ''
          let mtime: string = ''

          // File Type
          if (properties.dir) {
            typeText = fileType['directory'].name
          } else {
            const list = name.split('.')
            if (list.length == 1) {
              typeText = fileType['file'].name
            } else if (list.length == 0) {
              typeText = fileType['unknown'].name
            } else {
              const ext: string = list.at(-1)?.toLowerCase() ?? ''
              if (ext in fileType) {
                typeText = fileType[ext].name
              } else {
                typeText = ext
              }
            }
          }

          if (properties.dir) {
            type = 'directory'
          } else {
            const list = name.split('.')
            if (list.length == 1) {
              type = 'file'
            } else if (list.length == 0) {
              type = 'unknown'
            } else {
              const ext: string = list.at(-1)?.toLowerCase() ?? ''
              type = ext
            }
          }

          // File Size
          if (size >= 1024) {
            size = size / 1024
            sizeText = size.toFixed(2) + ' MB'
          }
          if (size >= 1024) {
            size = size / 1024
            sizeText = size.toFixed(2) + ' GB'
          }
          if (size >= 1024) {
            size = size / 1024
            sizeText = size.toFixed(2) + ' TB'
          }

          // File Create & Modify Time
          time = utils.praseTimeMs(properties.birthtimeMs)
          mtime = utils.praseTimeMs(properties.mtimeMs)

          rawData.push({ path: properties.path, name: name, typeText: typeText, type: type, size: sizeText, time: time, mtime: mtime})
        }
        
        tableData.value = processData(rawData)
      }
    } catch (err: any) {
      isLoadingDirectory.value = false
      if (err.status == 404) {
        message.error("没有这个文件夹！")
        switchNavBread()
        currentPath.value = __val
      } else {
        error.value = err.message || '请求失败'
        logging.error('Failed to fetch directory data: ' + error.value + " " + err.status)
        message.error("获取信息异常，请重新登录！")
        router.push({ path: '/logout' })
      }
    }
  }
}

const closeEditorModal = () => {
  showEditorModal.value = false
  destroyEditor()
}

onMounted(async () => {
  logging.debug(currentPath.value)
  await renderTable('\\', '\\')
})

watch(currentPath,
  async (_val, __val) => {
    await renderTable(_val, __val)
  }
)

const breadcrumbItems = computed(() => {
  const path = currentPath.value
  
  if (path === '\\') {
    return [{ name: '此电脑', path: '\\' }]
  }

  const parts = path.split('\\').filter(p => p !== '')
  const items = []
  let accumulatedPath = ''

  items.push({ name: '此电脑', path: '\\' })

  for (let i = 0; i < parts.length; i++) {
    if (i === 0 && parts[i].endsWith(':')) {
      accumulatedPath = `${parts[i]}\\`
    } 
    else {
      accumulatedPath += `${parts[i]}\\`
    }
    
    items.push({
      name: parts[i],
      path: accumulatedPath
    })
  }

  return items
})

async function handleOpenAsText(path: string) {
  currentFilePath = path
  isLoadingFile.value = true
  const res: FileContentResponse = (await httpRequest.getFileContent(path)).data
  isLoadingFile.value = false
  code.value = res.data.content
  showEditorModal.value = true
  initEditor()
}

watch(showEditorModal, async (visible) => {
  if (visible) {
    await nextTick()
    window.dispatchEvent(new Event('resize'))
  }
})
</script>

<template>
    <n-card>
        <n-flex justify="left" align="center">
            <n-breadcrumb v-if="isBreadcrumb">
                <n-breadcrumb-item v-for="(item, index) in breadcrumbItems" :key="index">
                    <n-button 
                        text 
                        :type="index === breadcrumbItems.length - 1 ? 'primary' : 'default'"
                        @click="index < breadcrumbItems.length - 1 ? changeCurrentPath(item.path) : switchNavInput()"
                    >
                    {{ item.name }}
                    </n-button>
                </n-breadcrumb-item>
            </n-breadcrumb>
            <n-input
                v-if="!isBreadcrumb"
                :default-value="inputPath"
                v-model:value="inputPath"
                @blur="switchNavBread()"
                @change="switchNavBread()"
            />
        </n-flex>
        <n-scrollbar style="max-height: 80vh">
            <n-data-table
                v-if="!isLoadingDirectory"
                :columns="columns"
                :data="tableData"
            />
            <n-flex
                v-if="isLoadingDirectory"
                justify="center"
                align="center"
                style="height: 300px"
            >
                <n-spin size="large" />
                <n-text>加载中...</n-text>
            </n-flex>
        </n-scrollbar>
    </n-card>
    <n-modal v-model:show="showEditorModal" preset="card" title="文本编辑器" style="width: 80%">
      <div v-if="!isLoadingFile" ref="modalContent" class="modal-content">
        <div ref="editorContainer" class="monaco-editor-container"></div>
      </div>
      <n-flex
          v-if="isLoadingFile"
          justify="center"
          align="center"
          style="height: 300px"
      >
          <n-spin size="large" />
          <n-text>加载中...</n-text>
      </n-flex>
      <template #footer>
        <n-flex justify="end">
          <n-button @click="closeEditorModal()" secondary type="error">关闭</n-button>
          <n-button @click="save()" type="primary">保存并关闭</n-button>
        </n-flex>
      </template>
    </n-modal>
    <FileMethodModal
      v-model:show="showFileMethodModal"
      :name="selectedFileName"
      :path="selectedFilePath"
      @openAsText="handleOpenAsText"
    />
</template>

<style scoped>
.n-card {
    width: 100%
}

.monaco-editor-container {
  height: 70vh
}
</style>