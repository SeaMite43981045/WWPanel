import fs from 'node:fs'
import Logging from './logging'
import path from 'path'

const logging = new Logging()
const jsonDict = path.join(__dirname, "../../Data")
const jsonPath = path.join(__dirname, "../../Data/config.json")

export default class LocalConfig {
    initConfig() {
        try {
            fs.readFileSync(jsonPath)
        } catch {
            fs.mkdirSync(jsonDict, { recursive: true })
            fs.writeFileSync(jsonPath,
`{
    "server": {
        "node": [
            {
                "name": "default",
                "host": "localhost",
                "port": "23794"
            }
        ],
        "front": {
            "host": "localhost",
            "port": 23793
        }
    }
}`)
            }

    }
    getConfig(key: String, def: any | undefined = undefined): any | undefined {
        const configData = fs.readFileSync(jsonPath);
        const config = JSON.parse(configData.toString());
        const keys = key.split('.');
        
        if (keys.length === 0) {
            throw new Error("Invalid path!");
        }

        let value = config;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            // logging.debug(key);
            // logging.debug(JSON.stringify(value));
            try {
                value = value[key];
            } catch {
                value = def;
            }
        }
        return value
    }
    setConfig(key: String, val: any): void {
        let config: { [key: string]: any} = {};
        const configData = fs.readFileSync(jsonPath);
        config = JSON.parse(configData.toString());
        const keys = key.split('.');

        if (keys.length === 0) {
            throw new Error("Invalid path!");
        }

        let current: { [key: string]: any} = config;
        for (let i = 0; i < keys.length - 1; i++) {
            const k: string = keys[i];
            if (current[k] === null || typeof current[k] !== 'object') {
                current[k] = {};
            }
            current = current[k];
        }

        const finalKey = keys[keys.length - 1];
        current[finalKey] = val;

        try {
            fs.writeFileSync(jsonPath, JSON.stringify(config, null, 2));
        } catch (err) {
            throw logging.error(`Failed to save the configuration: ${err}`);
        }
    }
}