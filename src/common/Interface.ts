export default interface ResponseData {
    status: number,
    message: String,
    data: {
        has_key: boolean
        errors: {
            general: any
        }
    }
}

export interface NodeConfig {
    name: String,
    host: String,
    port: number,
    key: String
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