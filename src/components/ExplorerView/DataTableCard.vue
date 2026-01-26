<script setup lang="ts">
import { pinyin } from 'pinyin-pro'
import {
  MoreHorizontal as MoreIcon,
  FolderOpen as OpenFolderIcon,
  FileText as OpenFileIcon,
  Settings as PropertiesIcon,
  Trash as DeleteIcon,
  TextCursorInput as RenameIcon,
  Download as DownloadIcon
} from 'lucide-vue-next'
import { useRouter, type Router } from 'vue-router'
import { computed, h, onMounted, ref, watch, type Component } from 'vue'
import { NButton, NEllipsis, NFlex, NIcon, NText, NDataTable, NScrollbar, useMessage, type InputInst, type MessageApi, NDropdown } from 'naive-ui'
import Utils from '../../common/utils'
import Logging from '../../common/logging'
import type { DirectoryResponse, DiskPropertiesResponse, ExplorerTableColumn, FileContentResponse } from '../../common/Interface'
import HttpRequest from '../../common/httpRequest'
import FileType from './FileType'
import { useModal } from 'naive-ui'
import { showPropertiesModal } from './PropsModalRenderer'
import FileMethodModal from './FileMethodModal.vue'
import FileTextEditor from './FileTextEditor.vue'
import FileImageViewer from './FileImageViewer.vue'
import AudioPlayer from './AudioPlayer.vue'

const httpRequest: HttpRequest = new HttpRequest()
const utils: Utils = new Utils()
const logging: Logging = new Logging()
const message: MessageApi = useMessage()
const router: Router = useRouter()
const modal = useModal()
const fileType: { [key: string]: { name: string, icon: Component } } = FileType.fileType

const error = ref<string | null>(null)
const isLoadingDirectory = ref<boolean>(false)
const currentPath = ref<string>('\\')
const inputInst = ref<InputInst | null>(null)
const isBreadcrumb = ref<boolean>(true)
const inputPath = ref<string>('')
const showFileMethodModal = ref(false)
const selectedFileName = ref('')
const selectedFilePath = ref('')

const showEditorModal = ref<boolean>(false)
const textEditorRef = ref<InstanceType<typeof FileTextEditor> | null>(null)

const showImageModal = ref<boolean>(false)
const imageUrl = ref<string>('')
const isLoadingImage = ref<boolean>(false)

const showAudioModal = ref<boolean>(false)
const audioUrl = ref<string>('')
const isLoadingAudio = ref<boolean>(false)

const showDeleteConfirm = ref(false)
const itemToDelete = ref<{path: string, name: string} | null>(null)

const showRenameModal = ref<boolean>(false)
const renameItem = ref<{path: string, name: string} | null>(null)
const newFileName = ref<string>('')
const isRenaming = ref<boolean>(false)

const typePriority: Record<string, number> = {
  '硬盘': 1,
  '文件夹': 2,
  '快捷方式': 3,
  '可执行文件': 4,
  '文件': 5,
  '未知': 6
}

const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico']
const audioExtensions = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'wma']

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

const handleDownload = async (filePath: string, fileName: string) => {
  try {
    message.info('开始下载...')
    const response = await httpRequest.downloadFile(filePath)
    
    const blob = new Blob([response.data])
    
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = fileName
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    window.URL.revokeObjectURL(downloadUrl)
    
    message.success('下载成功')
  } catch (error: any) {
    console.error('下载失败:', error)
    
    if (error.response?.status === 404) {
      message.error('文件不存在')
    } else if (error.response?.status === 403) {
      message.error('没有权限下载此文件')
    } else if (error.response?.status === 400) {
      message.error('无法下载文件夹')
    } else {
      message.error('下载失败: ' + (error.message || '未知错误'))
    }
  }
}

const createDropdownOptions = (row: any) => {
  const isFolder = row.typeText === '文件夹' || row.typeText === '硬盘'
  
  const options = [
    {
      label: () => h(NFlex, { align: 'center' }, {
        default: () => [
          h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
            default: () => h(isFolder ? OpenFolderIcon : OpenFileIcon)
          }),
          h('span', isFolder ? '打开' : '打开方式')
        ]
      }),
      key: 'open',
      props: {
        onClick: () => {
          if (isFolder) {
            changeCurrentPath(row.path)
          } else {
            selectedFileName.value = row.name
            selectedFilePath.value = row.path
            showFileMethodModal.value = true
          }
        }
      }
    }
  ]
  
  if (!isFolder) {
    options.push({
      label: () => h(NFlex, { align: 'center' }, {
        default: () => [
          h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
            default: () => h(DownloadIcon)
          }),
          h(NText, {}, { default: () => '下载' })
        ]
      }),
      key: 'download',
      props: {
        onClick: () => {
          handleDownload(row.path, row.name)
        }
      }
    })
  }
  
  options.push(
    {
      label: () => h(
        NFlex, { align: 'center' }, {
          default: () => [
            h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
              default: () => h(RenameIcon)
            }),
            h('span', '重命名')
          ]
        }
      ),
      key: 'rename',
      props: {
        onClick: () => {
          handleRenameClick(row)
        }
      }
    },
    {
      label: () => h(NFlex, { align: 'center' }, {
        default: () => [
          h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
            default: () => h(PropertiesIcon)
          }),
          h('span', '属性')
        ]
      }),
      key: 'properties',
      props: {
        onClick: async () => {
          await showPropertiesModal(modal, message, row.name, row.type, row.path)
        }
      }
    },
    {
      label: () => h(
        NFlex, { align: 'center' }, {
          default: () => [
            h(NIcon, { size: '16', style: 'margin-right: 8px;' , color: '#CF5F4E'}, {
              default: () => h(DeleteIcon)
            }),
            h(NText, { type: 'error' }, { default: () => '删除' })
          ]
        }
      ),
      key: 'delete',
      props: {
        onClick: () => {
          handleDeleteClick(row)
        }
      }
    }
  )
  
  return options
}

const createDiskDropdownOptions = (row: any) => {
  const isFolder = row.typeText === '文件夹' || row.typeText === '硬盘'
  
  return [
    {
      label: () => h(NFlex, { align: 'center' }, {
        default: () => [
          h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
            default: () => h(isFolder ? OpenFolderIcon : OpenFileIcon)
          }),
          h('span', isFolder ? '打开' : '打开方式')
        ]
      }),
      key: 'open',
      props: {
        onClick: () => {
          if (isFolder) {
            changeCurrentPath(row.path)
          } else {
            selectedFileName.value = row.name
            selectedFilePath.value = row.path
            showFileMethodModal.value = true
          }
        }
      }
    },
    {
      label: () => h(NFlex, { align: 'center' }, {
        default: () => [
          h(NIcon, { size: '16', style: 'margin-right: 8px;' }, {
            default: () => h(PropertiesIcon)
          }),
          h('span', '属性')
        ]
      }),
      key: 'properties',
      props: {
        onClick: async () => {
          await showPropertiesModal(modal, message, row.name, row.type, row.path)
        }
      }
    }
  ]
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
      return h(
        NButton,
        {
          text: true,
          type: row.typeText === '文件夹' || row.typeText === '硬盘' ? "info" : "default",
          tag: "a",
          onClick: () => {
            if (row.typeText === '文件夹' || row.typeText === '硬盘') {
              changeCurrentPath(row.path)
            } else {
              selectedFileName.value = row.name
              selectedFilePath.value = row.path
              showFileMethodModal.value = true
            }
          }
        },
        { default: () => row.name }
      )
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
    title: '操作',
    key: 'actions',
    width: 100,
    render: (row: any) => {
      return h(
        NDropdown,
        {
          trigger: 'click',
          options: row.typeText === '硬盘' ? createDiskDropdownOptions(row) : createDropdownOptions(row)
        },
        {
          default: () => h(
            NButton,
            {
              strong: true,
              tertiary: true,
              size: 'small',
              circle: true,
              renderIcon: () => {
                return h(
                  NIcon,
                  null,
                  {
                    default: () => h(MoreIcon)
                  }
                )
              }
            }
          )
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
          time = utils.parseTimeMs(properties.birthtimeMs)
          mtime = utils.parseTimeMs(properties.mtimeMs)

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

const isImageFile = (fileName: string): boolean => {
  const extension = fileName.split('.').pop()?.toLowerCase() || ''
  return imageExtensions.includes(extension)
}

const isAudioFile = (fileName: string): boolean => {
  const extension = fileName.split('.').pop()?.toLowerCase() || ''
  return audioExtensions.includes(extension)
}

async function handleOpenAsText(path: string) {
  try {
    console.log('Opening file as text:', path)
    
    if (textEditorRef.value) {
      textEditorRef.value.setLoading(true)
    }
    
    const res: FileContentResponse = (await httpRequest.getFileContent(path)).data
    
    if (textEditorRef.value) {
      textEditorRef.value.setContent(res.data.content)
      showEditorModal.value = true
    }
    
    console.log('File content loaded, showEditorModal set to:', showEditorModal.value)
  } catch (error) {
    console.error('Failed to open file as text:', error)
    message.error('打开文件失败')
  } finally {
    if (textEditorRef.value) {
      textEditorRef.value.setLoading(false)
    }
  }
}

async function handleOpenAsImage(path: string) {
  try {
    console.log('Opening file as image:', path)
    isLoadingImage.value = true
    
    const response = await httpRequest.getImageBase64(path)
    
    if (response.data && response.data.data) {
      imageUrl.value = response.data.data.dataUrl
      showImageModal.value = true
    } else {
      throw new Error('Invalid response format')
    }
    
    console.log('Image loaded, showImageModal set to:', showImageModal.value)
  } catch (error) {
    console.error('Failed to open file as image:', error)
    message.error('打开图片失败: ' + error)
  } finally {
    isLoadingImage.value = false
  }
}

async function handleOpenAsAudio(path: string) {
  try {
    console.log('Opening file as audio:', path)
    isLoadingAudio.value = true
    
    const response = await httpRequest.downloadFile(path)
    
    if (response.data) {
      const blob = new Blob([response.data], { type: 'audio/*' })
      audioUrl.value = URL.createObjectURL(blob)
      showAudioModal.value = true
    } else {
      throw new Error('Invalid audio data')
    }
    
    console.log('Audio loaded, showAudioModal set to:', showAudioModal.value)
  } catch (error) {
    console.error('Failed to open file as audio:', error)
    message.error('打开音频失败: ' + error)
  } finally {
    isLoadingAudio.value = false
  }
}

const handleSaveFile = async (filePath: string, content: string) => {
  try {
    await httpRequest.writeFileContent(filePath, content)
    message.success('文件保存成功')
    showEditorModal.value = false
  } catch (error) {
    console.error('Failed to save file:', error)
    message.error('文件保存失败')
  }
}

const handleDeleteClick = (row: any) => {
  itemToDelete.value = { path: row.path, name: row.name }
  showDeleteConfirm.value = true
}

const handleDeleteConfirm = async () => {
  if (!itemToDelete.value) return
  
  try {
    await httpRequest.deleteFile(itemToDelete.value.path)
    message.success('删除成功')
    await renderTable(currentPath.value, currentPath.value)
  } catch (error) {
    console.error('Failed to delete path:', error)
    message.error('删除失败')
  } finally {
    showDeleteConfirm.value = false
    itemToDelete.value = null
  }
}

const handleDeleteCancel = () => {
  showDeleteConfirm.value = false
  itemToDelete.value = null
}

const handleRenameClick = (row: any) => {
  renameItem.value = { path: row.path, name: row.name }
  newFileName.value = row.name
  showRenameModal.value = true
}

const handleRenameConfirm = async () => {
  if (!renameItem.value || !newFileName.value.trim()) return
  
  if (newFileName.value.trim() === renameItem.value.name) {
    message.warning('新文件名与原文件名相同')
    return
  }
  
  const invalidChars = /[<>:"/\\|?*]/g
  if (invalidChars.test(newFileName.value)) {
    message.error('文件名包含非法字符')
    return
  }
  
  try {
    isRenaming.value = true
    
    const oldPath = renameItem.value.path
    const oldPathParts = oldPath.split('\\')
    oldPathParts.pop()
    const newPath = oldPathParts.join('\\') + '\\' + newFileName.value.trim()
    
    await httpRequest.renameFile(oldPath, newPath)
    message.success('重命名成功')
    
    showRenameModal.value = false
    await renderTable(currentPath.value, currentPath.value)
    
  } catch (error: any) {
    console.error('Failed to rename file:', error)
    
    if (error.response?.status === 400) {
      message.error('文件名已存在或无效')
    } else if (error.response?.status === 404) {
      message.error('原文件不存在')
    } else {
      message.error('重命名失败: ' + (error.response?.data?.message || error.message))
    }
  } finally {
    isRenaming.value = false
    renameItem.value = null
    newFileName.value = ''
  }
}

const handleRenameCancel = () => {
  showRenameModal.value = false
  renameItem.value = null
  newFileName.value = ''
}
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
  
  <FileTextEditor
    ref="textEditorRef"
    v-model:show="showEditorModal"
    :file-path="selectedFilePath"
    :file-name="selectedFileName"
    @save="handleSaveFile"
  />
  
  <FileImageViewer
    v-model:show="showImageModal"
    :file-name="selectedFileName"
    :image-url="imageUrl"
    :is-loading="isLoadingImage"
  />
  
  <AudioPlayer
    v-model:show="showAudioModal"
    :file-name="selectedFileName"
    :audio-url="audioUrl"
    :is-loading="isLoadingAudio"
  />
  
  <FileMethodModal
    v-model:show="showFileMethodModal"
    :name="selectedFileName"
    :path="selectedFilePath"
    :is-image="isImageFile(selectedFileName)"
    :is-audio="isAudioFile(selectedFileName)"
    @openAsText="handleOpenAsText"
    @openAsImage="handleOpenAsImage"
    @openAsAudio="handleOpenAsAudio"
  />

  <n-modal
    v-model:show="showDeleteConfirm"
    preset="dialog"
    title="确认删除"
    positive-text="确认"
    negative-text="取消"
    @positive-click="handleDeleteConfirm"
    @negative-click="handleDeleteCancel"
  >
    <template #header>
      <n-text type="warning">你确定吗？</n-text>
    </template>
    <n-flex vertical>
      <n-text>确定要删除以下项目吗？此操作不可恢复。</n-text>
      <n-text strong>{{ itemToDelete?.name }}</n-text>
      <n-text depth="3" style="font-size: 12px">{{ itemToDelete?.path }}</n-text>
    </n-flex>
  </n-modal>

  <n-modal
    v-model:show="showRenameModal"
    preset="dialog"
    title="重命名"
    :positive-text="isRenaming ? '重命名中...' : '确定'"
    :negative-text="isRenaming ? '取消' : '取消'"
    :loading="isRenaming"
    @positive-click="handleRenameConfirm"
    @negative-click="handleRenameCancel"
    :positive-button-props="{
      type: 'primary',
      disabled: isRenaming
    }"
    :negative-button-props="{
      disabled: isRenaming
    }"
  >
    <template #header>
      <n-text type="primary">重命名文件</n-text>
    </template>
    <n-flex vertical>
      <n-text>原文件名：</n-text>
      <n-text strong>{{ renameItem?.name }}</n-text>
      <n-input
        v-model:value="newFileName"
        placeholder="请输入新文件名"
        :disabled="isRenaming"
        @keydown.enter="handleRenameConfirm"
        style="margin-top: 16px;"
      />
      <n-text depth="3" style="font-size: 12px; margin-top: 8px;">
        提示：文件名不能包含以下字符：&lt; &gt; : " / \ | ? *
      </n-text>
    </n-flex>
  </n-modal>
</template>

<style scoped>
.n-card {
    width: 100%
}
</style>