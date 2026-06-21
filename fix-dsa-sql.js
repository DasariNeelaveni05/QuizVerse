const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'dsa_questions.sql');
let content = fs.readFileSync(filePath, 'utf8');

// 1. INSERT OR IGNORE
content = content.replace(/INSERT INTO subjects /g, 'INSERT OR IGNORE INTO subjects ');
content = content.replace(/INSERT INTO topics /g, 'INSERT OR IGNORE INTO topics ');

// 2. Add subject_id to questions
content = content.replace(/INSERT INTO questions \(topic_id, question_text, question_type, difficulty, explanation\) VALUES/g, 
  'INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES');

content = content.replace(/\(@t_comp, /g, '(@t_comp, @subject_id, ');
content = content.replace(/\(@t_arrays, /g, '(@t_arrays, @subject_id, ');
content = content.replace(/\(@t_ll, /g, '(@t_ll, @subject_id, ');
content = content.replace(/\(@t_rec, /g, '(@t_rec, @subject_id, ');
content = content.replace(/\(@t_stack, /g, '(@t_stack, @subject_id, ');
content = content.replace(/\(@t_sort, /g, '(@t_sort, @subject_id, ');
content = content.replace(/\(@t_tree, /g, '(@t_tree, @subject_id, ');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed subject_id and IGNORE constraints in dsa_questions.sql');
