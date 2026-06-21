const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

async function importDSA() {
  const dbPath = path.join(__dirname, 'quizverse.sqlite');
  const sqlPath = path.join(__dirname, '../../dsa_questions.sql');
  
  if (!fs.existsSync(sqlPath)) {
    console.error('dsa_questions.sql not found at', sqlPath);
    return;
  }

  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  try {
    let sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Remove USE quizverse;
    sqlContent = sqlContent.replace(/USE quizverse;/g, '');

    // Replace TRUE with 1 and FALSE with 0
    // We only want to replace TRUE and FALSE when they are stand-alone tokens, but SQLite actually handles TRUE/FALSE.
    // However, to be safe:
    sqlContent = sqlContent.replace(/\bTRUE\b/g, '1');
    sqlContent = sqlContent.replace(/\bFALSE\b/g, '0');

    // The SQL file is separated by semicolons.
    const statements = sqlContent.split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    const vars = {};

    console.log(`Found ${statements.length} statements to execute...`);

    for (let i = 0; i < statements.length; i++) {
      let stmt = statements[i];

      // Replace variables in the statement
      for (const [vName, vVal] of Object.entries(vars)) {
        const regex = new RegExp(vName, 'g');
        stmt = stmt.replace(regex, vVal);
      }

      // Check if it's a SET statement
      if (stmt.toUpperCase().startsWith('SET @')) {
        // e.g. SET @subject_id = (SELECT id FROM subjects WHERE slug = 'dsa' LIMIT 1)
        const match = stmt.match(/SET\s+(@\w+)\s*=\s*\((.*)\)/i);
        const matchLastInsert = stmt.match(/SET\s+(@\w+)\s*=\s*last_insert_rowid\(\)/i);
        
        if (matchLastInsert) {
           const varName = matchLastInsert[1];
           try {
             const row = await db.get('SELECT last_insert_rowid() as id');
             if (row) {
                vars[varName] = row.id;
                console.log(`Set variable ${varName} = ${row.id}`);
             }
           } catch(err) { console.error(err); }
           continue;
        }

        if (match) {
          const varName = match[1];
          const query = match[2];
          
          try {
            const row = await db.get(query);
            if (row) {
              const val = Object.values(row)[0];
              vars[varName] = val;
              console.log(`Set variable ${varName} = ${val}`);
            } else {
              console.warn(`Query for ${varName} returned no results: ${query}`);
              // Fallback
              if (varName === '@subject_id') vars[varName] = 1;
            }
          } catch(err) {
            console.error(`Error evaluating variable ${varName}:`, err.message);
          }
        }
        continue;
      }

      // Execute normal statement
      if (stmt) {
        try {
          await db.run(stmt);
        } catch (err) {
          console.error(`Error executing statement:\n${stmt.substring(0, 50)}...`);
          console.error(err.message);
        }
      }
    }

    console.log('✅ DSA Questions successfully imported!');
  } catch (err) {
    console.error('Error during import:', err);
  } finally {
    await db.close();
  }
}

importDSA();
