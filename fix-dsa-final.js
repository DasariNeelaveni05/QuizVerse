const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'dsa_questions.sql');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix topics insert (slug missing)
content = content.replace(/INSERT INTO topics \(subject_id, name\) VALUES/g, 'INSERT INTO topics (subject_id, name, slug) VALUES');
content = content.replace(/\(@subject_id, 'Arrays & Strings'\)/g, "(@subject_id, 'Arrays & Strings', 'arrays-strings')");
content = content.replace(/\(@subject_id, 'Linked Lists'\)/g, "(@subject_id, 'Linked Lists', 'linked-lists')");
content = content.replace(/\(@subject_id, 'Time & Space Complexity'\)/g, "(@subject_id, 'Time & Space Complexity', 'time-space-complexity')");
content = content.replace(/\(@subject_id, 'Recursion & Backtracking'\)/g, "(@subject_id, 'Recursion & Backtracking', 'recursion-backtracking')");
content = content.replace(/\(@subject_id, 'Sorting & Searching'\)/g, "(@subject_id, 'Sorting & Searching', 'sorting-searching')");
content = content.replace(/\(@subject_id, 'Stacks & Queues'\)/g, "(@subject_id, 'Stacks & Queues', 'stacks-queues')");
content = content.replace(/\(@subject_id, 'Trees & Graphs'\)/g, "(@subject_id, 'Trees & Graphs', 'trees-graphs')");

// 2. Fix the quiz insert
const quizInsertOriginal = `INSERT INTO quizzes (title, description, subject_id, life_stage_id, total_questions, total_marks, duration_minutes, negative_marking, pass_percentage, difficulty, created_by)
VALUES ('DSA & Coding Fundamentals', 'Test your understanding of core Data Structures and Algorithms concepts essential for placements and coding interviews.', @subject_id, (SELECT id FROM life_stages WHERE slug="career" LIMIT 1), 'mock_test', 20, 20, 25, TRUE, 50, 'mixed', 1);`;

const quizInsertFixed = `INSERT INTO quizzes (title, description, subject_id, life_stage_id, duration_seconds, total_marks, pass_percentage, negative_marking, negative_marks_per_wrong, difficulty, created_by)
VALUES ('DSA & Coding Fundamentals', 'Test your understanding of core Data Structures and Algorithms concepts essential for placements and coding interviews.', @subject_id, (SELECT id FROM life_stages WHERE slug="career" LIMIT 1), 1200, 20, 50, 1, 0.25, 'mixed', 1);`;

// Let's just use regex to replace everything from INSERT INTO quizzes up to the VALUES
content = content.replace(/INSERT INTO quizzes \([\s\S]*?;\n/g, quizInsertFixed + '\n');

// 3. Fix the update on questions that should be deleted
content = content.replace(/UPDATE questions SET negative_marks_per_wrong = 0\.25[\s\S]*?;\n/g, '');

// Also LAST_INSERT_ID() in SQLite is last_insert_rowid()
content = content.replace(/LAST_INSERT_ID\(\)/g, 'last_insert_rowid()');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed dsa_questions.sql completely');
