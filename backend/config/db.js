const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;
  
  dbInstance = await open({
    filename: path.join(__dirname, '..', 'db', 'quizverse.sqlite'),
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await dbInstance.exec('PRAGMA foreign_keys = ON;');
  
  console.log('✅ SQLite connected successfully');
  return dbInstance;
}

// Emulate mysql2 promisePool for backward compatibility with controllers
const promisePool = {
  getConnection: async () => {
    const db = await getDb();
    return {
      release: () => {}, // No-op for sqlite
      query: async (sql, params) => {
        return promisePool.query(sql, params);
      }
    };
  },
  query: async (sql, params) => {
    const db = await getDb();
    
    // Quick hack to convert mysql-style queries to sqlite
    // MySQL uses ? for params, SQLite also uses ?.
    
    try {
      // If it's a SELECT or SHOW, use 'all'
      if (sql.trim().toUpperCase().startsWith('SELECT') || sql.trim().toUpperCase().startsWith('SHOW')) {
        const rows = await db.all(sql, params);
        return [rows, []]; // Return [rows, fields]
      }
      
      // If it's INSERT/UPDATE/DELETE, use 'run'
      const result = await db.run(sql, params);
      return [
        { insertId: result.lastID, affectedRows: result.changes },
        []
      ];
    } catch (err) {
      throw err;
    }
  },
  execute: async (sql, params) => {
    return promisePool.query(sql, params);
  }
};

// Initialize immediately to log success/failure
getDb().catch(err => {
  console.error('❌ Database connection failed:', err.message);
});

module.exports = promisePool;
