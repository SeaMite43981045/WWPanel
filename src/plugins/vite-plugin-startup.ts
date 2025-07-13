import type { Plugin } from 'vite'

// import axios from 'axios'
// import type ResponseData from '../src/common/ResponseData.ts'
import Logging, { LoggingLevel } from '../common/logging.ts'
import Config from '../common/config.ts'
import type { NodeConfig } from '../common/Interface.ts'
import type ResponseData from '../common/Interface.ts'
import axios from 'axios'
import Utils from '../common/utils.ts'

const logging: Logging = new Logging()
const config: Config = new Config()
const utils: Utils = new Utils()

logging.setListenedLevel(LoggingLevel.debug)
config.initConfig()

const nodes: Array<NodeConfig> = config.getConfig("server.node");
let defaultNode: NodeConfig;


if (!nodes) {
  defaultNode = {
    name: "default",
    host: "localhost",
    port: 23794,
    key: ""
  }
} else {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node["name"] == "default") {
      defaultNode = node
    }
  }
}

export default function startup(): Plugin {
    return {
        name: 'startup',
        configureServer(server) {
          server.config.server.host = config.getConfig("server.front.host", "localhost")
          server.config.server.port = config.getConfig("server.front.port", 23793)

          server.httpServer?.once('listening', () => {
            const reqStatusConfig = {
                method: 'get',
                url: `http://${defaultNode.host}:${defaultNode.port}/api/node/status`,
                headers: { 
                    'Content-Type': 'application/json', 
                    'Accept': '*/*', 
                }
            }
            axios(reqStatusConfig)
            .then(function (response) {
              const data: ResponseData = response.data

              if (!data.data.has_key) {
                logging.info("First connect to the backend server, initialization...")
                
                const key: string = utils.generateSecureRandomKey(24)

                const reqSetConfig = {
                    method: 'post',
                    url: `http://${defaultNode.host}:${defaultNode.port}/api/node/set-key`,
                    headers: { 
                        'Content-Type': 'application/json', 
                        'Accept': '*/*', 
                    },
                    data: {
                      'key': key
                    }
                }

                axios(reqSetConfig)
                .then(function (response) {
                  const setData: ResponseData = response.data

                  if (setData.status == 200) {
                    logging.info("The backend server is initialized")
                    const nodes: Array<NodeConfig> = config.getConfig("server.node")
                    for (let i = 0; i < nodes.length; i++) {
                      const node = nodes[i];
                      logging.debug("1" + JSON.stringify(node))
                      if (node.name == "default") {
                        node.key = key                      
                        logging.debug("2" + JSON.stringify(node))
                        nodes[i] = node
                        break
                      }
                    }
                    config.setConfig("server.node", nodes)
                  }
                })
                .catch(function (err) {
                  throw new Error(err)
                })
              }
              logging.info(`Successfully connected to node "${defaultNode.name}"`)
            })
            .catch(function (err) {
              logging.error(err)
              logging.fatal("Failed to connected the backend server!")
              server.close()
            })
          })
        }
    }
}