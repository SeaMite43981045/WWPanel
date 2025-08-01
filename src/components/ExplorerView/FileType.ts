import type { Component } from "vue"
import {
  HardDrive as DiskIcon,
  Folder as FolderIcon,
  Disc3 as IsoIcon,
  FileCog as DllIcon,
  File as FileIcon,
  FileSymlink as LinkIcon,
  AppWindow as AppIcon,
  FileText as TextDocumentIcon,
  FileArchive as ArchiveIcon,
  FileQuestionMark as UnknownIcon
} from 'lucide-vue-next'

const fileType: { [key: string]: { name: string, icon: Component } } = {
  disk: {
    name: "硬盘",
    icon: DiskIcon
  },
  directory: {
    name: "文件夹",
    icon: FolderIcon    
  },
  dll: {
    name: "应用程序扩展",
    icon: DllIcon
  },
  file: {
    name: "文件",
    icon: FileIcon
  },
  lnk: {
    name: "快捷方式",
    icon: LinkIcon
  },
  exe: {
    name: "可执行文件",
    icon: AppIcon
  },
  txt: {
    name: "文本文档",
    icon: TextDocumentIcon
  },
  log: {
    name: "日志",
    icon: TextDocumentIcon
  },
  img: {
    name: "磁盘映像文件",
    icon: IsoIcon
  },
  iso: {
    name: "光盘镜像文件",
    icon: IsoIcon
  },
  zip: {
    name: "zip 格式压缩包",
    icon: ArchiveIcon
  },
  json: {
    name: "json 配置文件",
    icon: TextDocumentIcon
  },
  yaml: {
    name: "Yaml 配置文件",
    icon: TextDocumentIcon
  },
  yml: {
    name: "Yaml 配置文件",
    icon: TextDocumentIcon
  },
  ini: {
    name: "初始化文件",
    icon: TextDocumentIcon
  },
  unknown: {
    name: "未知",
    icon: UnknownIcon
  }
}

export default {
    fileType
}