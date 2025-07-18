import express from 'express';
import Logging from './utils/logging.js';
import apiRouter from './router.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import Config from './utils/config.js';

const app = express();
const logging = new Logging();
const config = new Config();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser('4sdg4789sw52'));
app.use(cors({
  origin: 'http://localhost:23793',
  credentials: true
}));

app.use('/api/', apiRouter);

config.initConfig();
logging.setListenedLevel(logging.logLevel.debug);

app.listen(23792, '127.0.0.1', (err) => {
    if (err) {
        logging.error(`Error starting server: ${err}`);
    } else {
        logging.info('Server is running on http://127.0.0.1:23792')
    }
})