const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

async function resetDB() {
  try {
    const dbPath = path.join(__dirname, 'quizverse.sqlite');
    
    // Delete existing DB file if it exists
    let deleted = false;
    if (fs.existsSync(dbPath)) {
      try {
        fs.unlinkSync(dbPath);
        console.log('Deleted existing SQLite database.');
        deleted = true;
      } catch (err) {
        console.log('Database file is locked. Will clear tables programmatically instead.');
      }
    }

    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    if (!deleted) {
      console.log('Dropping existing tables to perform clean reset...');
      const tables = [
        'user_subjects', 'notifications', 'user_achievements', 'achievements',
        'leaderboard', 'attempt_answers', 'quiz_attempts', 'quiz_questions',
        'quizzes', 'options', 'questions', 'topics', 'subjects',
        'user_profiles', 'users', 'streams', 'grades', 'boards', 'life_stages'
      ];
      for (const table of tables) {
        await db.run(`DROP TABLE IF EXISTS ${table}`);
      }
    }

    console.log('Running schema-sqlite.sql...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema-sqlite.sql'), 'utf8');
    await db.exec(schemaSql);

    console.log('Running seed-sqlite.sql...');
    if (fs.existsSync(path.join(__dirname, 'seed-sqlite.sql'))) {
      const seedSql = fs.readFileSync(path.join(__dirname, 'seed-sqlite.sql'), 'utf8');
      await db.exec(seedSql);
    }

    await db.close();

    console.log('Running seed-all-categories.js...');
    const { execSync } = require('child_process');
    execSync(`node "${path.join(__dirname, 'seed-all-categories.js')}"`, { stdio: 'inherit' });

    console.log('Database reset successfully!');
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  }
}

resetDB();
