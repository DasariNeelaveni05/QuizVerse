const db = require('../config/db');

async function check() {
  try {
    const [quizzes] = await db.query('SELECT id, title, subject_id, life_stage_id FROM quizzes');
    console.log(`Total Quizzes: ${quizzes.length}`);
    console.log('Quizzes sample:', quizzes.slice(0, 5));

    const [questions] = await db.query('SELECT id, subject_id, topic_id, question_text FROM questions');
    console.log(`Total Questions: ${questions.length}`);
    
    const [subjects] = await db.query('SELECT id, name, slug FROM subjects');
    console.log(`Total Subjects: ${subjects.length}`);
    console.log('Subjects:', subjects);

    const [relations] = await db.query('SELECT COUNT(*) as count FROM quiz_questions');
    console.log(`Total Quiz-Question relations: ${relations[0].count}`);
  } catch (err) {
    console.error(err);
  }
}

check();
