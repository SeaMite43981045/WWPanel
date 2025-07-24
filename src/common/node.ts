import type { NodeConfig } from "./Interface"
import Config from "./config.ts"
import Logging from "./logging.ts"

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
}