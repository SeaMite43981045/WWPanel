import type { NodeConfig } from "./common/Interface";
import NodeUtil from "./common/node";

const nodeUtil: NodeUtil = new NodeUtil()

let currentNode: NodeConfig = await nodeUtil.getDefaultNode()

export default class Global {
    getCurrentNode(): NodeConfig {
        return currentNode
    }
    setCurrentNode(val: NodeConfig): void {
        currentNode = val
    }
}