const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'dsa_questions.sql');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix subject insertion: use fallback and remove grade_value
content = content.replace(/INSERT INTO subjects \(grade_id, name, slug, icon, color\)\nSELECT id, 'DSA & Coding Fundamentals', 'dsa', '💻', '#4F46E5'\nFROM grades WHERE grade_value = 'btech1' LIMIT 1;/g, "INSERT INTO subjects (grade_id, name, slug, icon, color) VALUES (7, 'DSA & Coding Fundamentals', 'dsa', '💻', '#4F46E5');");

// 2. Fix topics: remove difficulty
content = content.replace(/INSERT INTO topics \(subject_id, name, difficulty\) VALUES/g, 'INSERT INTO topics (subject_id, name) VALUES');
content = content.replace(/\(@subject_id, 'Arrays & Strings', 'easy'\)/g, "(@subject_id, 'Arrays & Strings')");
content = content.replace(/\(@subject_id, 'Linked Lists', 'medium'\)/g, "(@subject_id, 'Linked Lists')");
content = content.replace(/\(@subject_id, 'Time & Space Complexity', 'medium'\)/g, "(@subject_id, 'Time & Space Complexity')");
content = content.replace(/\(@subject_id, 'Recursion & Backtracking', 'hard'\)/g, "(@subject_id, 'Recursion & Backtracking')");
content = content.replace(/\(@subject_id, 'Sorting & Searching', 'medium'\)/g, "(@subject_id, 'Sorting & Searching')");
content = content.replace(/\(@subject_id, 'Stacks & Queues', 'easy'\)/g, "(@subject_id, 'Stacks & Queues')");
content = content.replace(/\(@subject_id, 'Trees & Graphs', 'hard'\)/g, "(@subject_id, 'Trees & Graphs')");

// 3. Fix quizzes: remove quiz_type
content = content.replace(/quiz_type, /g, '');
content = content.replace(/'practice', /g, '');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Deeply fixed dsa_questions.sql');
