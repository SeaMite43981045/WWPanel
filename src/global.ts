import type { NodeConfig } from "./common/Interface";
import NodeUtil from "./common/node";
import Config from "./common/config";

const nodeUtil: NodeUtil = new NodeUtil()
const config = new Config()

let currentNode: NodeConfig = await config.getConfig("server.current_node") || await nodeUtil.getDefaultNode()

class Global {
    getCurrentNode(): NodeConfig {
        return currentNode
    }
    async setCurrentNode(val: NodeConfig): Promise<void> {
        currentNode = val
        await this.saveCurrentNode()
    }
    async saveCurrentNode(): Promise<void> {
        await config.setConfig("server.current_node", currentNode)
    }
}

const global = new Global()

export default global
export { currentNode }