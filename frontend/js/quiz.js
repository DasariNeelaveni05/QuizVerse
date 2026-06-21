/* ─────────────────────────────────────────────────────
   QuizVerse — Quiz Engine (Exam Mode)
   ───────────────────────────────────────────────────── */

const QuizEngine = {
  quizId: null,
  attemptId: null,
  questions: [],
  currentQuestionIndex: 0,
  userAnswers: {}, // Maps questionId -> { selected_option_id, fill_blank_answer }
  timerInterval: null,
  secondsRemaining: 0,
  totalSeconds: 0,

  async init(quizId) {
    this.quizId = quizId;
    this.questions = [];
    this.currentQuestionIndex = 0;
    this.userAnswers = {};
    
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    this.renderLoading();
    await this.startQuizSession();
    this.bindEvents();
  },

  renderLoading() {
    const titleBar = document.getElementById('quiz-title-bar');
    if (titleBar) titleBar.textContent = 'Loading Quiz...';
    
    const questionPanel = document.getElementById('question-panel');
    if (questionPanel) {
      questionPanel.innerHTML = `
        <div class="skeleton" style="height: 30px; width: 60%; margin-bottom: 20px;"></div>
        <div class="skeleton" style="height: 100px; margin-bottom: 30px;"></div>
        <div class="skeleton" style="height: 50px; margin-bottom: 10px;"></div>
        <div class="skeleton" style="height: 50px; margin-bottom: 10px;"></div>
        <div class="skeleton" style="height: 50px; margin-bottom: 10px;"></div>
      `;
    }
  },

  async startQuizSession() {
    try {
      const data = await API.post(`/quiz/${this.quizId}/start`);
      
      this.attemptId = data.attempt_id;
      this.secondsRemaining = data.remaining_seconds;
      this.totalSeconds = data.remaining_seconds || 1800;
      this.questions = data.questions;

      // Update quiz title
      const titleBar = document.getElementById('quiz-title-bar');
      if (titleBar) titleBar.textContent = data.quiz_title || 'Quiz Session';

      // Initialize user answers state (blank)
      this.questions.forEach(q => {
        this.userAnswers[q.id] = {
          selected_option_id: null,
          fill_blank_answer: ''
        };
      });

      // Render navigation sidebar
      this.renderSidebarNav();

      // Load first question
      this.goToQuestion(0);

      // Start timer countdown
      this.startTimer();

    } catch (err) {
      showToast(err.message || 'Failed to start quiz session', 'error');
      console.error(err);
      window.AppRouter.navigate('dashboard');
    }
  },

  renderSidebarNav() {
    const navGrid = document.getElementById('question-nav');
    if (!navGrid) return;

    navGrid.innerHTML = '';
    this.questions.forEach((q, idx) => {
      const dot = document.createElement('button');
      dot.className = 'nav-dot';
      dot.id = `nav-dot-${idx}`;
      dot.textContent = idx + 1;
      
      dot.addEventListener('click', () => {
        this.goToQuestion(idx);
      });

      navGrid.appendChild(dot);
    });
  },

  goToQuestion(index) {
    if (index < 0 || index >= this.questions.length) return;
    
    // Save current FIB answer before switching
    this.saveFIBAnswer();

    this.currentQuestionIndex = index;
    
    // Render current question
    this.renderQuestion(this.questions[index]);

    // Update active nav dot
    document.querySelectorAll('.question-nav .nav-dot').forEach((dot, idx) => {
      dot.classList.remove('active');
      if (idx === index) {
        dot.classList.add('active');
      }
    });

    // Update progress text & bar
    const progressText = document.getElementById('quiz-progress-text');
    if (progressText) {
      progressText.textContent = `Question ${index + 1} of ${this.questions.length}`;
    }

    const progressBar = document.getElementById('quiz-progress-fill');
    if (progressBar) {
      const pct = ((index + 1) / this.questions.length) * 100;
      progressBar.style.width = `${pct}%`;
    }
  },

  renderQuestion(question) {
    const container = document.getElementById('question-panel');
    if (!container) return;

    container.innerHTML = '';

    const numSpan = document.createElement('div');
    numSpan.className = 'qp-question-num';
    numSpan.textContent = `Question ${this.currentQuestionIndex + 1} • ${question.difficulty} (${question.marks} marks)`;
    container.appendChild(numSpan);

    const textDiv = document.createElement('div');
    textDiv.className = 'qp-question-text';
    textDiv.textContent = question.question_text;
    container.appendChild(textDiv);

    // If there is an image
    if (question.image_url) {
      const img = document.createElement('img');
      img.src = question.image_url;
      img.alt = 'Question visual context';
      img.style.maxHeight = '200px';
      img.style.borderRadius = 'var(--radius-md)';
      img.style.marginBottom = 'var(--space-lg)';
      container.appendChild(img);
    }

    // Render option controls depending on type
    const saved = this.userAnswers[question.id] || { selected_option_id: null, fill_blank_answer: '' };

    if (question.question_type === 'mcq' || question.question_type === 'true_false') {
      const optionsGrid = document.createElement('div');
      optionsGrid.className = 'options-grid';

      question.options.forEach((opt, oIdx) => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'option-btn';
        if (saved.selected_option_id === opt.id) {
          optionBtn.classList.add('selected');
        }

        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        optionBtn.innerHTML = `
          <span class="option-letter">${letters[oIdx] || oIdx + 1}</span>
          <span class="option-text">${opt.option_text}</span>
        `;

        optionBtn.addEventListener('click', () => {
          document.querySelectorAll('.options-grid .option-btn').forEach(btn => btn.classList.remove('selected'));
          optionBtn.classList.add('selected');
          
          this.userAnswers[question.id].selected_option_id = opt.id;
          
          // Update dot state to answered
          const dot = document.getElementById(`nav-dot-${this.currentQuestionIndex}`);
          if (dot) dot.classList.add('answered');
        });

        optionsGrid.appendChild(optionBtn);
      });

      container.appendChild(optionsGrid);
    } 
    else if (question.question_type === 'fill_blank') {
      const fibContainer = document.createElement('div');
      fibContainer.className = 'fib-container';
      fibContainer.innerHTML = `
        <label style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-xs); display: block; font-weight: 600;">Your Answer</label>
        <input type="text" id="fib-answer-input" class="fib-input" placeholder="Type your answer here..." value="${saved.fill_blank_answer || ''}" />
      `;

      container.appendChild(fibContainer);
    }

    // Previous / Next Buttons at bottom of question panel
    const navActions = document.createElement('div');
    navActions.className = 'quiz-nav-actions';
    
    const prevBtn = document.createElement('button');
    prevBtn.className = 'btn btn-ghost';
    prevBtn.textContent = '← Previous';
    prevBtn.disabled = this.currentQuestionIndex === 0;
    prevBtn.addEventListener('click', () => this.goToQuestion(this.currentQuestionIndex - 1));

    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-primary';
    if (this.currentQuestionIndex === this.questions.length - 1) {
      nextBtn.textContent = 'Finish Quiz ✔';
      nextBtn.className = 'btn btn-success';
    } else {
      nextBtn.textContent = 'Next →';
    }
    nextBtn.addEventListener('click', () => {
      if (this.currentQuestionIndex === this.questions.length - 1) {
        this.openSubmitModal();
      } else {
        this.goToQuestion(this.currentQuestionIndex + 1);
      }
    });

    navActions.appendChild(prevBtn);
    navActions.appendChild(nextBtn);
    container.appendChild(navActions);
  },

  saveFIBAnswer() {
    if (this.questions.length === 0) return;
    const currentQ = this.questions[this.currentQuestionIndex];
    if (currentQ && currentQ.question_type === 'fill_blank') {
      const input = document.getElementById('fib-answer-input');
      if (input) {
        const value = input.value.trim();
        this.userAnswers[currentQ.id].fill_blank_answer = value;

        const dot = document.getElementById(`nav-dot-${this.currentQuestionIndex}`);
        if (dot) {
          if (value !== '') {
            dot.classList.add('answered');
          } else {
            dot.classList.remove('answered');
          }
        }
      }
    }
  },

  startTimer() {
    const display = document.getElementById('timer-display');
    const wrap = document.getElementById('quiz-timer');
    if (!display || !wrap) return;

    const updateDisplay = () => {
      const mins = Math.floor(this.secondsRemaining / 60);
      const secs = this.secondsRemaining % 60;
      
      display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      
      const pct = (this.secondsRemaining / this.totalSeconds) * 100;
      
      wrap.classList.remove('timer-safe', 'timer-warning', 'timer-critical');
      
      if (pct > 50) {
        wrap.classList.add('timer-safe');
      } else if (pct > 20) {
        wrap.classList.add('timer-warning');
      } else {
        wrap.classList.add('timer-critical');
      }
    };

    updateDisplay();

    this.timerInterval = setInterval(() => {
      this.secondsRemaining--;
      if (this.secondsRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.secondsRemaining = 0;
        updateDisplay();
        showToast('Time is up! Submitting quiz automatically.', 'warning');
        this.submitQuiz(true);
      } else {
        updateDisplay();
      }
    }, 1000);
  },

  bindEvents() {
    const submitBtn = document.getElementById('submit-quiz-btn');
    if (submitBtn) {
      // replace to remove duplicate events
      submitBtn.replaceWith(submitBtn.cloneNode(true));
    }

    document.getElementById('submit-quiz-btn').addEventListener('click', () => {
      this.openSubmitModal();
    });

    // Modal close events
    const modalCancel = document.getElementById('modal-cancel');
    if (modalCancel) {
      modalCancel.addEventListener('click', () => {
        document.getElementById('submit-modal').classList.add('hidden');
      });
    }

    const modalConfirm = document.getElementById('modal-confirm');
    if (modalConfirm) {
      modalConfirm.addEventListener('click', () => {
        this.submitQuiz(false);
      });
    }
  },

  openSubmitModal() {
    this.saveFIBAnswer();

    let answered = 0;
    this.questions.forEach(q => {
      const ans = this.userAnswers[q.id];
      if (q.question_type === 'fill_blank') {
        if (ans.fill_blank_answer && ans.fill_blank_answer.trim() !== '') answered++;
      } else {
        if (ans.selected_option_id) answered++;
      }
    });

    const skipped = this.questions.length - answered;

    const ansSpan = document.getElementById('modal-answered');
    if (ansSpan) ansSpan.textContent = answered;

    const skipSpan = document.getElementById('modal-skipped');
    if (skipSpan) skipSpan.textContent = skipped;

    document.getElementById('submit-modal').classList.remove('hidden');
  },

  async submitQuiz(isTimeout = false) {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    
    // Hide modal
    const modal = document.getElementById('submit-modal');
    if (modal) modal.classList.add('hidden');

    this.saveFIBAnswer();

    // Prepare payload answers
    const payloadAnswers = Object.keys(this.userAnswers).map(qid => {
      const ans = this.userAnswers[qid];
      return {
        question_id: parseInt(qid),
        selected_option_id: ans.selected_option_id,
        fill_blank_answer: ans.fill_blank_answer
      };
    });

    try {
      const data = await API.post(`/quiz/${this.quizId}/submit`, {
        attempt_id: this.attemptId,
        answers: payloadAnswers
      });

      showToast('Quiz submitted successfully!', 'success');
      
      // Store current result data globally in Results controller
      window.ResultsData = data;
      
      // Navigate to results view
      window.AppRouter.navigate('results', this.attemptId);

    } catch (err) {
      showToast(err.message || 'Failed to submit quiz', 'error');
      console.error(err);
    }
  }
};

window.QuizEngine = QuizEngine;
