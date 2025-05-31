import moment from 'moment'
import chalk from 'chalk'

let listenedLevel = 1

export default class Logging {
    _time = moment()
    _formatted = this._time.format("HH:mm:ss")

    logLevel = {
        debug: 0,
        info: 1,
        warning: 2,
        error: 3,
        fatal: 4,
        off: 5
    }

    setListenedLevel(level) {
        listenedLevel = level
    }

    debug(msg) { // 0
        if (listenedLevel <= this.logLevel.debug) {
            console.debug(`[${this._formatted}]${chalk.gray(`[DEBUG] ${msg}`)}`)
        }
    }

    info(msg) { // 1
        if (listenedLevel <= this.logLevel.info) {
            console.info(`[${this._formatted}]${chalk.white(`[INFO] ${msg}`)}`)
        }
    }
    
    warning(msg) { // 2
        if (listenedLevel <= this.logLevel.warning) {
            console.warn(`[${this._formatted}]${chalk.yellow(`[WARNING] ${msg}`)}`)
        }
    }

    error(msg) { // 3
        if (listenedLevel <= this.logLevel.error) {
            console.error(`[${this._formatted}]${chalk.red(`[ERROR] ${msg}`)}`)
        }
    }

    fatal(msg) { // 4
        if (listenedLevel <= this.logLevel.fatal) {
            console.log(`[${this._formatted}]${chalk.bgRed.black(`[FATAL] ${msg}`)}`)
        }
    }
}