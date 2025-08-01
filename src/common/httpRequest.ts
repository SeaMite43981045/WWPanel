import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios"
import Cookies from 'universal-cookie'
import Logging from "./logging"
import Global from "../global"

const logging: Logging = new Logging()
const cookies: Cookies = new Cookies()
const global: Global = new Global()

const currentNode = global.getCurrentNode()

const baseUrl: string = `http://${currentNode.host}:${currentNode.port}/api/`

export default class HttpRequest {
    async login(username: string, password: string): Promise<AxiosResponse<any, any>> {
        logging.debug(JSON.stringify(currentNode))
        const url: string = baseUrl + 'auth/login'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "username": `${username}`,
            "password": `${password}`
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*'
            },
            data : data
        }

        const req = await axios(requestConfig)
        return req
    }

    async register(username: string, password: string): Promise<AxiosResponse<any, any>> {
        logging.debug(JSON.stringify(currentNode))
        const url: string = baseUrl + 'auth/register'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "username": `${username}`,
            "password": `${password}`,
            "confirm_password": `${password}`
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*'
            },
            data : data
        }

        const req = await axios(requestConfig)
        return req
    }

    async getHardware(): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'system/hardware'
        const key: string = currentNode.key as string

        const requestConfig: AxiosRequestConfig = {
            method: 'get',
            url: `${url}`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            }
        }

        const req = await axios(requestConfig)
        return req
    }
    
    async getSystemInfo(): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'system/info'
        const key: string = currentNode.key as string

        const requestConfig: AxiosRequestConfig = {
            method: 'get',
            url: `${url}`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            }
        }

        const req = await axios(requestConfig)
        return req
    }

    async getNetworkStats(): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'system/network'
        const key: string = currentNode.key as string

        const requestConfig: AxiosRequestConfig = {
            method: 'get',
            url: `${url}`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            }
        }

        const req = await axios(requestConfig)
        return req
    }
    
    async getDiskProperties(): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'file/get-disk-properties'
        const key: string = currentNode.key as string

        const requestConfig: AxiosRequestConfig = {
            method: 'get',
            url: `${url}`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            }
        }

        const req = await axios(requestConfig)
        return req
    }

    async getDirectory(dirPath: string): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'file/get-directory'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "dirPath": dirPath.toString()
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            },
            data: data
        }

        const req = await axios(requestConfig)
        return req
    }

    async getFileProperties(dirPath: string): Promise<AxiosResponse<any, any>> {
        logging.info(dirPath)
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'file/get-file-properties'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "path": `${dirPath}`
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            },
            data : data
        }

        const req = await axios(requestConfig)
        return req
    }

    async getFileContent(dirPath: string): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'file/get-file-content'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "path": `${dirPath}`
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            },
            data : data
        }

        const req = await axios(requestConfig)
        return req
    }

    async writeFileContent(dirPath: string, content: string): Promise<AxiosResponse<any, any>> {
        const cookie = cookies.get('uuid')

        const url: string = baseUrl + 'file/write-file-content'
        const key: string = currentNode.key as string

        const data = JSON.stringify({
            "path": `${dirPath}`,
            "content": `${content}`
        })

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
            headers: { 
                'Content-Type': 'application/json', 
                'Authorization': `${key}`, 
                'Accept': '*/*',
                'UserUUID': `${cookie}`
            },
            data : data
        }

        const req = await axios(requestConfig)
        return req
    }
}