export default interface ResponseData {
    status: number,
    message: String,
    data: {
        has_key: boolean
        errors: {
            general: any
        }
        token: string
    }
}

export interface NodeConfig {
    name: string,
    host: string,
    port: number,
    key: string
}

export interface UserUpdates {
  username?: string;
  password?: string;
  email?: string;
  priority?: number;
  enable?: 0 | 1;
}

export interface AllUsersResponse {
    status: number,
    message: string,
    data: {
        users: [
            {
                id: number,
                username: string,
                uuid: string,
                priority: number,
                email: string,
                enable: number,
                created_at: string
            }
        ],
        pagination: {
            total: number,
            enabled: number,
            limit: number,
            offset: number
        }
    }
}

export interface AllUser {
    id: number,
    username: string,
    uuid: string,
    priority: number,
    email: string,
    enable: number,
    created_at: string
}

export interface AllUsersPagination {
    total: number,
    enabled: number,
    limit: number,
    offset: number
}

export interface SystemHardwareResponse {
    status: number,
    message: string,
    data: {
        cpu: {
            info: {
                model: string,
                speed: number,
                times: {
                    user: number;
                    nice: number;
                    sys: number;
                    idle: number;
                    irq: number;
                }
            },
            resources: {
                idle: number,
                total: number,
                usage: number
            }
        },
        memory: {
            resources: {
                total: string,
                free: string,
                usage: number,
                percent: number
            }
        }
    }
}

export interface SystemMemoryLayoutResponse {
    status: number,
    message: string,
    data: {
        memory_number: number,
        memory_layout: [
            {
                size: number,
                bank: string,
                type: string,
                ecc: boolean,
                clockSpeed: number,
                formFactor: string,
                manufacturer: string,
                partNum: string,
                serialNum: string,
                voltageConfigured: number,
                voltageMin: number,
                voltageMax: number
            }
        ]
    }
}

export interface SystemCpuResponse {
    status: number,
    message: string,
    data: {
        amount: number,
        cpu: {
            manufacturer: string,
            brand: string,
            vendor: string,
            family: string,
            model: string,
            stepping: string,
            revision: string,
            voltage: string,
            speed: number,
            speedMin: number,
            speedMax: number,
            governor: string,
            cores: number,
            physicalCores: number,
            performanceCores: number,
            efficiencyCores: number,
            processors: number,
            socket: string,
            flags: string,
            virtualization: boolean,
            cache: {
                l1d: number,
                l1i: number,
                l2: number,
                l3: number
            }
        }
    }
}

export interface SystemGpuResponse {
    status: number,
    message: string,
    data: {
        controllers: [
            {
                vendor: string,
                model: string,
                bus: string,
                vram: number,
                vramDynamic: boolean,
                subDeviceId: string
            }
        ],
        displays: [
            {
                vendor: string,
                model: string,
                deviceName: string,
                main: boolean,
                builtin: boolean,
                connection: string,
                resolutionX: number,
                resolutionY: number,
                sizeX: number,
                sizeY: number,
                pixelDepth: number,
                currentResX: number,
                currentResY: number,
                positionX: number,
                positionY: number,
                currentRefreshRate: number
            }
        ]
    }
}

export interface SystemDiskLayoutResponse {
    status: number,
    message: string,
    data: {
        disk_number: number,
        disk_layout: [
            {
                device: string,
                type: string,
                name: string,
                vendor: string,
                size: number,
                bytesPerSector: number,
                totalCylinders: number,
                totalHeads: number,
                totalSectors: number,
                totalTracks: number,
                tracksPerCylinder: number,
                sectorsPerTrack: number,
                firmwareRevision: string,
                serialNum: string,
                interfaceType: string,
                smartStatus: string,
                temperature: null | number
            }
        ]
    }
}

export interface SystemInfoResponse {
    status: number,
    message: string,
    data: {
        info: {
            platform: NodeJS.Platform,
            os: string,
            type: string,
            uptime: number,
            machine: string
        }
    }
}

export interface NetworkStatsResponse {
    status: number,
    message: string,
    data: {
        data: [
            {
                rx_speed: number,
                tx_speed: number,
                rx_speed_mbps: number,
                tx_speed_mbps: number,
                rx_bytes: number,
                tx_bytes: number,
                rx_packets: number,
                tx_packets: number,
                total_rx_bytes: number,
                total_tx_bytes: number
            }
        ]
    }
}

export interface DiskPropertiesResponse {
    status: number,
    message: string,
    data: {
        data: [
            {
                name: string,
                identifier: string,
                type: string,
                fsType: string,
                mount: string,
                size: string,
                physical: string,
                uuid: string,
                label: string,
                model: string,
                serial: string,
                removable: boolean,
                protocol: string,
                group: string,
                device: string
            }
        ]
    }
}

export interface DiskProperty {
    name: string,
    identifier: string,
    type: string,
    fsType: string,
    mount: string,
    size: string,
    physical: string,
    uuid: string,
    label: string,
    model: string,
    serial: string,
    removable: boolean,
    protocol: string,
    group: string,
    device: string
}

export interface ExplorerTableColumn {
    path: string,
    name: string,
    type: string,
    typeText: string,
    size: string,
    time: string,
    mtime: string
}

export interface DirectoryResponse {
    status: number,
    message: string,
    data: {
        errors: {},
        files: [
            {
                name: string,
                path: string,
                dir: boolean,
                size: number,
                mtimeMs: number,
                birthtimeMs: number
            }
        ]
    }
}

export interface PathProperties {
    name: string,
    path: string,
    dir: boolean,
    size: number,
    mtimeMs: number,
    birthtimeMs: number
}

export interface FilePropertiesResponse {
    status: number,
    message: string,
    data: {
        errors: {},
        fileStats: {
            atimeMs: number,
            mtimeMs: number,
            ctimeMs: number,
            birthtimeMS: number,
            uid: number,
            gid: number,
            blocks: number,
            size: number,
            isDirectory: boolean,
            isFile: boolean
        }
    }
}

export interface FileContentResponse {
    status: number,
    message: string,
    data: {
        errors: {},
        content: string
    }
}

export interface DownloadTask {
    id?: string,
    taskId?: string,
    version: string,
    type: 'java' | 'nodejs' | 'python' | 'git',
    status: 'pending' | 'downloading' | 'completed' | 'failed',
    progress: number,
    totalSize: number,
    downloadedSize: number,
    startTime: number,
    endTime: number | null
    filePath: string
    error: string | null
}

export interface InstallTask {
    taskId: string,
    version: string,
    type: 'java' | 'nodejs' | 'python' | 'git',
    status: 'installing' | 'completed' | 'failed',
    startTime: number,
    elapsedTime: number,
    error: string | null
}

export interface InstallOption {
    require: [
        ...InstallOptionEntry[]
    ],
    default: [
        ...InstallOptionEntry[]
    ],
    custom: [
        ...InstallOptionEntry[]
    ]
}

export interface InstallOptionEntry {
    name: string,
    description: string,
    type: "Input" | "Radio"
    prompt: string,
    choices?: {
        label: string, value: string
    }[],
    default?: string
}