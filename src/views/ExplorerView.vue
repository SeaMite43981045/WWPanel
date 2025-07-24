<script setup lang="ts">
import { computed, h, watch } from 'vue'
import {
    type MessageApi,
    NLayout,
    NCard,
    NBreadcrumb,
    NBreadcrumbItem,
    NEllipsis,
    NDataTable,
    NScrollbar,
    NButton,
    NText,
    NFlex,
    NSpin,
    NInput,
    type InputInst
} from 'naive-ui'
import { ref, onMounted } from 'vue'
import HttpRequest from '../common/httpRequest'
import type { DirectoryResponse, DiskPropertiesResponse, ExplorerTableColumn } from '../common/Interface'
import Logging from '../common/logging'
import { useMessage } from 'naive-ui'
import { useRouter, type Router } from 'vue-router'
import Utils from '../common/utils'
import { pinyin } from 'pinyin-pro';

const httpRequest: HttpRequest = new HttpRequest()
const logging: Logging = new Logging()
const message: MessageApi = useMessage()
const router: Router = useRouter()
const utils: Utils = new Utils()

const currentPath = ref<string>('\\')
const error = ref<string | null>(null)
const isLoading = ref<boolean>(false)
const isBreadcrumb = ref<boolean>(true)

const inputInst = ref<InputInst | null>(null)
const inputPath = ref<string>('')

const pathType: { [key: string]: string } = {
  disk: "硬盘",
  directory: "文件夹",
  dll: "应用程序扩展",
  file: "文件",
  lnk: "快捷方式",
  exe: "可执行文件",
  txt: "文本文档",
  log: "日志",
  zip: "zip 格式压缩包",
  json: "json 配置文件",
  yaml: "Yaml 配置文件",
  yml: "Yaml 配置文件",
  ini: "初始化文件",
  unknown: "未知"
}

const typePriority: Record<string, number> = {
  '硬盘': 1,
  '文件夹': 2,
  '快捷方式': 3,
  '可执行文件': 4,
  '文件': 5,
  '未知': 6
};

const containsChinese = (str: string): boolean => {
  return /[\u4e00-\u9fa5]/.test(str);
};

const getSortKey = (str: string): string => {
  if (containsChinese(str)) {
    return pinyin(str, { pattern: 'first', toneType: 'none' }).toUpperCase();
  }
  return str.toLowerCase();
};

const processData = (data: ExplorerTableColumn[]): ExplorerTableColumn[] => {
  const grouped: Record<string, ExplorerTableColumn[]> = {};
  
  data.forEach(item => {
    const type = item.type;
    if (!grouped[type]) {
      grouped[type] = [];
    }
    grouped[type].push(item);
  });
  
  Object.keys(grouped).forEach(type => {
    grouped[type].sort((a, b) => {
      const pathCompare = a.path.localeCompare(b.path, 'zh-CN');
      if (pathCompare !== 0) return pathCompare;
      
      const aIsChinese = containsChinese(a.name);
      const bIsChinese = containsChinese(b.name);
      
      if (aIsChinese && !bIsChinese) return -1;
      if (!aIsChinese && bIsChinese) return 1;
      
      return getSortKey(a.name).localeCompare(getSortKey(b.name), 'zh-CN');
    });
  });
  
  return Object.keys(grouped)
    .sort((a, b) => (typePriority[a] || 99) - (typePriority[b] || 99))
    .flatMap(type => grouped[type]);
};

const columns = [
  {
    title: '名称',
    key: 'name',
    sorter: {
      compare: (row1: any, row2: any) => row1.name.localeCompare(row2.name, 'zh-Hans-CN', { sensitivity: 'accent' }),
      multiple: 1
    },
    render(row: any) {
      if (row.type == '文件夹' || row.type == '硬盘') {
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
          NText,
          {
            text: true,
            type: "default",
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
    key: 'type',
    sorter: (row1: any, row2: any) => row1.type.localeCompare(row2.type, 'zh-Hans-CN', { sensitivity: 'accent' })
  },
  {
    title: '大小',
    key: 'size',
    sorter: {
      compare: (a: any, b: any) => Number(a.size.split(" ")[0]) - Number(b.size.split(" ")[0]),
      multiple: 1
    }
  },
  {
    title: '创建日期',
    key: 'time',
    sorter: {
      compare: (a: any, b: any) => {
        const atime = new Date(a.time).getTime()
        const btime = new Date(b.time).getTime()

        logging.info(a.time)
        logging.info(b.time)

        logging.info(atime)
        logging.info(btime)

        return a - b
      },
      multiple: 1
    }
  },
  {
    title: '修改时间',
    key: 'mtime',
    sorter: {
      compare: (a: any, b: any) => a.mtime - b.mtime,
      multiple: 1
    }
  }
]

const tableData = ref<Array<ExplorerTableColumn>>([])

const renderTable = async (_val: string, __val: string) => {
  tableData.value = []
  logging.debug(currentPath.value)
  if (currentPath.value === '\\') {
    try {
      isLoading.value = true
      const res = await httpRequest.getDiskProperties()
      isLoading.value = false
      if (res.status === 200) {
        const data: DiskPropertiesResponse = res.data
        const rawData: ExplorerTableColumn[] = [];
        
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

          rawData.push({ path: path, name: properties.label, type: pathType[properties.type], size: sizeText, time: '', mtime: '' })
        }
        
        tableData.value = processData(rawData);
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
      isLoading.value = true
      const res = await httpRequest.getDirectory(currentPath.value)
      isLoading.value = false
      if (res.status == 200) {
        const data: DirectoryResponse = res.data
        const rawData: ExplorerTableColumn[] = [];

        for (let properties of data.data.files) {
          let type: string = ''
          let name: string = properties.name
          let size: number = properties.size / 1024 / 1024
          let sizeText: string = size.toFixed(2) + ' KB'
          let time: string = ''
          let mtime: string = ''

          // File Type
          if (properties.dir) {
            type = pathType['directory']
          } else {
            const list = name.split('.')
            if (list.length == 1) {
              type = pathType['file']
            } else if (list.length == 0) {
              type = pathType['unknown']
            } else {
              const ext: string = list.at(-1)?.toLowerCase() ?? ''
              if (ext in pathType) {
                type = pathType[ext]
              } else {
                type = ext
              }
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

          rawData.push({ path: properties.path, name: name, type: type, size: sizeText, time: time, mtime: mtime})
        }
        
        tableData.value = processData(rawData);
      }
    } catch (err: any) {
      isLoading.value = false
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

function changeCurrentPath(target: string) {
  logging.info(target)
  currentPath.value = target
}

function switchNavInput() {
  inputPath.value = currentPath.value
  isBreadcrumb.value = false

  inputInst.value?.select()
}

function switchNavBread() {
  logging.info("inputPath: " + inputPath.value)
  isBreadcrumb.value = true
  currentPath.value = inputPath.value
}

const breadcrumbItems = computed(() => {
  const path = currentPath.value;
  
  if (path === '\\') {
    return [{ name: '此电脑', path: '\\' }];
  }

  const parts = path.split('\\').filter(p => p !== '');
  const items = [];
  let accumulatedPath = '';

  items.push({ name: '此电脑', path: '\\' });

  for (let i = 0; i < parts.length; i++) {
    if (i === 0 && parts[i].endsWith(':')) {
      accumulatedPath = `${parts[i]}\\`;
    } 
    else {
      accumulatedPath += `${parts[i]}\\`;
    }
    
    items.push({
      name: parts[i],
      path: accumulatedPath
    });
  }

  return items;
});

onMounted(async () => {
  logging.debug(currentPath.value)
  await renderTable('\\', '\\')
})

watch(currentPath,
  async (_val, __val) => {
    await renderTable(_val, __val)
  }
)
</script>

<template>
  <n-layout class="home-container">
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
        <n-scrollbar style="max-height: 80vh;">
          <n-data-table
            v-if="!isLoading"
            :columns="columns"
            :data="tableData"
          />
          <n-flex
            v-if="isLoading"
            justify="center"
            align="center"
            style="height: 300px;"
          >
            <n-spin size="large" />
            <n-text>加载中...</n-text>
          </n-flex>
        </n-scrollbar>
      </n-flex>
    </n-card>
  </n-layout>
</template>

<style scoped>
.home-container {
    min-height: 100vh;
    padding: 64px 160px;
    transition: 500ms;
}

.n-card {
    width: 100%;
}


@media (max-width: 2400px) {
  .home-container {
    padding: 64px 160px;
    transition: 500ms;
  }
}

@media (max-width: 1600px) {
  .home-container {
    padding: 32px 80px;
    transition: 500ms;
  }
}

@media (max-width: 860px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}

@media (max-width: 480px) {
  .home-container {
    padding: 20px 20px;
    transition: 500ms;
  }
}
</style>