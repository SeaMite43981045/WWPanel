import sqlite from 'better-sqlite3'
import fs from 'fs'
import bcrypt from 'bcrypt'
import Logging from './logging.js'

const DB_PATH = 'db.sqlite'
const SALT_ROUNDS = 12;
const logging = new Logging()

const db = sqlite(DB_PATH)

export default class Util {
    rejson(stats, message, data) {
        return {
            code: stats,
            message: message,
            data: data
        }
    }

    init() {
        db.exec(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            "group" INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`)
        logging.info("Init database")
    }

    getUserByName(username) {
        return db.prepare(`SELECT * FROM users WHERE username = ?`).get(username)
    }

    getUserById(id) {
        return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id)
    }

    existsUserByName(username) {
        try {
            const stmt = db.prepare(`SELECT COUNT(*) AS count FROM users WHERE username = ?`)
            const result = stmt.get(username)
            logging.debug(result.count)
            logging.debug(result.count > 0)
            return result.count > 0
        } catch (error) {
            logging.warning('Failed to check the username! (' + error + '}')
            throw new Error('Failed to check the username! (' + error + '}')
        }
    }
    existsUserById(id) {
        try {
            const stmt = db.prepare(`SELECT COUNT(*) AS count FROM users WHERE id = ?`)
            const result = stmt.get(id)
            logging.debug(result.count)
            logging.debug(result.count > 0)
            return result.count > 0
        } catch (error) {
            logging.warning('Failed to check the username! (' + error + '}')
            return true
        }
    }

    checkPassword(username, password) {
        try {
            const user = this.getUserByName(username)
            if (!user) return false
            
            return bcrypt.compareSync(password, user.password)
        } catch (error) {
            logging.warning('Failed to check the password! (' + error + ')')
            return false
        }
    }

    addUser(username, password, group) {
        try {
            const hash = bcrypt.hashSync(password, SALT_ROUNDS)
            
            // 简化用户组逻辑：如果数据库为空则设为管理员(1)
            const userCount = db.prepare(`SELECT COUNT(*) as count FROM users`).get().count
            const finalGroup = userCount === 0 ? 1 : group
            
            db.prepare(`INSERT INTO users (username, password, "group") VALUES (?, ?, ?)`)
              .run(username, hash, finalGroup)
              
            logging.info("Account created successfully! (" + username + ")")
            return true
        } catch (error) {
            logging.warning('Failed to create the account! (' + error + ')')
            throw new Error('Failed to create the account! (' + error + ')')
        }
    }
}