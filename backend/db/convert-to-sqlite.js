const fs = require('fs');
const path = require('path');

function convertSql(fileName) {
  const filePath = path.join(__dirname, fileName);
  if (!fs.existsSync(filePath)) return;
  
  let sql = fs.readFileSync(filePath, 'utf8');

  // Remove CREATE DATABASE and USE
  sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[^;]+;/gi, '');
  sql = sql.replace(/USE [^;]+;/gi, '');

  // Convert AUTO_INCREMENT PRIMARY KEY to INTEGER PRIMARY KEY AUTOINCREMENT
  sql = sql.replace(/INT AUTO_INCREMENT PRIMARY KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');

  // Convert ENUMs to TEXT
  sql = sql.replace(/ENUM\([^)]+\)/gi, 'TEXT');

  // Convert BOOLEAN to INTEGER
  sql = sql.replace(/BOOLEAN/gi, 'INTEGER');

  // Convert ON UPDATE CURRENT_TIMESTAMP (SQLite doesn't support this natively on column def)
  sql = sql.replace(/ON UPDATE CURRENT_TIMESTAMP/gi, '');

  // SQLite doesn't support UNIQUE KEY name (cols) syntax easily in the same way, but UNIQUE(col) works.
  // Actually, UNIQUE KEY name (col1, col2) can be replaced by UNIQUE(col1, col2)
  sql = sql.replace(/UNIQUE KEY [a-zA-Z_]+ \(([^)]+)\)/gi, 'UNIQUE ($1)');

  // Remove CHARACTER SET ...
  sql = sql.replace(/CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci/gi, '');

  // For variables like SET @var = ...
  // SQLite doesn't support variables like MySQL.
  // This affects dsa_questions.sql heavily.
  
  fs.writeFileSync(path.join(__dirname, fileName.replace('.sql', '-sqlite.sql')), sql);
  console.log('Converted ' + fileName);
}

convertSql('schema.sql');
convertSql('seed.sql');
