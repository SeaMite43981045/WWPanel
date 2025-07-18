import Config from "../utils/config.js";

const config = new Config();

export default class ConfigAPI {
    getConfig(req, res) {
        const { key, def } = req.body;
        const result = config.getConfig(key, def);
        const response = {
            status: 200,
            message: "Config retrieved successfully",
            data: {
                result: result
            }
        }

        res.status(200).json(response);
    }
    setConfig(req, res) {
        const { key, val } = req.body;
        const result = config.setConfig(key, val);
        const response = {
            status: 200,
            message: "Config updated successfully",
            data: {
                result: true
            }
        }

        res.status(200).json(response);
    }
}