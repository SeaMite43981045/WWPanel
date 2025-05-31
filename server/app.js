import express from 'express'
import Util from './util.js'
import Logging from './logging.js'

const app = express()
const logging = new Logging()
const util = new Util()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

logging.setListenedLevel(logging.logLevel.info)

const port = 3000;

app.all("*splat", function (req, res, next) {

  const method = req.method
  const path = req.path
  const host = req.ip

  logging.info(`${method.toUpperCase()} - ${path} ${host}`)

  next()
})

app.post('/api/auth/register', async function (req, res, _next) {
  let { username , password, confirm_password } = req.body
  let response = {
    status: 200,
    message: "",
    data: {
      errors: {}
    }
  }
  let hasError = false

  if (!/^.{5,20}$/.test(username) || !username) {
    response.status = 401
    response.message = "Register Failed"
    response.data.errors.username = "用户名的长度必须为5-20!"
    hasError = true
  }

  if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^\sa-zA-Z0-9]).{8,}$/.test(password)) {
    response.status = 401
    response.message = "Register Failed"
    response.data.errors.password = "密码必须由大写字母、小写字母、数字以及特殊符号组成, 且长度至少为8!"
    hasError = true
  }

  if (!confirm_password || confirm_password != password) {
    response.status = 401
    response.message = "Register Failed"
    response.data.errors.confirm_password = "两次输入的密码不一致!"
    hasError = true
  }

  if (!hasError) {
    if (util.existsUserByName(username)) {
      response.status = 401
      response.message = "Register Failed"
      response.data.errors.username = "用户名已存在!"
      hasError = true
    }
  }

  if (!hasError) {
    try {
      await util.addUser(username, password)

      response.message = "Register Successfully"
      res.status(200).json(response)
    } catch (error) {
      logging.warning(error)
      response.status = 500
      response.message = "Server Error"
      response.data.errors.general = "服务器错误!"
      res.status(500).json(response)
    }
  } else {
    res.status(401).json(response)
  }
})

app.post('/api/auth/login', function (req, res, _next) {
  let { username , password } = req.body
  let response = {
    status: 200,
    message: "",
    data: {
      errors: {}
    }
  }
  let hasError = false

  if (!/^.{5,20}$/.test(username) || !username) {
    response.status = 401
    response.message = "Login Failed"
    response.data.errors.username = "用户名的长度必须为5-20!"
    hasError = true
  }
  if (!/^.{8,}$/.test(password) || !password) {
    response.status = 401
    response.message = "Login Failed"
    response.data.errors.password = "密码的长度至少为8!"
    hasError = true
  }
  if (!hasError) {
    try {
      const result = util.checkPassword(username, password)
      logging.debug(result)
      if (result) {
        response.message = "Login Successfully"
        res.status(200).json(response)
      } else {
        response.status = 401
        response.message = "Login Failed"
        response.data.errors.general = "用户名或密码不正确!"
        res.status(401).json(response)
      }
    } catch (error) {
      logging.warning(error)
      response.status = 500
      response.message = "Server Error"
      response.data.errors.general = "服务器错误!"
      res.status(500).json(response)
    }
  } else {
    res.status(401).json(response)
  }
})

app.listen(port, () => {
   logging.info("Server is running on: " + port)
   util.init()
  })