/* ─────────────────────────────────────────────────────
   QuizVerse — Quiz Results Controller
   ───────────────────────────────────────────────────── */

const Results = {
  attemptId: null,
  quizId: null,

  async init(attemptId) {
    this.attemptId = attemptId;
    this.quizId = null;

    this.renderLoading();
    await this.loadResults();
  },

  renderLoading() {
    const pctText = document.getElementById('result-pct');
    if (pctText) pctText.textContent = '--%';

    const list = document.getElementById('results-review-list');
    if (list) {
      list.innerHTML = `
        <div class="review-item skeleton" style="height: 120px; margin-bottom: 15px;"></div>
        <div class="review-item skeleton" style="height: 120px; margin-bottom: 15px;"></div>
      `;
    }
  },

  async loadResults() {
    try {
      let attemptData = null;
      let questionsData = [];
      let achievements = [];

      // Check if we are resuming from a fresh submission in local cache
      if (window.ResultsData && parseInt(window.ResultsData.result.attempt_id) === parseInt(this.attemptId)) {
        attemptData = window.ResultsData.result;
        questionsData = window.ResultsData.questions;
        achievements = window.ResultsData.new_achievements || [];
        
        // Clean cache
        window.ResultsData = null;
      } else {
        // Fetch from API
        const data = await API.get(`/attempt/${this.attemptId}`);
        attemptData = {
          ...data.attempt,
          attempt_id: data.attempt.id,
          quiz_id: data.attempt.quiz_id,
          total_marks: data.attempt.quiz_total_marks
        };
        
        // Map keys to match submission return structure
        questionsData = data.answers.map(ans => ({
          id: ans.question_id,
          question_text: ans.question_text,
          question_type: ans.question_type,
          explanation: ans.explanation,
          selected_option_id: ans.selected_option_id,
          fill_blank_answer: ans.fill_blank_answer,
          is_correct: ans.is_correct,
          marks_earned: ans.marks_earned,
          options: ans.options
        }));
      }

      this.quizId = attemptData.quiz_id;

      // Render Score Widget Ring
      const pct = parseFloat(attemptData.percentage);
      const ringFill = document.getElementById('ring-fill');
      if (ringFill) {
        const circum = 314; // circumference for radius 50
        const offset = circum - (pct / 100) * circum;
        ringFill.style.strokeDashoffset = offset;
        
        // Change color based on success
        if (attemptData.passed) {
          ringFill.style.stroke = 'var(--success)';
        } else {
          ringFill.style.stroke = 'var(--danger)';
        }
      }

      const pctText = document.getElementById('result-pct');
      if (pctText) {
        // Animate counter
        let start = 0;
        const duration = 1500;
        const step = (timestamp) => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          // Ease out cubic
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const currentPct = Math.round(easeOut * pct);
          pctText.textContent = `${currentPct}%`;
          if (progress < 1) {
            window.requestAnimationFrame(step);
          }
        };
        window.requestAnimationFrame(step);
      }

      // Update quiz title
      const titleText = document.getElementById('results-quiz-title');
      if (titleText) titleText.textContent = attemptData.title || 'Quiz Results';

      // Update badge with motivational messaging
      const badge = document.getElementById('result-badge');
      if (badge) {
        badge.className = 'result-badge';
        if (attemptData.passed) {
          badge.classList.add('passed');
          if (pct === 100) badge.textContent = 'PERFECT SCORE! 🌟';
          else if (pct >= 80) badge.textContent = 'EXCELLENT WORK! 🔥';
          else badge.textContent = 'PASSED! 👍';
          // Fire confetti!
          this.launchConfetti();
        } else {
          badge.classList.add('failed');
          badge.textContent = 'KEEP PRACTICING! 💪';
        }
      }

      // Update Stats counters
      const correctVal = document.getElementById('rs-correct');
      if (correctVal) correctVal.textContent = attemptData.correct_count;

      const wrongVal = document.getElementById('rs-wrong');
      if (wrongVal) wrongVal.textContent = attemptData.wrong_count;

      const skipVal = document.getElementById('rs-skipped');
      if (skipVal) skipVal.textContent = attemptData.skipped_count;

      const scoreVal = document.getElementById('rs-score');
      if (scoreVal) scoreVal.textContent = `${parseFloat(attemptData.score).toFixed(1)} / ${attemptData.total_marks}`;

      // Set button triggers
      this.bindButtons(attemptData.quiz_id);

      // Render achievements
      this.renderAchievements(achievements);

      // Render detailed question review
      this.renderQuestionReview(questionsData);

    } catch (err) {
      showToast('Failed to load quiz results details', 'error');
      console.error(err);
      window.AppRouter.navigate('dashboard');
    }
  },

  bindButtons(quizId) {
    const btnLB = document.getElementById('res-leaderboard-btn');
    if (btnLB) {
      btnLB.replaceWith(btnLB.cloneNode(true));
      document.getElementById('res-leaderboard-btn').addEventListener('click', () => {
        window.AppRouter.navigate('leaderboard', quizId);
      });
    }

    const btnRetake = document.getElementById('res-retake-btn');
    if (btnRetake) {
      btnRetake.replaceWith(btnRetake.cloneNode(true));
      document.getElementById('res-retake-btn').addEventListener('click', () => {
        window.AppRouter.navigate('quiz', quizId);
      });
    }

    const btnDash = document.getElementById('res-dashboard-btn');
    if (btnDash) {
      btnDash.replaceWith(btnDash.cloneNode(true));
      document.getElementById('res-dashboard-btn').addEventListener('click', () => {
        window.AppRouter.navigate('dashboard');
      });
    }
  },

  renderAchievements(achievements) {
    const pop = document.getElementById('achievement-popup');
    const list = document.getElementById('achievement-list');
    if (!pop || !list) return;

    if (!achievements || achievements.length === 0) {
      pop.classList.add('hidden');
      return;
    }

    pop.classList.remove('hidden');
    list.innerHTML = '';

    achievements.forEach(ach => {
      const card = document.createElement('div');
      card.className = 'stat-card glass-card'; // Reuse stats styling for achievements
      card.style.margin = '10px 0';
      card.style.borderColor = 'rgba(245,158,11,0.4)';
      card.style.boxShadow = '0 0 15px rgba(245,158,11,0.2)';

      card.innerHTML = `
        <div class="stat-icon" style="background: rgba(245,158,11,0.15); font-size: 1.8rem;">
          ${ach.icon || '🏆'}
        </div>
        <div class="stat-info" style="align-items: flex-start; text-align: left;">
          <div class="stat-val" style="font-size: var(--font-size-base); color: var(--warning);">${ach.name}</div>
          <div class="stat-name">${ach.description}</div>
        </div>
      `;
      list.appendChild(card);
    });
  },

  renderQuestionReview(questions) {
    const list = document.getElementById('results-review-list');
    if (!list) return;

    list.innerHTML = '';
    questions.forEach((q, idx) => {
      const item = document.createElement('div');
      item.className = 'review-item';

      let statusHTML = '';
      let statusClass = 'skipped';
      let statusText = 'SKIPPED';

      const isSkipped = q.question_type === 'fill_blank' 
        ? (!q.fill_blank_answer || q.fill_blank_answer.trim() === '')
        : !q.selected_option_id;

      if (!isSkipped) {
        statusClass = q.is_correct ? 'correct' : 'wrong';
        statusText = q.is_correct ? 'CORRECT' : 'INCORRECT';
      }

      statusHTML = `<span class="review-status ${statusClass}">${statusText} (${parseFloat(q.marks_earned).toFixed(2)} marks)</span>`;

      item.innerHTML = `
        <div class="review-header">
          <strong>Question ${idx + 1}</strong>
          ${statusHTML}
        </div>
        <div class="review-question">${q.question_text}</div>
      `;

      // Render options/answers based on type
      if (q.question_type === 'mcq' || q.question_type === 'true_false') {
        const reviewOpts = document.createElement('div');
        reviewOpts.className = 'review-options';

        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        q.options.forEach((opt, oIdx) => {
          const optDiv = document.createElement('div');
          optDiv.className = 'review-option';
          
          if (opt.is_correct) {
            optDiv.classList.add('correct');
          } else if (q.selected_option_id === opt.id) {
            optDiv.classList.add('wrong');
          }

          optDiv.innerHTML = `
            <span class="review-option-letter">${letters[oIdx] || oIdx + 1}</span>
            <span>${opt.option_text}</span>
          `;
          reviewOpts.appendChild(optDiv);
        });

        item.appendChild(reviewOpts);
      } 
      else if (q.question_type === 'fill_blank') {
        const fibBlock = document.createElement('div');
        fibBlock.style.marginTop = 'var(--space-sm)';
        
        const correctOpt = q.options.find(o => o.is_correct);
        const correctText = correctOpt ? correctOpt.option_text : 'N/A';

        let userAnsHTML = `<span style="color: var(--text-secondary)">Not Answered</span>`;
        if (q.fill_blank_answer) {
          const color = q.is_correct ? 'var(--success-light)' : 'var(--danger)';
          userAnsHTML = `<strong style="color: ${color}">${q.fill_blank_answer}</strong>`;
        }

        fibBlock.innerHTML = `
          <div style="font-size: var(--font-size-sm); margin-bottom: 6px;">Your Answer: ${userAnsHTML}</div>
          <div style="font-size: var(--font-size-sm); font-weight: 600; color: var(--success-light);">Correct Answer: <strong>${correctText}</strong></div>
        `;
        item.appendChild(fibBlock);
      }

      // Add explanation if provided
      if (q.explanation) {
        const expDiv = document.createElement('div');
        expDiv.className = 'review-explanation';
        expDiv.innerHTML = `
          <strong>Explanation:</strong>
          ${q.explanation}
        `;
        item.appendChild(expDiv);
      }

      list.appendChild(item);
    });
  },

  launchConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    container.innerHTML = '';
    
    const colors = ['#4F46E5', '#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#06B6D4'];
    for (let i = 0; i < 80; i++) {
      const p = document.createElement('div');
      p.style.position = 'absolute';
      p.style.width = `${Math.random() * 8 + 5}px`;
      p.style.height = `${Math.random() * 12 + 6}px`;
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = `${Math.random() * 100}%`;
      p.style.top = `-${Math.random() * 20 + 10}px`;
      p.style.opacity = Math.random();
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      p.style.borderRadius = '2px';
      
      const duration = Math.random() * 3 + 2;
      p.style.transition = `transform ${duration}s linear, top ${duration}s linear, opacity ${duration}s ease-out`;
      
      container.appendChild(p);
      
      setTimeout(() => {
        p.style.top = '100%';
        p.style.transform = `rotate(${Math.random() * 720}deg) translateX(${Math.random() * 100 - 50}px)`;
        p.style.opacity = '0';
      }, 50);
      
      setTimeout(() => {
        p.remove();
      }, duration * 1000 + 100);
    }
  }
};

window.Results = Results;
