import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios"
import Utils from "./utils"
import global, { currentNode } from "../global"
import type { NodeConfig } from "./Interface"

const utils: Utils = new Utils()

const node: NodeConfig = global.getCurrentNode()
const baseUrl: string = `http://${node?.host}:${node?.port}/api/`

export default class HttpRequest {
    private async _makeRequest(
        endpoint: string, 
        method: 'get' | 'post' = 'get', 
        data?: any, 
        needUserUUID: boolean = true,
        responseType?: 'blob'
    ): Promise<AxiosResponse<any, any>> {
        const cookie = utils.getCookie('auth_token')
        const url: string = baseUrl + endpoint
        const key: string = node?.key || ''

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Api-Key': key,
            'Accept': '*/*'
        }

        if (cookie && needUserUUID) {
            headers['Authorization'] = `Bearer ${cookie}`
        }

        const requestConfig: AxiosRequestConfig = {
            method,
            url,
            headers,
            withCredentials: needUserUUID,
            data: data ? JSON.stringify(data) : undefined,
            responseType
        }

        return await axios(requestConfig)
    }

    async accessTest(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('node/access-test', 'get')
    }

    async login(username: string, password: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('auth/login', 'post', {
            username,
            password
        }, false)
    }

    async register(username: string, password: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('auth/register', 'post', {
            username,
            password,
            confirm_password: password
        }, false)
    }

    async getHardware(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/hardware', 'get')
    }

    async getSystemInfo(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/info', 'get')
    }

    async getNetworkStats(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/network', 'get')
    }

    async getDiskProperties(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-disk-properties', 'get')
    }

    async getDirectory(dirPath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-directory', 'post', {
            dirPath: dirPath.toString()
        })
    }

    async deleteFile(dirPath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/delete-file', 'post', {
            path: dirPath
        })
    }

    async getFileProperties(dirPath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-file-properties', 'post', {
            path: dirPath
        })
    }

    async getFileContent(dirPath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-file-content', 'post', {
            path: dirPath
        })
    }

    async writeFileContent(dirPath: string, content: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/write-file-content', 'post', {
            path: dirPath,
            content: content
        })
    }

    async getImageBase64(filePath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-image-base64', 'post', {
            filePath: filePath
        })
    }

    async renameFile(oldPath: string, newPath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/rename-file', 'post', {
            oldPath: oldPath,
            newPath: newPath
        })
    }

    async downloadFile(filePath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/download-file', 'post', {
            filePath: filePath
        }, true, 'blob')
    }

    async getAudioUrl(filePath: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('file/get-audio-url', 'post', {
            filePath: filePath
        })
    }

    async getEnvVersion(env: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/get-env-version', 'post', {
            "env": env
        })
    }

    async getEnvList(env: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/get-env-list', 'post', {
            "env": env
        })
    }

    async getEnvOptions(env: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/get-env-options', 'post', {
            "env": env
        })
    }

    async downloadEnv(env: string, version: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/download', 'post', {
            "env": env,
            "version": version
        })
    }

    async deploy_downloadQuery(taskId: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest(`deploy/download/query/${taskId}`, 'get')
    }

    async deploy_downloadQueryAll(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/download/all', 'get')
    }

    async installEnv(env: string, version: string, options: Array<string>): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/install', 'post', {
            "env": env,
            "version": version,
            "options": options
        })
    }

    async deploy_installQuery(taskId: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest(`deploy/install/query/${taskId}`, 'get')
    }

    async deploy_installQueryAll(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('deploy/install/all', 'get')
    }
}