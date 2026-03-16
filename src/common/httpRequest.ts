import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios"
import Utils from "./utils"
import global from "../global"
import type { NodeConfig, UserUpdates } from "./Interface"
import Logging from "./logging"

export default class HttpRequest {
    private async _makeRequest(
        endpoint: string, 
        method: 'get' | 'post' = 'get', 
        data?: any, 
        needUserUUID: boolean = true,
        responseType?: 'blob'
    ): Promise<AxiosResponse<any, any>> {
        const utils: Utils = new Utils()
        const node: NodeConfig = global.getCurrentNode()
        const baseUrl: string = `http://${node?.host}:${node?.port}/api/`

        const cookie = utils.getCookie('auth_token')
        const url: string = baseUrl + endpoint
        const key: string = node?.key || ''

        // new Logging().info(key)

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

    // Auth related APIs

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

    // User related APIs

    async getCurrentUserInfo(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-current-user-info', 'get')
    }

    async checkPermission(priority: number): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/check-permission', 'post', {
            priority
        })
    }
    
    async checkUrlPermission(url: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/check-url-permission', 'post', {
            url
        })
    }

    async getUserByUuid(uuid: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-by-uuid', 'post', {
            uuid: uuid
        })
    }
    
    async getUserById(id: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-by-id', 'post', {
            id: id
        })
    }
    
    async getUserByName(name: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-by-name', 'post', {
            name: name
        })
    }
    
    async getUserByEmail(email: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-by-email', 'post', {
            email: email
        })
    }

    async getAllUsers(limit: number = 100, offset: number = 0): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-all-users', 'post', {
            limit,
            offset
        })
    }
    
    async addUser(username: string, password: string, email: string, enable: boolean, priority: number): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/add-user', 'post', {
            username,
            password,
            email,
            enable,
            priority
        })
    }

    async updateUser(id: string, updates: UserUpdates): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/update-user', 'post', {
            id,
            updates
        })
    }

    async deleteUser(id: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/delete-user', 'post', {
            id
        })
    }

    async enableUser(id: string, enable: number): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/enable-user', 'post', {
            id,
            enable
        })
    }

    async validateUser(username: string, password: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/validate-user', 'post', {
            username,
            password
        })
    }

    async checkPassword(username: string, password: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/check-password', 'post', {
            username,
            password
        })
    }

    async getUserStats(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/get-user-stats', 'get')
    }

    async updateUserPassword(id: string, password: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/update-user-password', 'post', {
            id,
            password
        })
    }

    async updateUserEmail(id: string, email: string): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/update-user-email', 'post', {
            id,
            email
        })
    }

    async updateUserPriority(id: string, priority: number): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('user/update-user-priority', 'post', {
            id,
            priority
        })
    }

    // System related APIs

    async getHardware(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/hardware', 'get')
    }

    async getMemoryLayout(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/memory-layout', 'get')
    }

    async getDiskLayout(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/disk-layout', 'get')
    }

    async getCpu(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/cpu', 'get')
    }

    async getGraphics(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/graphics', 'get')
    }

    async getSystemInfo(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/info', 'get')
    }

    async getNetworkStats(): Promise<AxiosResponse<any, any>> {
        return this._makeRequest('system/network', 'get')
    }

    // File related APIs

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

    // Deployment related APIs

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