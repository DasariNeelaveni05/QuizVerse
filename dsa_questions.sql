-- ============================================
-- DSA & CODING FUNDAMENTALS - Real Question Bank
-- For: Degree/B.Tech students (Career Skills stage)
-- ============================================

USE quizverse;

-- 1. Get subject_id for DSA (assuming it's under a B.Tech grade)
-- If subject doesn't exist yet, create it under a degree-stage grade.
-- Adjust grade_id (7) based on your actual degree grade row.

INSERT OR IGNORE INTO subjects (grade_id, name, slug, icon, color) VALUES (7, 'DSA & Coding Fundamentals', 'dsa', '💻', '#4F46E5');

-- If no btech grade exists, fallback: insert directly with a known grade_id
-- (Replace 7 with your actual grade_id from your DB)
-- INSERT OR IGNORE INTO subjects (grade_id, name, slug, icon, color) VALUES (7, 'DSA & Coding Fundamentals', 'dsa', '💻', '#4F46E5');

SET @subject_id = (SELECT id FROM subjects WHERE slug = 'dsa' LIMIT 1);

-- 2. Topics
INSERT OR IGNORE INTO topics (subject_id, name, slug) VALUES
(@subject_id, 'Arrays & Strings', 'arrays-strings'),
(@subject_id, 'Linked Lists', 'linked-lists'),
(@subject_id, 'Time & Space Complexity', 'time-space-complexity'),
(@subject_id, 'Recursion & Backtracking', 'recursion-backtracking'),
(@subject_id, 'Sorting & Searching', 'sorting-searching'),
(@subject_id, 'Stacks & Queues', 'stacks-queues'),
(@subject_id, 'Trees & Graphs', 'trees-graphs');

SET @t_arrays = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Arrays & Strings');
SET @t_ll     = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Linked Lists');
SET @t_comp   = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Time & Space Complexity');
SET @t_rec    = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Recursion & Backtracking');
SET @t_sort   = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Sorting & Searching');
SET @t_stack  = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Stacks & Queues');
SET @t_tree   = (SELECT id FROM topics WHERE subject_id=@subject_id AND name='Trees & Graphs');

-- ============================================
-- QUESTIONS: Time & Space Complexity
-- ============================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(@t_comp, @subject_id, 'What is the time complexity of accessing an element in an array by its index?', 'mcq', 'easy',
 'Array indexing is O(1) because the memory address is calculated directly using base address + (index * element size).'),

(@t_comp, @subject_id, 'What is the worst-case time complexity of binary search on a sorted array of n elements?', 'mcq', 'medium',
 'Binary search repeatedly halves the search space, giving O(log n) time complexity.'),

(@t_comp, @subject_id, 'A nested loop where the outer loop runs n times and the inner loop runs n times has a time complexity of:', 'mcq', 'easy',
 'Two nested loops each running n times multiply to give O(n²) total iterations.'),

(@t_comp, @subject_id, 'Which sorting algorithm has the best average-case time complexity of O(n log n)?', 'mcq', 'medium',
 'Merge Sort, Quick Sort, and Heap Sort all have O(n log n) average case. Among the options, Merge Sort guarantees it even in worst case.'),

(@t_comp, @subject_id, 'Space complexity of an algorithm refers only to the space taken by the input data.', 'true_false', 'easy',
 'False. Space complexity includes both input space AND auxiliary/extra space used by the algorithm (variables, recursion stack, etc.).'),

(@t_comp, @subject_id, 'What is the time complexity of inserting an element at the beginning of an array of size n?', 'mcq', 'medium',
 'Inserting at the start requires shifting all n existing elements one position right, giving O(n).');

-- Options for Q1 (array access)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', TRUE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of accessing%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of accessing%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 3 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of accessing%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 4 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of accessing%';

-- Options for Q2 (binary search)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the worst-case time complexity of binary search%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', TRUE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the worst-case time complexity of binary search%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n log n)', FALSE, 3 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the worst-case time complexity of binary search%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', FALSE, 4 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the worst-case time complexity of binary search%';

-- Options for Q3 (nested loops)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'A nested loop where the outer loop%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(2n)', FALSE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'A nested loop where the outer loop%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', TRUE, 3 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'A nested loop where the outer loop%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 4 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'A nested loop where the outer loop%';

-- Options for Q4 (sorting)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Bubble Sort', FALSE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Which sorting algorithm has the best average%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Merge Sort', TRUE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Which sorting algorithm has the best average%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Selection Sort', FALSE, 3 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Which sorting algorithm has the best average%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Insertion Sort', FALSE, 4 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Which sorting algorithm has the best average%';

-- Options for Q5 (true/false space complexity)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'True', FALSE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Space complexity of an algorithm refers only%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'False', TRUE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'Space complexity of an algorithm refers only%';

-- Options for Q6 (insert at beginning)
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', FALSE, 1 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of inserting an element at the beginning%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 2 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of inserting an element at the beginning%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', TRUE, 3 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of inserting an element at the beginning%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 4 FROM questions WHERE topic_id=@t_comp AND question_text LIKE 'What is the time complexity of inserting an element at the beginning%';


-- ============================================
-- QUESTIONS: Arrays & Strings
-- ============================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(@t_arrays, @subject_id, 'Which data structure stores elements in contiguous memory locations?', 'mcq', 'easy',
 'Arrays store elements in contiguous memory, enabling O(1) random access via index.'),

(@t_arrays, @subject_id, 'What will be the output of: given array [3, 1, 4, 1, 5], the number of times 1 appears?', 'mcq', 'easy',
 'The element 1 appears twice in the array [3, 1, 4, 1, 5].'),

(@t_arrays, @subject_id, 'Reversing a string of length n using a two-pointer technique takes how much time?', 'mcq', 'medium',
 'Two-pointer reversal swaps characters from both ends moving inward, requiring n/2 swaps, which is O(n).'),

(@t_arrays, @subject_id, 'Which method is used to check if two strings are anagrams of each other efficiently?', 'mcq', 'medium',
 'Sorting both strings and comparing, or using a character frequency count (hashmap), are standard efficient approaches — frequency counting is O(n).'),

(@t_arrays, @subject_id, 'In a 0-indexed array of size 10, what is the index of the last element?', 'mcq', 'easy',
 'For a 0-indexed array of size n, the last valid index is n-1, so for size 10 it is index 9.');

-- Options for Arrays Q1
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Linked List', FALSE, 1 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which data structure stores elements in contiguous%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Array', TRUE, 2 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which data structure stores elements in contiguous%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Hash Map', FALSE, 3 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which data structure stores elements in contiguous%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Tree', FALSE, 4 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which data structure stores elements in contiguous%';

-- Options for Arrays Q2
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '1', FALSE, 1 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'What will be the output of: given array%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '2', TRUE, 2 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'What will be the output of: given array%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '3', FALSE, 3 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'What will be the output of: given array%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '0', FALSE, 4 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'What will be the output of: given array%';

-- Options for Arrays Q3
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', FALSE, 1 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Reversing a string of length n using a two-pointer%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', TRUE, 2 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Reversing a string of length n using a two-pointer%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 3 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Reversing a string of length n using a two-pointer%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 4 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Reversing a string of length n using a two-pointer%';

-- Options for Arrays Q4
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Compare lengths only', FALSE, 1 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which method is used to check if two strings are anagrams%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Character frequency count', TRUE, 2 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which method is used to check if two strings are anagrams%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Reverse one string', FALSE, 3 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which method is used to check if two strings are anagrams%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Convert to integer and compare', FALSE, 4 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'Which method is used to check if two strings are anagrams%';

-- Options for Arrays Q5
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '10', FALSE, 1 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'In a 0-indexed array of size 10%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '9', TRUE, 2 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'In a 0-indexed array of size 10%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '1', FALSE, 3 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'In a 0-indexed array of size 10%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, '0', FALSE, 4 FROM questions WHERE topic_id=@t_arrays AND question_text LIKE 'In a 0-indexed array of size 10%';


-- ============================================
-- QUESTIONS: Linked Lists
-- ============================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(@t_ll, @subject_id, 'What is the time complexity to insert a node at the head of a singly linked list?', 'mcq', 'easy',
 'Inserting at the head only requires updating the head pointer and the new node''s next pointer — O(1).'),

(@t_ll, @subject_id, 'To delete a node from a singly linked list given only a pointer to that node (not the head), what additional information is typically required?', 'mcq', 'hard',
 'In a singly linked list, you need the previous node''s reference to update its "next" pointer when deleting a node, since you cannot traverse backward.'),

(@t_ll, @subject_id, 'A doubly linked list node contains pointers to both its next and previous nodes.', 'true_false', 'easy',
 'True. Doubly linked list nodes have two pointers: one to the next node and one to the previous node, allowing traversal in both directions.'),

(@t_ll, @subject_id, 'What technique is commonly used to detect a cycle in a linked list?', 'mcq', 'medium',
 'Floyd''s Cycle Detection Algorithm (also called the "tortoise and hare" technique) uses two pointers moving at different speeds to detect cycles in O(n) time.'),

(@t_ll, @subject_id, 'What is the space complexity of reversing a singly linked list iteratively (in-place)?', 'mcq', 'medium',
 'Iterative in-place reversal only uses a few extra pointers (prev, curr, next), so it requires O(1) additional space.');

-- Options for LL Q1
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', TRUE, 1 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the time complexity to insert a node at the head%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 2 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the time complexity to insert a node at the head%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 3 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the time complexity to insert a node at the head%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 4 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the time complexity to insert a node at the head%';

-- Options for LL Q2
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The next node''s data', FALSE, 1 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'To delete a node from a singly linked list given only%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The previous node''s reference', TRUE, 2 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'To delete a node from a singly linked list given only%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The size of the list', FALSE, 3 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'To delete a node from a singly linked list given only%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Nothing else is needed', FALSE, 4 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'To delete a node from a singly linked list given only%';

-- Options for LL Q3
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'True', TRUE, 1 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'A doubly linked list node contains pointers%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'False', FALSE, 2 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'A doubly linked list node contains pointers%';

-- Options for LL Q4
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Binary Search', FALSE, 1 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What technique is commonly used to detect a cycle%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Floyd''s Cycle Detection (two-pointer)', TRUE, 2 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What technique is commonly used to detect a cycle%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Merge Sort', FALSE, 3 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What technique is commonly used to detect a cycle%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Dynamic Programming', FALSE, 4 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What technique is commonly used to detect a cycle%';

-- Options for LL Q5
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(1)', TRUE, 1 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the space complexity of reversing a singly linked list%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 2 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the space complexity of reversing a singly linked list%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 3 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the space complexity of reversing a singly linked list%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 4 FROM questions WHERE topic_id=@t_ll AND question_text LIKE 'What is the space complexity of reversing a singly linked list%';


-- ============================================
-- QUESTIONS: Stacks & Queues
-- ============================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(@t_stack, @subject_id, 'Which data structure follows the LIFO (Last In First Out) principle?', 'mcq', 'easy',
 'A Stack follows LIFO — the last element pushed is the first one popped.'),

(@t_stack, @subject_id, 'Which data structure is used to implement function call management (call stack) in programming languages?', 'mcq', 'medium',
 'The call stack is a Stack data structure — each function call is pushed, and returns pop it off in reverse order.'),

(@t_stack, @subject_id, 'A Queue follows the FIFO (First In First Out) principle.', 'true_false', 'easy',
 'True. In a Queue, the first element inserted (enqueued) is the first one removed (dequeued).'),

(@t_stack, @subject_id, 'Which application commonly uses a stack to check for balanced parentheses in an expression?', 'mcq', 'medium',
 'Stacks are used for balanced parentheses checking — opening brackets are pushed and matched/popped against closing brackets.');

-- Options for Stack Q1
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Queue', FALSE, 1 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure follows the LIFO%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Stack', TRUE, 2 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure follows the LIFO%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Array', FALSE, 3 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure follows the LIFO%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Tree', FALSE, 4 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure follows the LIFO%';

-- Options for Stack Q2
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Queue', FALSE, 1 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure is used to implement function call%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Stack', TRUE, 2 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure is used to implement function call%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Heap', FALSE, 3 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure is used to implement function call%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Graph', FALSE, 4 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which data structure is used to implement function call%';

-- Options for Stack Q3
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'True', TRUE, 1 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'A Queue follows the FIFO%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'False', FALSE, 2 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'A Queue follows the FIFO%';

-- Options for Stack Q4
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Sorting an array', FALSE, 1 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which application commonly uses a stack to check%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Balanced parentheses checking', TRUE, 2 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which application commonly uses a stack to check%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Finding shortest path', FALSE, 3 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which application commonly uses a stack to check%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Hashing keys', FALSE, 4 FROM questions WHERE topic_id=@t_stack AND question_text LIKE 'Which application commonly uses a stack to check%';


-- ============================================
-- QUESTIONS: Recursion & Backtracking
-- ============================================
INSERT INTO questions (topic_id, subject_id, question_text, question_type, difficulty, explanation) VALUES
(@t_rec, @subject_id, 'What is the base case in a recursive function?', 'mcq', 'easy',
 'The base case is the condition where the recursion stops and returns a value directly, preventing infinite recursion.'),

(@t_rec, @subject_id, 'What is the time complexity of calculating the nth Fibonacci number using plain (non-memoized) recursion?', 'mcq', 'hard',
 'Plain recursive Fibonacci makes two calls per call without caching results, leading to exponential time complexity O(2^n).'),

(@t_rec, @subject_id, 'Without a proper base case, a recursive function will cause:', 'mcq', 'easy',
 'Without a base case, recursion never terminates and keeps calling itself, eventually causing a Stack Overflow error.'),

(@t_rec, @subject_id, 'Backtracking is best described as:', 'mcq', 'medium',
 'Backtracking explores possible solutions and abandons (backtracks from) a path as soon as it determines that path cannot lead to a valid solution.');

-- Options for Recursion Q1
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The first line of the function', FALSE, 1 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the base case in a recursive%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The condition that stops further recursive calls', TRUE, 2 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the base case in a recursive%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'A loop inside the function', FALSE, 3 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the base case in a recursive%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'The return type of the function', FALSE, 4 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the base case in a recursive%';

-- Options for Recursion Q2
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n)', FALSE, 1 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the time complexity of calculating the nth Fibonacci%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(log n)', FALSE, 2 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the time complexity of calculating the nth Fibonacci%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(2^n)', TRUE, 3 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the time complexity of calculating the nth Fibonacci%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'O(n²)', FALSE, 4 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'What is the time complexity of calculating the nth Fibonacci%';

-- Options for Recursion Q3
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Faster execution', FALSE, 1 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Without a proper base case%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Stack overflow / infinite recursion', TRUE, 2 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Without a proper base case%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Compilation error', FALSE, 3 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Without a proper base case%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Better memory usage', FALSE, 4 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Without a proper base case%';

-- Options for Recursion Q4
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'A sorting technique', FALSE, 1 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Backtracking is best described as%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'Exploring solutions and abandoning invalid paths early', TRUE, 2 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Backtracking is best described as%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'A way to allocate memory', FALSE, 3 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Backtracking is best described as%';
INSERT INTO options (question_id, option_text, is_correct, sort_order)
SELECT id, 'A type of hashing', FALSE, 4 FROM questions WHERE topic_id=@t_rec AND question_text LIKE 'Backtracking is best described as%';


-- ============================================
-- CREATE THE QUIZ: DSA & Coding Fundamentals
-- ============================================
INSERT INTO quizzes (title, description, subject_id, life_stage_id, duration_seconds, total_marks, pass_percentage, negative_marking, negative_marks_per_wrong, difficulty, created_by)
VALUES ('DSA & Coding Fundamentals', 'Test your understanding of core Data Structures and Algorithms concepts essential for placements and coding interviews.', @subject_id, (SELECT id FROM life_stages WHERE slug="career" LIMIT 1), 1200, 20, 50, 1, 0.25, 'mixed', 1);

SET @quiz_id = last_insert_rowid();

-- Add all 20 questions to this quiz in order
INSERT INTO quiz_questions (quiz_id, question_id, sort_order)
SELECT @quiz_id, id, ROW_NUMBER() OVER (ORDER BY id)
FROM questions
WHERE topic_id IN (@t_arrays, @subject_id, @t_ll, @t_comp, @t_rec, @t_stack);

-- Update negative marks for this quiz's questions (0.25 negative marking - JEE/competitive style)
