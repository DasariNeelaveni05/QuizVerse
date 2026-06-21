USE quizverse;

-- ============================================================
-- LIFE STAGES
-- ============================================================
INSERT INTO life_stages (name, slug, description, sort_order) VALUES
('School (Class 1-8)', 'school-1-8', 'Primary and upper primary school education', 1),
('High School (Class 9-10)', 'high-school-9-10', 'Secondary school — board exam preparation', 2),
('Intermediate (Class 11-12)', 'intermediate-11-12', 'Higher secondary — stream based subjects', 3),
('Entrance Exams', 'entrance-exams', 'JEE, NEET, EAMCET, and other entrance exams', 4),
('Degree / B.Tech', 'degree-btech', 'Undergraduate college courses and engineering', 5),
('Competitive Exams', 'competitive-exams', 'UPSC, SSC, Banking, Railway exams', 6),
('Career Skills', 'career-skills', 'DSA, Coding, Aptitude, Soft Skills', 7),
('Interview Prep', 'interview-prep', 'Technical and HR interview preparation', 8);

-- Set next stage references
UPDATE life_stages SET next_stage_id = 2 WHERE slug = 'school-1-8';
UPDATE life_stages SET next_stage_id = 3 WHERE slug = 'high-school-9-10';
UPDATE life_stages SET next_stage_id = 4 WHERE slug = 'intermediate-11-12';
UPDATE life_stages SET next_stage_id = 5 WHERE slug = 'entrance-exams';
UPDATE life_stages SET next_stage_id = 6 WHERE slug = 'degree-btech';
UPDATE life_stages SET next_stage_id = 7 WHERE slug = 'competitive-exams';
UPDATE life_stages SET next_stage_id = 8 WHERE slug = 'career-skills';

-- ============================================================
-- BOARDS
-- ============================================================
INSERT INTO boards (name, slug) VALUES
('CBSE', 'cbse'),
('ICSE', 'icse'),
('State Board (AP)', 'state-ap'),
('State Board (TS)', 'state-ts'),
('State Board (MH)', 'state-mh'),
('State Board (KA)', 'state-ka'),
('Other State Board', 'state-other');

-- ============================================================
-- GRADES
-- ============================================================
INSERT INTO grades (name, numeric_grade, life_stage_id, sort_order) VALUES
('Class 1', 1, 1, 1), ('Class 2', 2, 1, 2), ('Class 3', 3, 1, 3),
('Class 4', 4, 1, 4), ('Class 5', 5, 1, 5), ('Class 6', 6, 1, 6),
('Class 7', 7, 1, 7), ('Class 8', 8, 1, 8),
('Class 9', 9, 2, 1), ('Class 10', 10, 2, 2),
('Class 11', 11, 3, 1), ('Class 12', 12, 3, 2),
('JEE Aspirant', NULL, 4, 1), ('NEET Aspirant', NULL, 4, 2),
('EAMCET Aspirant', NULL, 4, 3),
('B.Tech Year 1', NULL, 5, 1), ('B.Tech Year 2', NULL, 5, 2),
('B.Tech Year 3', NULL, 5, 3), ('B.Tech Year 4', NULL, 5, 4),
('BA / B.Sc / B.Com', NULL, 5, 5),
('UPSC Aspirant', NULL, 6, 1), ('SSC / Banking', NULL, 6, 2),
('Railways', NULL, 6, 3),
('DSA & Coding', NULL, 7, 1), ('Aptitude & Reasoning', NULL, 7, 2),
('Tech Interview', NULL, 8, 1), ('HR Interview', NULL, 8, 2);

-- ============================================================
-- STREAMS
-- ============================================================
INSERT INTO streams (name, slug, description) VALUES
('MPC (Math, Physics, Chemistry)', 'mpc', 'Engineering and technical sciences stream'),
('BiPC (Biology, Physics, Chemistry)', 'bipc', 'Medical and biological sciences stream'),
('CEC (Commerce, Economics, Civics)', 'cec', 'Commerce stream with economics'),
('MEC (Math, Economics, Commerce)', 'mec', 'Commerce stream with mathematics'),
('General / Not Applicable', 'general', 'No specific stream');

-- ============================================================
-- SUBJECTS
-- ============================================================
INSERT INTO subjects (name, slug, icon, color, life_stage_id, grade_id, stream_id) VALUES
-- Class 9-10
('Mathematics', 'mathematics-9-10', '📐', '#4F46E5', 2, NULL, NULL),
('Science', 'science-9-10', '🔬', '#10B981', 2, NULL, NULL),
('English', 'english-9-10', '📚', '#F59E0B', 2, NULL, NULL),
('Social Studies', 'social-studies-9-10', '🌍', '#EC4899', 2, NULL, NULL),
-- Intermediate MPC
('Mathematics (Inter)', 'mathematics-inter', '📐', '#4F46E5', 3, NULL, 1),
('Physics', 'physics-inter', '⚡', '#7C3AED', 3, NULL, 1),
('Chemistry', 'chemistry-inter', '🧪', '#10B981', 3, NULL, 1),
-- Intermediate BiPC
('Biology', 'biology-inter', '🧬', '#06B6D4', 3, NULL, 2),
-- Entrance Exams
('JEE Mathematics', 'jee-math', '📐', '#4F46E5', 4, NULL, NULL),
('JEE Physics', 'jee-physics', '⚡', '#7C3AED', 4, NULL, NULL),
('JEE Chemistry', 'jee-chemistry', '🧪', '#10B981', 4, NULL, NULL),
('NEET Biology', 'neet-biology', '🧬', '#06B6D4', 4, NULL, NULL),
-- Competitive
('General Knowledge', 'general-knowledge', '🌐', '#F59E0B', 6, NULL, NULL),
('Reasoning', 'reasoning', '🧠', '#EF4444', 6, NULL, NULL),
('English Grammar', 'english-grammar', '📝', '#8B5CF6', 6, NULL, NULL),
-- Career Skills
('Data Structures & Algorithms', 'dsa', '💻', '#0EA5E9', 7, NULL, NULL),
('Aptitude', 'aptitude', '🎯', '#F97316', 7, NULL, NULL),
('Logical Reasoning', 'logical-reasoning', '🧩', '#A855F7', 7, NULL, NULL),
-- Interview
('Technical Interview', 'tech-interview', '🖥️', '#14B8A6', 8, NULL, NULL),
('HR Interview', 'hr-interview', '🤝', '#F43F5E', 8, NULL, NULL);

-- ============================================================
-- TOPICS
-- ============================================================
INSERT INTO topics (subject_id, name, slug, sort_order) VALUES
-- Mathematics 9-10
(1, 'Number Systems', 'number-systems', 1),
(1, 'Algebra', 'algebra', 2),
(1, 'Geometry', 'geometry', 3),
(1, 'Trigonometry', 'trigonometry', 4),
(1, 'Statistics & Probability', 'statistics-probability', 5),
-- Science 9-10
(2, 'Matter in Our Surroundings', 'matter-surroundings', 1),
(2, 'Force and Laws of Motion', 'force-motion', 2),
(2, 'Atoms and Molecules', 'atoms-molecules', 3),
(2, 'Cell Biology', 'cell-biology', 4),
-- JEE Math
(9, 'Coordinate Geometry', 'coordinate-geometry', 1),
(9, 'Calculus', 'calculus', 2),
(9, 'Permutation & Combination', 'permutation-combination', 3),
-- DSA
(16, 'Arrays & Strings', 'arrays-strings', 1),
(16, 'Linked Lists', 'linked-lists', 2),
(16, 'Trees & Graphs', 'trees-graphs', 3),
(16, 'Dynamic Programming', 'dynamic-programming', 4),
-- Aptitude
(17, 'Time & Work', 'time-work', 1),
(17, 'Speed & Distance', 'speed-distance', 2),
(17, 'Profit & Loss', 'profit-loss', 3),
(17, 'Percentages', 'percentages', 4);

-- ============================================================
-- ACHIEVEMENTS
-- ============================================================
INSERT INTO achievements (name, description, icon, badge_color, criteria_type, criteria_value) VALUES
('First Steps', 'Completed your first quiz!', '🎯', '#10B981', 'first_quiz', 1),
('Quiz Rookie', 'Completed 5 quizzes', '⭐', '#F59E0B', 'quiz_count', 5),
('Quiz Explorer', 'Completed 25 quizzes', '🚀', '#4F46E5', 'quiz_count', 25),
('Quiz Master', 'Completed 100 quizzes', '👑', '#7C3AED', 'quiz_count', 100),
('Perfect Score', 'Got 100% on any quiz', '💯', '#EF4444', 'perfect_score', 100),
('Hot Streak', 'Maintained a 7-day streak', '🔥', '#F97316', 'streak', 7),
('Unstoppable', 'Maintained a 30-day streak', '⚡', '#0EA5E9', 'streak', 30),
('Hard Mode Hero', 'Passed a hard difficulty quiz', '🏆', '#DC2626', 'pass_hard', 1),
('Stage Completer', 'Completed all quizzes in a stage', '🎓', '#8B5CF6', 'stage_complete', 1);

-- ============================================================
-- ADMIN USER (default admin account)
-- ============================================================
-- Password: Admin@123 (bcrypt hash — change in production)
INSERT INTO users (name, email, password_hash, role) VALUES
('QuizVerse Admin', 'admin@quizverse.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeqhI1RVHLSxBr2Oi', 'admin');

INSERT INTO user_profiles (user_id) VALUES (1);

-- ============================================================
-- SAMPLE QUESTIONS — Mathematics Class 9-10 (Algebra & General)
-- ============================================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(2, 1, 'If α and β are the zeroes of the quadratic polynomial f(x) = x² - p(x + 1) - c, then (α + 1)(β + 1) is equal to:', 'mcq', 'hard', 'f(x) = x² - px - p - c. Sum of roots (α+β) = p. Product of roots (αβ) = -(p+c). Therefore, (α+1)(β+1) = αβ + α + β + 1 = -(p+c) + p + 1 = 1 - c.'),
(2, 1, 'The roots of the quadratic equation 2x² - x - 6 = 0 are:', 'mcq', 'medium', 'Using splitting the middle term: 2x² - 4x + 3x - 6 = 0 => 2x(x - 2) + 3(x - 2) = 0 => (2x + 3)(x - 2) = 0. Therefore x = 2 or x = -3/2.'),
(2, 1, 'If the system of equations 2x + 3y = 7 and 2ax + (a+b)y = 28 has infinitely many solutions, then:', 'mcq', 'hard', 'For infinitely many solutions, a1/a2 = b1/b2 = c1/c2. So, 2/(2a) = 3/(a+b) = 7/28. From 7/28 = 1/4, we get 2/(2a) = 1/4 => a = 4. And 3/(a+b) = 1/4 => a+b = 12 => b = 8.'),
(2, 1, 'The sum of the first n terms of an AP is 3n² + 5n. Which term of this AP is 164?', 'mcq', 'medium', 'Sn = 3n² + 5n. S(n-1) = 3(n-1)² + 5(n-1) = 3n² - n - 2. nth term = Sn - S(n-1) = 6n + 2. We set 6n + 2 = 164 => 6n = 162 => n = 27. So, it is the 27th term.'),
(2, 1, 'If the nth term of an AP is (2n + 1), then the sum of its first three terms is ___', 'fill_blank', 'easy', 'The first three terms are 3, 5, 7. Their sum is 3 + 5 + 7 = 15.'),
(1, 1, 'Which of the following numbers is a rational number?', 'mcq', 'easy', 'A rational number can be expressed as p/q. √225 = 15, which is a rational number.'),
(1, 1, 'The HCF of 96 and 404 is:', 'mcq', 'medium', 'Prime factorization: 96 = 2^5 * 3, 404 = 2^2 * 101. The highest common factor is 2^2 = 4.'),
(3, 1, 'The ratio in which the y-axis divides the line segment joining the points (5, -6) and (-1, -4) is:', 'mcq', 'hard', 'Let the ratio be k:1. X-coordinate on y-axis is 0. So, (k(-1) + 1(5))/(k+1) = 0 => -k + 5 = 0 => k = 5. So the ratio is 5:1.'),
(4, 1, 'If sin θ + cos θ = √2, then evaluate tan θ + cot θ.', 'mcq', 'hard', 'Square both sides: sin²θ + cos²θ + 2sinθcosθ = 2 => 1 + 2sinθcosθ = 2 => sinθcosθ = 1/2. Now tan θ + cot θ = (sinθ/cosθ) + (cosθ/sinθ) = (sin²θ+cos²θ)/(sinθcosθ) = 1/(1/2) = 2.'),
(4, 1, 'The value of (sin 30° + cos 30°) - (sin 60° + cos 60°) is:', 'mcq', 'easy', 'Since sin 30° = cos 60° and cos 30° = sin 60°, the expression evaluates to 0.');

-- Options for Q1
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(1, 'c - 1', FALSE, 1), (1, '1 - c', TRUE, 2), (1, 'c', FALSE, 3), (1, '1 + c', FALSE, 4);
-- Options for Q2
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(2, '2, -3/2', TRUE, 1), (2, '-2, 3/2', FALSE, 2), (2, '2, 3/2', FALSE, 3), (2, '-2, -3/2', FALSE, 4);
-- Options for Q3
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(3, 'a = 4, b = 8', TRUE, 1), (3, 'a = 8, b = 4', FALSE, 2), (3, 'a = 2, b = 4', FALSE, 3), (3, 'a = 4, b = 4', FALSE, 4);
-- Options for Q4
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(4, '26th', FALSE, 1), (4, '27th', TRUE, 2), (4, '28th', FALSE, 3), (4, '29th', FALSE, 4);
-- Q5 fill blank has no options
-- Options for Q6
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(6, '√23', FALSE, 1), (6, '√225', TRUE, 2), (6, '0.1010010001...', FALSE, 3), (6, 'π', FALSE, 4);
-- Options for Q7
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(7, '4', TRUE, 1), (7, '8', FALSE, 2), (7, '16', FALSE, 3), (7, '2', FALSE, 4);
-- Options for Q8
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(8, '1:5', FALSE, 1), (8, '5:1', TRUE, 2), (8, '2:3', FALSE, 3), (8, '3:2', FALSE, 4);
-- Options for Q9
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(9, '1', FALSE, 1), (9, '2', TRUE, 2), (9, '√2', FALSE, 3), (9, '0', FALSE, 4);
-- Options for Q10
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(10, '-1', FALSE, 1), (10, '0', TRUE, 2), (10, '1', FALSE, 3), (10, '2', FALSE, 4);

-- ============================================================
-- SAMPLE QUESTIONS — DSA
-- ============================================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(13, 16, 'Which of the following sorting algorithms provides the best worst-case time complexity?', 'mcq', 'medium', 'Merge Sort guarantees O(n log n) time complexity even in the worst case, whereas Quick Sort can degrade to O(n²).'),
(13, 16, 'What is the maximum number of nodes in a binary tree of depth k? (Assuming root is at depth 0)', 'mcq', 'medium', 'The maximum number of nodes in a binary tree of depth k is 2^(k+1) - 1. For example, depth 0 has 2^1 - 1 = 1 node.'),
(13, 16, 'In a hash table in which collisions are resolved by chaining, what is the worst-case time complexity of a search operation?', 'mcq', 'medium', 'If all keys hash to the same bucket, the search degenerates into a linear search over a linked list, taking O(n) time.'),
(14, 16, 'Which data structure is typically used to implement Breadth-First Search (BFS)?', 'mcq', 'easy', 'BFS uses a Queue to explore neighbors level by level (FIFO). Depth-First Search (DFS) uses a Stack.'),
(16, 16, 'The Knapsack problem is a classic example of which algorithmic paradigm?', 'mcq', 'easy', 'The 0/1 Knapsack problem is solved optimally using Dynamic Programming by breaking it down into subproblems and storing their solutions.');

INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(11, 'Quick Sort', FALSE, 1), (11, 'Merge Sort', TRUE, 2), (11, 'Bubble Sort', FALSE, 3), (11, 'Selection Sort', FALSE, 4);
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(12, '2^k', FALSE, 1), (12, '2^(k+1)', FALSE, 2), (12, '2^(k+1) - 1', TRUE, 3), (12, '2^k - 1', FALSE, 4);
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(13, 'O(1)', FALSE, 1), (13, 'O(log n)', FALSE, 2), (13, 'O(n)', TRUE, 3), (13, 'O(n log n)', FALSE, 4);
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(14, 'Stack', FALSE, 1), (14, 'Queue', TRUE, 2), (14, 'Heap', FALSE, 3), (14, 'Trie', FALSE, 4);
INSERT INTO options (question_id, option_text, is_correct, sort_order) VALUES
(15, 'Greedy Method', FALSE, 1), (15, 'Dynamic Programming', TRUE, 2), (15, 'Divide and Conquer', FALSE, 3), (15, 'Backtracking', FALSE, 4);

-- ============================================================
-- SAMPLE QUIZZES
-- ============================================================
INSERT INTO quizzes (title, description, subject_id, topic_id, life_stage_id, grade_id, duration_seconds, total_marks, pass_percentage, negative_marking, difficulty, created_by) VALUES
('Algebra Mastery Challenge', 'Test your algebra fundamentals with advanced polynomial and AP questions.', 1, 2, 2, 10, 900, 10, 40, FALSE, 'medium', 1),
('Mathematics Final Exam - Class 10', 'Comprehensive Math quiz covering Algebra, Geometry, and Trigonometry.', 1, NULL, 2, 10, 1800, 20, 35, FALSE, 'hard', 1),
('DSA & Coding Fundamentals', 'Core data structures, algorithms, sorting, and time complexities.', 16, 13, 7, NULL, 1200, 15, 50, FALSE, 'medium', 1);

-- Link questions to quizzes
INSERT INTO quiz_questions (quiz_id, question_id, marks, sort_order) VALUES
(1, 1, 2, 1), (1, 2, 2, 2), (1, 3, 2, 3), (1, 4, 2, 4), (1, 5, 2, 5),
(2, 1, 2, 1), (2, 2, 2, 2), (2, 3, 2, 3), (2, 4, 2, 4), (2, 5, 2, 5),
(2, 6, 2, 6), (2, 7, 2, 7), (2, 8, 2, 8), (2, 9, 2, 9), (2, 10, 2, 10),
(3, 11, 3, 1), (3, 12, 3, 2), (3, 13, 3, 3), (3, 14, 3, 4), (3, 15, 3, 5);
