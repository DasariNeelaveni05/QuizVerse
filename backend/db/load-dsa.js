const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

async function loadDSA() {
  const db = await open({
    filename: path.join(__dirname, 'quizverse.sqlite'),
    driver: sqlite3.Database
  });

  try {
    console.log('Loading DSA Questions...');

    // 1. Get or create subject
    let grade = await db.get("SELECT id FROM grades WHERE name LIKE '%B.Tech%' LIMIT 1");
    let gradeId = grade ? grade.id : 7; // Fallback

    let subject = await db.get("SELECT id FROM subjects WHERE slug = 'dsa' LIMIT 1");
    if (!subject) {
      await db.run("INSERT INTO subjects (grade_id, name, slug, icon, color) VALUES (?, 'DSA & Coding Fundamentals', 'dsa', '💻', '#4F46E5')", [gradeId]);
      subject = await db.get("SELECT id FROM subjects WHERE slug = 'dsa' LIMIT 1");
    }
    const subjectId = subject.id;

    // 2. Topics
    const topics = [
      { name: 'Arrays & Strings', diff: 'easy' },
      { name: 'Linked Lists', diff: 'medium' },
      { name: 'Time & Space Complexity', diff: 'medium' },
      { name: 'Recursion & Backtracking', diff: 'hard' },
      { name: 'Stacks & Queues', diff: 'easy' }
    ];

    const topicIds = {};
    for (let t of topics) {
      let topicSlug = t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await db.run("INSERT OR IGNORE INTO topics (subject_id, name, slug, description) VALUES (?, ?, ?, ?)", [subjectId, t.name, topicSlug, t.name]);
      let res = await db.get("SELECT id FROM topics WHERE subject_id = ? AND name = ?", [subjectId, t.name]);
      topicIds[t.name] = res.id;
    }

    const t_arrays = topicIds['Arrays & Strings'];
    const t_ll = topicIds['Linked Lists'];
    const t_comp = topicIds['Time & Space Complexity'];
    const t_rec = topicIds['Recursion & Backtracking'];
    const t_stack = topicIds['Stacks & Queues'];

    // Helper for questions
    async function addQ(topicId, text, type, diff, explanation, optionsList) {
      let res = await db.run(`INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) 
                              VALUES (?, ?, ?, ?, ?, ?)`, 
                              [topicId, subjectId, text, type, diff, explanation]);
      const qId = res.lastID;
      
      let order = 1;
      for (let opt of optionsList) {
        await db.run(`INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES (?, ?, ?, ?)`,
          [qId, opt.text, opt.correct ? 1 : 0, order++]);
      }
      return qId;
    }

    // Time & Space
    await addQ(t_comp, 'What is the time complexity of accessing an element in an array by its index?', 'mcq', 'easy', 'O(1) because memory is calculated directly.', [
      {text: 'O(1)', correct: true}, {text: 'O(n)', correct: false}, {text: 'O(log n)', correct: false}, {text: 'O(n²)', correct: false}
    ]);
    await addQ(t_comp, 'What is the worst-case time complexity of binary search?', 'mcq', 'medium', 'Binary search halves search space giving O(log n).', [
      {text: 'O(n)', correct: false}, {text: 'O(log n)', correct: true}, {text: 'O(n log n)', correct: false}, {text: 'O(1)', correct: false}
    ]);
    await addQ(t_comp, 'Which sorting algorithm has best average-case time complexity of O(n log n)?', 'mcq', 'medium', 'Merge sort guarantees it.', [
      {text: 'Bubble Sort', correct: false}, {text: 'Merge Sort', correct: true}, {text: 'Selection Sort', correct: false}, {text: 'Insertion Sort', correct: false}
    ]);

    // Arrays
    await addQ(t_arrays, 'Which data structure stores elements in contiguous memory locations?', 'mcq', 'easy', 'Arrays.', [
      {text: 'Linked List', correct: false}, {text: 'Array', correct: true}, {text: 'Hash Map', correct: false}, {text: 'Tree', correct: false}
    ]);
    await addQ(t_arrays, 'Reversing a string of length n using a two-pointer technique takes how much time?', 'mcq', 'medium', 'Requires n/2 swaps, O(n).', [
      {text: 'O(1)', correct: false}, {text: 'O(n)', correct: true}, {text: 'O(n²)', correct: false}, {text: 'O(log n)', correct: false}
    ]);

    // Linked List
    await addQ(t_ll, 'What technique is commonly used to detect a cycle in a linked list?', 'mcq', 'medium', 'Floyds tortoise and hare.', [
      {text: 'Binary Search', correct: false}, {text: 'Floyd Cycle Detection', correct: true}, {text: 'Merge Sort', correct: false}, {text: 'Dynamic Programming', correct: false}
    ]);

    // Stacks
    await addQ(t_stack, 'Which data structure follows LIFO?', 'mcq', 'easy', 'Stack.', [
      {text: 'Queue', correct: false}, {text: 'Stack', correct: true}, {text: 'Array', correct: false}, {text: 'Tree', correct: false}
    ]);

    // Recursion
    await addQ(t_rec, 'What is the base case in a recursive function?', 'mcq', 'easy', 'The condition that stops recursion.', [
      {text: 'The first line', correct: false}, {text: 'The condition that stops calls', correct: true}, {text: 'A loop inside', correct: false}, {text: 'Return type', correct: false}
    ]);

    // Create Quiz
    let qzRes = await db.run(`INSERT INTO quizzes (title, description, subject_id, duration_seconds, total_marks, pass_percentage, difficulty, is_active, created_by) 
                  VALUES ('DSA & Coding Fundamentals', 'Test understanding of core DSA.', ?, 1500, 20, 50, 'mixed', 1, 1)`, [subjectId]);
    const quizId = qzRes.lastID;

    // Link questions
    const qs = await db.all(`SELECT id FROM questions WHERE topic_id IN (?, ?, ?, ?, ?)`, [t_arrays, t_ll, t_comp, t_rec, t_stack]);
    let order = 1;
    for (let q of qs) {
      await db.run(`INSERT INTO quiz_questions (quiz_id, question_id, marks, sort_order) VALUES (?, ?, ?, ?)`, [quizId, q.id, 1, order++]);
    }

    console.log('DSA questions loaded successfully!');
  } catch (err) {
    console.error(err);
  } finally {
    await db.close();
  }
}

loadDSA();
