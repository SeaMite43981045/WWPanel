import { Router } from "express";
import Logging from './utils/logging.js';
import ConfigAPI from './api/config.js';

const router = Router();
const logging = new Logging();

const configAPI = new ConfigAPI();

router.all("*splat", function (req, res, next) {
  const method = req.method;
  const path = req.path;
  const host = req.ip;

  // if (host != "127.0.0.1") {
  //   res.send("");
  // }

  logging.info(`${method.toUpperCase()} - /api${path} ${host}`);

  next();
})

router.get("/status", (req, res) => {
    const response = {
        status: 200,
        message: "Server is running",
        data: {}
    }
    res.status(200).json(response);
})

router.post("/config/get-config", (req, res) => configAPI.getConfig(req, res));
router.post("/config/set-config", (req, res) => configAPI.setConfig(req, res));

export default router;