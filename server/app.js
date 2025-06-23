import express from 'express';
import Logging from './logging.js';
import DBInit from './database/dbInit.js';
import cookieParser from 'cookie-parser';
import Session from './session.js';
// import router from './apiRouter.js'

const app = express();
const logging = new Logging();
const dbInit = new DBInit();
const session = new Session();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser('secrete'));

import { Auth } from './api/auth.js';
import { System } from './api/system.js';
import { File } from './api/file.js';

const router = express.Router();
const api_auth = new Auth();
const api_system = new System();
const api_file = new File();

logging.setListenedLevel(logging.logLevel.debug);

router.all("*splat", function (req, res, next) {
  const method = req.method;
  const path = req.path;
  const host = req.ip;
  // const cookies = req.signedCookies;

  logging.info(`${method.toUpperCase()} - ${path} ${host}`);

  logging.debug(path.split('/'));

  let uuid = req.cookies['uuid'];
  logging.debug(uuid);
  if (uuid) {
    if (!session.getSession(uuid) && path.split('/')[1] != 'auth') {
      res.status(401).json({
        status: 401,
        message: 'Unauthorized',
        data: {}
      })
    }
  } else {
    if (path.split('/')[1] != 'auth') {
      res.status(401).json({
        status: 401,
        message: 'Unauthorized',
        data: {}
      })
    }
  }
  // if (!cookies.login && path.split('/')[1] != 'auth') {
  //   res.status(401).json({
  //     status: 401,
  //     message: "Unauthorized",
  //     data: {}
  //   })
  //   return;
  // }

  next();
})

router.post('/auth/login', api_auth.login);
router.post('/auth/register', (req, res, next) => api_auth.register(req, res, next));

router.get('/system/cpu', async (req, res, next) => await api_system.cpu(req, res, next));
router.get('/system/machine', (req, res, next) => api_system.machine(req, res, next));
router.get('/system/memory', (req, res, next) => api_system.memory(req, res, next));
router.get('/system/platform', (req, res, next) => api_system.platform(req, res, next));
router.get('/system/release', (req, res, next) => api_system.release(req, res, next));
router.get('/system/type', (req, res, next) => api_system.type(req, res, next));
router.get('/system/uptime', (req, res, next) => api_system.uptime(req, res, next));

router.post('/file/create-file', async (req, res, next) => await api_file.createFile(req, res, next));
router.post('/file/ls', async (req, res, next) => await api_file.ls(req, res, next));
router.post('/file/mkdir', async (req, res, next) => await api_file.mkdir(req, res, next));
router.post('/file/prop', async (req, res, next) => await api_file.prop(req, res, next));

app.use('/api/', router);

const port = 3000;

app.listen(port, () => {
  logging.info("Server is running on: " + port);
  dbInit.init();
});