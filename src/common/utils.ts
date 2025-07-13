import crypto from 'crypto'
import Config from './config'
import type { NodeConfig } from './Interface';

const config: Config = new Config()

export default class Utils {
    generateSecureRandomKey(len: number): string {
        const array = new Uint8Array(len);
        crypto.getRandomValues(array);
        let hexString = '';
        for (let i = 0; i < array.length; i++) {
            hexString += array[i].toString(16).padStart(2, '0');
        }
        return hexString;
    }
    getNode(name: string): NodeConfig | undefined {
        const nodes: Array<NodeConfig> = config.getConfig("server.node", {})

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i]
            
            if (node.name == name) {
                return node
            }
        }
    }
}