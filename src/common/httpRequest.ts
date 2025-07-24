import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios"
import Cookies from 'universal-cookie'
import NodeUtil from "./node"
import Logging from "./logging"

const nodeUtil: NodeUtil = new NodeUtil()
const logging: Logging = new Logging()
const cookies: Cookies = new Cookies()
const defaultNode = await nodeUtil.getDefaultNode()

const baseUrl: string = `http://${defaultNode.host}:${defaultNode.port}/api/`

export default class HttpRequest {
    async login(username: string, password: string): Promise<AxiosResponse<any, any>> {
        logging.debug(JSON.stringify(defaultNode))
        const url: string = baseUrl + 'auth/login'
        const key: string = defaultNode.key as string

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
        logging.debug(JSON.stringify(defaultNode))
        const url: string = baseUrl + 'auth/register'
        const key: string = defaultNode.key as string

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
        const key: string = defaultNode.key as string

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
        const key: string = defaultNode.key as string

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
        const key: string = defaultNode.key as string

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
        const key: string = defaultNode.key as string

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
        const key: string = defaultNode.key as string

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
}