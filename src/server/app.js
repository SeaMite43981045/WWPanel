import express from 'express';
import Logging from './utils/logging.js';
import apiRouter from './router.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import Config from './utils/config.js';

const app = express();
const logging = new Logging();
const config = new Config();

config.initConfig();
logging.setListenedLevel(logging.logLevel.info);

const host = config.getConfig("server.config.host", "127.0.0.1")
const port = config.getConfig("server.config.port", 23792)
const frontHost = config.getConfig("server.front.host", "localhost")
const frontPort = config.getConfig("server.front.port", 23793)

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser('4sdg4789sw52'));
app.use(cors({
  origin: `http://${frontHost}:${frontPort}`,
  credentials: true
}))

app.use('/api/', apiRouter);

app.listen(port, host, (err) => {
    if (err) {
        logging.error(`Error starting server: ${err}`);
    } else {
        logging.info(`Server is running on http://${frontHost}:${frontPort}`)
    }
})