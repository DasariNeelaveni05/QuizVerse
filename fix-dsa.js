const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'dsa_questions.sql');
let content = fs.readFileSync(filePath, 'utf8');

// Fix options: option_order -> sort_order
content = content.replace(/option_order/g, 'sort_order');

// Fix questions: difficulty, marks, explanation -> difficulty, explanation (remove marks)
// Wait, the INSERT INTO questions has `marks`. The table `questions` doesn't.
content = content.replace(/difficulty, marks, explanation/g, 'difficulty, explanation');
// Then the values part has 1, before the explanation string.
// Example: (@t_comp, '...', 'mcq', 'easy', 1, '...') -> (@t_comp, '...', 'mcq', 'easy', '...')
// This is trickier with regex because strings might contain commas.
// Let's replace `, 1,\n '` with `,\n '`
content = content.replace(/,\s*1,\s*'/g, ",\n '");

// Fix quizzes: stage_slug -> life_stage_id
// And value 'career' -> 6 (Assuming career life_stage_id is 6)
content = content.replace(/stage_slug/g, 'life_stage_id');
content = content.replace(/'career'/g, '(SELECT id FROM life_stages WHERE slug="career" LIMIT 1)');

// Fix quiz_questions: question_order -> sort_order
content = content.replace(/question_order/g, 'sort_order');

// Fix quizzes: negative_marks -> negative_marks_per_wrong
content = content.replace(/negative_marks = 0\.25/g, 'negative_marks_per_wrong = 0.25');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed dsa_questions.sql');
