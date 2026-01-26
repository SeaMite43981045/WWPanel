import {
    NFlex,
    NIcon,
    NStatistic
} from "naive-ui"
import { type MessageApi } from "naive-ui"
import type { FilePropertiesResponse } from "../../common/Interface"
import type { ModalApiInjection } from "naive-ui/es/modal/src/ModalProvider"
import Utils from "../../common/utils"
import HttpRequest from "../../common/httpRequest"
import { h, type Component } from "vue"
import FileType from "./FileType"
import {
  FileQuestionMark as UnknownIcon
} from 'lucide-vue-next'
import Logging from "../../common/logging"

const logging: Logging = new Logging()
const utils: Utils = new Utils()
const httpRequest: HttpRequest = new HttpRequest()
const fileType: { [key: string]: { name: string, icon: Component } } = FileType.fileType

async function showPropertiesModal(
  modal: ModalApiInjection,
  message: MessageApi,
  name: string,
  type: string,
  path: string
) {
  let props: FilePropertiesResponse | null = null
  try {
    props = (await httpRequest.getFileProperties(path)).data
  } catch (err: any) {
    if (err.status == 404) {
      message.error('无法访问该文件的属性！')
    } else {
      message.error('获取文件属性失败: ' + (err.message || '未知错误'))
    }
    return
  }
  const m = modal.create({
    title: `${name} - 文件属性`,
    preset: 'card',
    type: 'info',
    maskClosable: false,
    draggable: true,
    positiveText: '保存',
    negativeText: '关闭',
    onNegativeClick: () => {
      m.destroy()
    },
    style: {
      width: '520px'
    },
    content: () => {
      return h(
        NFlex,
        {
          justify: 'start',
          vertical: true
        },
        () => {
          return [
            h(
              NIcon,
              {
                size: '32',
                style: 'margin-bottom: 16px'
              },
              {
                default: () => {
                  if (type in fileType) {
                    return h(fileType[type].icon)
                  } else {
                    return h(UnknownIcon)
                  }
                }
              }
            ),
            h(
              NStatistic,
              {
                label: '文件类型',
              },
              () => {
                if (type in fileType) {
                  return fileType[type].name
                } else {
                  return type
                }
              }
            ),
            h(
              NStatistic,
              {
                label: '大小',
              },
              () => {
                let fileSize: number = props?.data.fileStats.size || 0
                let fileSizeText: string = ''
                logging.debug(fileSize)

                fileSizeText = `${fileSize} B`
                if (fileSize >= 1024) {
                  fileSize = Number((fileSize / 1024).toFixed(2))
                  fileSizeText = `${fileSize} KB`
                }
                if (fileSize >= 1024) {
                  fileSize = Number((fileSize / 1024).toFixed(2))
                  fileSizeText = `${fileSize} MB`
                }
                if (fileSize >= 1024) {
                  fileSize = Number((fileSize / 1024).toFixed(2))
                  fileSizeText = `${fileSize} GB`
                }
                if (fileSize >= 1024) {
                  fileSize = Number((fileSize / 1024).toFixed(2))
                  fileSizeText = `${fileSize} TB`
                }
                if (fileSize >= 1024) {
                  fileSize = Number((fileSize / 1024).toFixed(2))
                  fileSizeText = `${fileSize} PB`
                }

                return fileSizeText
              }
            ),
            h(
              NStatistic,
              {
                label: '创建时间',
              },
              () => `${utils.parseTimeMs(props?.data.fileStats.birthtimeMS || 0)}`
            ),
            h(
              NStatistic,
              {
                label: '修改时间',
              },
              () => `${utils.parseTimeMs(props?.data.fileStats.mtimeMs || 0)}`
            )
          ]
        }
      )
    }
  })
}

export { showPropertiesModal }