import axios, { type AxiosRequestConfig } from "axios"
import Logging from "./logging";

const logging = new Logging()

export interface ConfigResponse {
    status: number,
    message: string,
    data: {
        result: any
    }
}

export default class Config {

    async getConfig(key: string, def: any | undefined = undefined): Promise<any> {
        const config: AxiosRequestConfig = {
            url: 'http://127.0.0.1:23792/api/config/get-config',
            method: 'post',
            headers: {
                'Content-Type': 'application/json',
                'Accept': '*/*',
            }
        }
        const rawData = JSON.stringify({
                "key": key,
                "def": def
            })
        const response = await axios.post('http://127.0.0.1:23792/api/config/get-config', rawData, config)
        
        const responseData: ConfigResponse = response.data;
        logging.debug(JSON.stringify(responseData.data.result));
        return responseData.data.result;
    }

    async setConfig(key: string, val: any): Promise<any> {
        const config: AxiosRequestConfig = {
            url: 'http://127.0.0.1:23792/api/config/get-config',
            method: 'post',
            headers: {
                'Content-Type': 'application/json',
                'Accept': '*/*',
            }
        }
        const rawData = JSON.stringify({
                "key": key,
                "val": val
            })
        const response = await axios.post('http://127.0.0.1:23792/api/config/set-config', rawData, config)
        const responseData: ConfigResponse = response.data;
        logging.debug(JSON.stringify(responseData.data.result));
        return responseData.data.result;
    }
}