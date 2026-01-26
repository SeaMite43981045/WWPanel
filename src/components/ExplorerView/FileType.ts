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
  FileImage as ImageIcon,
  FileQuestionMark as UnknownIcon,
  FileMusic as AudioIcon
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
  jpg: {
    name: "图像文件",
    icon: ImageIcon
  },
  jpeg: {
    name: "图像文件",
    icon: ImageIcon
  },
  png: {
    name: "图像文件",
    icon: ImageIcon
  },
  gif: {
    name: "图像文件",
    icon: ImageIcon
  },
  bmp: {
    name: "图像文件",
    icon: ImageIcon
  },
  webp: {
    name: "图像文件",
    icon: ImageIcon
  },
  svg: {
    name: "图像文件",
    icon: ImageIcon
  },
  ico: {
    name: "图标文件",
    icon: ImageIcon
  },
  mp3: {
    name: "音频文件",
    icon: AudioIcon
  },
  wav: {
    name: "音频文件",
    icon: AudioIcon
  },
  ogg: {
    name: "音频文件",
    icon: AudioIcon
  },
  flac: {
    name: "音频文件",
    icon: AudioIcon
  },
  m4a: {
    name: "音频文件",
    icon: AudioIcon
  },
  aac: {
    name: "音频文件",
    icon: AudioIcon
  },
  wma: {
    name: "音频文件",
    icon: AudioIcon
  },
  unknown: {
    name: "未知",
    icon: UnknownIcon
  }
}

export default {
    fileType
}