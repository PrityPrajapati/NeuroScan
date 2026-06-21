const mysql = require('mysql2/promise');
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
require('dotenv').config();

let useMySQL = true;
let mysqlPool = null;
let sqliteDb = null;

// Initialize connection
async function initDb() {
  try {
    // Attempt MySQL connection
    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'neuroscan',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 2000 // Quick timeout to fallback fast
    });

    // Test connection
    const connection = await mysqlPool.getConnection();
    connection.release();
    console.log('✅ Successfully connected to MySQL database.');
  } catch (error) {
    console.warn('⚠️  MySQL connection failed. Falling back to local SQLite database.');
    console.warn(`Reason: ${error.message}`);
    useMySQL = false;
    
    // Initialize SQLite fallback
    const dbPath = path.join(__dirname, 'neuroscan.db');
    sqliteDb = new DatabaseSync(dbPath);
    
    // Create tables
    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        gender TEXT,
        disease TEXT,
        phone TEXT
      );

      CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        scan_type TEXT NOT NULL,
        filename TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ SQLite database initialized successfully.');
  }
}

// Run DB initialization immediately
initDb();

module.exports = {
  async query(sql, params = []) {
    // Wait for initialization if needed (since it's async)
    if (useMySQL && !mysqlPool) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (useMySQL) {
      return mysqlPool.query(sql, params);
    } else {
      // SQLite execution mapping
      try {
        const stmt = sqliteDb.prepare(sql);
        const lowerSql = sql.trim().toLowerCase();
        
        if (lowerSql.startsWith('select')) {
          const rows = stmt.all(...params);
          return [rows];
        } else {
          const result = stmt.run(...params);
          return [{
            insertId: result.lastInsertRowid,
            affectedRows: result.changes
          }];
        }
      } catch (error) {
        console.error('SQLite Execution Error:', error);
        throw error;
      }
    }
  }
};
