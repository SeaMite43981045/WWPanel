import type { AxiosRequestConfig } from "axios"
import type { NodeConfig } from "./Interface"
import Config from "./config.ts"
import Logging from "./logging.ts"
import axios from "axios"

const config = new Config()
const logging = new Logging()

export default class NodeUtil {
    async getNode(name: String): Promise<NodeConfig | undefined> {
        const nodes: Array<NodeConfig> = await config.getConfig("server.node", {})

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i]
            
            if (node.name == name) {
                return node
            }
        }
    }
    
    async getNodes(): Promise<NodeConfig[] | undefined> {
        const nodes: NodeConfig[] = await config.getConfig("server.node", {})

        return nodes
    }

    async getDefaultNode(): Promise<NodeConfig> {
        const nodes: NodeConfig[] = await config.getConfig("server.node")
        let defaultNode: NodeConfig = {
            name: "",
            host: "",
            port: 0,
            key: ""
        }

        logging.debug("1 " + JSON.stringify(nodes))
        logging.debug("2 " + JSON.stringify(await config.getConfig("server.node")))

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i]
            if (node.name === "default") {
                defaultNode = node
                break;
            }
        }
        return defaultNode
    }

    async addNode(newNode: NodeConfig): Promise<void> {
        const nodes: NodeConfig[] = await config.getConfig("server.node", {})
        nodes.push(newNode)
        config.setConfig("server.node", nodes)
    }

    async deleteNode(name: string): Promise<void> {
        let nodes: NodeConfig[] = await config.getConfig("server.node", {})
        nodes = nodes.filter((node) => {
            return node.name !== name
        })
        config.setConfig("server.node", nodes)
    }

    async modifyNode(oldName: string, newNode: NodeConfig): Promise<void> {
        let nodes: NodeConfig[] = await config.getConfig("server.node", {})
        nodes = nodes.filter((node) => {
            return node.name !== oldName
        })
        nodes.push(newNode)
        config.setConfig("server.node", nodes)
    }

    async isNodeOnline(name: String): Promise<boolean> {
        const node = await this.getNode(name)
        const requestConfig: AxiosRequestConfig = {
            method: 'get',
            url: `http://${node?.host}:${node?.port}/api/node/status`,
            withCredentials: true,
            headers: { 
                'Content-Type': 'application/json', 
                'Accept': '*/*',
            },
            timeout: 1000
        }

        const res = await axios(requestConfig)

        if (res.status == 200) {
            return true
        } else {
            return false
        }
    }
}