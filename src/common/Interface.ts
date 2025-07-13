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