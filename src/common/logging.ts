import moment from 'moment';
import chalk from 'chalk';

let listenedLevel: number = 1;

export default class Logging {

    constructor() {
        return this
    }

    logLevel = {
    };

    setListenedLevel(level: number) {
        listenedLevel = level;
    }

    debug(msg: any) { // 0
        let _time = moment();
        let _formatted = _time.format("HH:mm:ss");

        if (listenedLevel <= LoggingLevel.debug) {
            console.debug(`[${_formatted}] ${chalk.gray(`[DEBUG] ${msg}`)}`);
        }
    }

    info(msg: any) { // 1
        let _time = moment();
        let _formatted = _time.format("HH:mm:ss");

        if (listenedLevel <= LoggingLevel.info) {
            console.info(`[${_formatted}] ${chalk.green(`[INFO] `)}${msg}`);
        }
    }
    
    warning(msg: any) { // 2
        let _time = moment();
        let _formatted = _time.format("HH:mm:ss");

        if (listenedLevel <= LoggingLevel.warning) {
            console.warn(`[${_formatted}] ${chalk.yellow(`[WARNING] `)}${msg}`);
        }
    }

    error(msg: any) { // 3
        let _time = moment();
        let _formatted = _time.format("HH:mm:ss");

        if (listenedLevel <= LoggingLevel.error) {
            console.error(`[${_formatted}] ${chalk.red(`[ERROR] `)}${msg}`);
        }
    }

    fatal(msg: any) { // 4
        let _time = moment();
        let _formatted = _time.format("HH:mm:ss");
        
        if (listenedLevel <= LoggingLevel.fatal) {
            console.error(`[${_formatted}] ${chalk.bgRed.black(`[FATAL] `)}${msg}`);
        }
    }
}

export class LoggingLevel {
    static debug: number = 0
    static info: number = 1
    static warning: number = 2
    static error: number = 3
    static fatal: number = 4
    static off: number = -1 
}