import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios"
import cookies, { type VueCookies } from 'vue-cookies'
import NodeUtil from "./node"
import Logging from "./logging"

const nodeUtil: NodeUtil = new NodeUtil()
const logging: Logging = new Logging()
const vueCookies: VueCookies = cookies.VueCookies

export interface SysemHardwareResponse {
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
                used: number,
                percet: string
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

export default class HttpRequest {
    async login(username: string, password: string): Promise<AxiosResponse<any, any>> {
        const defaultNode = await nodeUtil.getDefaultNode()
        logging.debug(JSON.stringify(defaultNode))
        const url: string = `http://${defaultNode.host}:${defaultNode.port}/api/auth/login`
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
        const defaultNode = await nodeUtil.getDefaultNode()
        logging.info(JSON.stringify(defaultNode))
        const url: string = `http://${defaultNode.host}:${defaultNode.port}/api/auth/register`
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

    async getCpu(): Promise<AxiosResponse<any, any>> {
        const cookie = window.Cookies.get('uuid') as string
        const defaultNode = await nodeUtil.getDefaultNode()

        const url: string = `http://${defaultNode.host}:${defaultNode.port}/api/system/hardware`
        const key: string = defaultNode.key as string

        const requestConfig: AxiosRequestConfig = {
            method: 'post',
            url: `${url}`,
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
}