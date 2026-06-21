/* ─────────────────────────────────────────────────────
   QuizVerse — Student Dashboard Controller
   ───────────────────────────────────────────────────── */

const Dashboard = {
  async init() {
    this.renderSkeletons();
    await this.loadDashboardData();
    this.bindEvents();
  },

  renderSkeletons() {
    const recommendedContainer = document.getElementById('recommended-quizzes');
    const activityContainer = document.getElementById('recent-activity');
    const progressContainer = document.getElementById('subject-progress');
    const achievementsContainer = document.getElementById('dashboard-achievements');

    const skeletonHTML = `
      <div class="quiz-card skeleton" style="height: 180px;"></div>
      <div class="quiz-card skeleton" style="height: 180px;"></div>
      <div class="quiz-card skeleton" style="height: 180px;"></div>
    `;

    if (recommendedContainer) recommendedContainer.innerHTML = skeletonHTML;
    if (activityContainer) activityContainer.innerHTML = '<div class="activity-item skeleton" style="height: 60px; margin-bottom: 8px;"></div>'.repeat(3);
    if (progressContainer) progressContainer.innerHTML = '<div class="sub-prog-card skeleton" style="height: 80px;"></div>'.repeat(3);
    if (achievementsContainer) achievementsContainer.innerHTML = '<div class="dashboard-ach-item skeleton" style="height: 50px; margin-bottom: 6px;"></div>'.repeat(2);
  },

  async loadDashboardData() {
    try {
      const data = await API.get('/user/dashboard');
      const user = API.getUser();

      // Update greeting and streak
      const greetingText = document.getElementById('dash-greeting-text');
      if (greetingText) {
        greetingText.textContent = `Welcome back, ${user ? user.name : 'Learner'}! 👋`;
      }

      const stageText = document.getElementById('dash-stage-text');
      if (stageText && data.profile) {
        const stageInfo = [data.profile.stage_name, data.profile.board_name, data.profile.grade_name]
          .filter(Boolean)
          .join(' • ');
        stageText.textContent = stageInfo || 'Setup your profile to see recommended quizzes';
      }

      const streakNum = document.getElementById('streak-num');
      if (streakNum) {
        streakNum.textContent = data.profile ? (data.profile.streak_days || 0) : 0;
      }

      // Update stat counters
      const statTotal = document.getElementById('stat-total');
      if (statTotal) statTotal.textContent = data.stats.total_attempts;

      const statAvg = document.getElementById('stat-avg');
      if (statAvg) statAvg.textContent = `${data.stats.avg_percentage}%`;

      const statBest = document.getElementById('stat-best');
      if (statBest) statBest.textContent = `${data.stats.best_percentage}%`;

      const statPassed = document.getElementById('stat-passed');
      if (statPassed) statPassed.textContent = data.stats.passed_count;

      // Update notification badge globally
      const notifBadge = document.getElementById('notif-badge');
      if (notifBadge) {
        const count = data.unread_notifications || 0;
        notifBadge.textContent = count;
        if (count > 0) {
          notifBadge.classList.remove('hidden');
        } else {
          notifBadge.classList.add('hidden');
        }
      }

      // Render items
      this.renderRecommended(data.recommended_quizzes);
      this.renderRecentActivity(data.recent_attempts);
      this.renderSubjectProgress(data.subject_progress);
      
      // Render Achievements
      await this.loadAchievements();

      // Highlight Journey Timeline
      if (data.profile && data.profile.life_stage_id) {
        this.highlightJourneyTimeline(data.profile.life_stage_id);
      }

    } catch (err) {
      showToast('Failed to load dashboard statistics', 'error');
      console.error(err);
    }
  },

  renderRecommended(quizzes) {
    const container = document.getElementById('recommended-quizzes');
    if (!container) return;

    if (!quizzes || quizzes.length === 0) {
      container.innerHTML = `
        <div class="quiz-empty full-width">
          <p>No recommended quizzes available for your stage.</p>
          <a href="#" class="btn btn-ghost btn-sm" style="margin-top: 10px;" id="browse-all-empty">Browse Quiz Library</a>
        </div>
      `;
      const browseBtn = document.getElementById('browse-all-empty');
      if (browseBtn) {
        browseBtn.addEventListener('click', (e) => {
          e.preventDefault();
          window.AppRouter.navigate('quiz-browser');
        });
      }
      return;
    }

    container.innerHTML = '';
    quizzes.forEach(quiz => {
      const card = document.createElement('div');
      card.className = 'quiz-card';
      
      const difficultyClass = `qc-difficulty-${quiz.difficulty}`;
      const questionsCount = quiz.question_count || 0;
      const durationMin = Math.round(quiz.duration_seconds / 60);

      card.innerHTML = `
        <div class="qc-header">
          <span class="qc-subject" style="background: ${quiz.color ? quiz.color + '22' : 'var(--primary-light)22'}; color: ${quiz.color || 'var(--text-accent)'}">
            ${quiz.icon || '⚡'} ${quiz.subject_name || 'General'}
          </span>
        </div>
        <h3 class="qc-title">${quiz.title}</h3>
        <div class="qc-meta">
          <span class="qc-tag ${difficultyClass}">${quiz.difficulty}</span>
          <span class="qc-tag">${questionsCount} Questions</span>
          <span class="qc-tag">⏱️ ${durationMin} min</span>
        </div>
        <div class="qc-footer">
          <span class="qc-attempts-badge">Max attempts: ${quiz.max_attempts || 'No limit'}</span>
          <button class="btn btn-primary btn-sm qc-start-btn">Start</button>
        </div>
      `;

      card.addEventListener('click', () => {
        window.AppRouter.navigate('quiz', quiz.id);
      });

      container.appendChild(card);
    });
  },

  renderRecentActivity(attempts) {
    const container = document.getElementById('recent-activity');
    if (!container) return;

    if (!attempts || attempts.length === 0) {
      container.innerHTML = `
        <div class="activity-empty">
          <p>No quiz attempts yet. Start your first quiz!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = '';
    attempts.forEach(attempt => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      
      const scoreClass = attempt.passed ? 'passed' : 'failed';
      const scoreLabel = attempt.passed ? 'PASSED' : 'FAILED';
      
      // Date format
      const date = new Date(attempt.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      item.innerHTML = `
        <div class="activity-icon">${attempt.icon || '📝'}</div>
        <div class="activity-details">
          <h4>${attempt.title}</h4>
          <span class="activity-time">${date} • ${attempt.difficulty}</span>
        </div>
        <div class="activity-score ${scoreClass}" title="${scoreLabel}">
          ${Math.round(attempt.percentage)}%
        </div>
      `;

      item.addEventListener('click', () => {
        window.AppRouter.navigate('results', attempt.id);
      });

      container.appendChild(item);
    });
  },

  renderSubjectProgress(progress) {
    const container = document.getElementById('subject-progress');
    if (!container) return;

    if (!progress || progress.length === 0) {
      container.innerHTML = `
        <div class="quiz-empty full-width">
          <p>Complete quizzes to see your subject progress track.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = '';
    progress.forEach(sub => {
      const card = document.createElement('div');
      card.className = 'sub-prog-card';
      
      const score = Math.round(sub.avg_score);
      const color = sub.color || 'var(--primary)';

      card.innerHTML = `
        <div class="sub-prog-header">
          <span class="sub-prog-title">${sub.icon || '📚'} ${sub.name}</span>
          <span class="sub-prog-percentage">${score}%</span>
        </div>
        <div class="sub-prog-bar">
          <div class="sub-prog-fill" style="width: ${score}%; background: ${color}; box-shadow: 0 0 10px ${color}66"></div>
        </div>
        <div class="sub-prog-meta">
          <span>Average Performance</span>
          <span>${sub.attempts} Quizzes taken</span>
        </div>
      `;

      container.appendChild(card);
    });
  },

  async loadAchievements() {
    const container = document.getElementById('dashboard-achievements');
    if (!container) return;

    try {
      const data = await API.get('/user/achievements');
      if (!data.earned || data.earned.length === 0) {
        container.innerHTML = `
          <div class="activity-empty" style="padding: var(--space-md); text-align: center; width: 100%;">
            <p>No achievements unlocked yet. Keep studying! 🔒</p>
          </div>
        `;
        return;
      }

      container.innerHTML = '';
      data.earned.slice(0, 3).forEach(ach => {
        const item = document.createElement('div');
        item.className = 'dashboard-ach-item';
        item.innerHTML = `
          <div class="dash-ach-icon" style="border-color: ${ach.badge_color || 'var(--border)'}">
            ${ach.icon || '🏆'}
          </div>
          <div class="dash-ach-info">
            <strong>${ach.name}</strong>
            <small>${ach.description}</small>
          </div>
        `;
        container.appendChild(item);
      });
    } catch (err) {
      console.error(err);
      container.innerHTML = '<p style="color: var(--text-muted); font-size: 12px; padding: 10px;">Failed to load achievements</p>';
    }
  },

  highlightJourneyTimeline(activeStageId) {
    const steps = document.querySelectorAll('.journey-timeline .journey-step');
    const lines = document.querySelectorAll('.journey-timeline .journey-line');
    if (!steps || steps.length === 0) return;

    let activeIndex = -1;
    steps.forEach((step, idx) => {
      const stageId = parseInt(step.getAttribute('data-stage-id'));
      if (stageId === activeStageId) {
        activeIndex = idx;
      }
    });

    steps.forEach((step, idx) => {
      step.classList.remove('completed', 'active');
      if (idx < activeIndex) {
        step.classList.add('completed');
      } else if (idx === activeIndex) {
        step.classList.add('active');
      }
    });

    if (lines && lines.length > 0) {
      lines.forEach((line, idx) => {
        line.classList.remove('completed', 'active');
        if (idx < activeIndex) {
          line.classList.add('completed');
        } else if (idx === activeIndex) {
          line.classList.add('active');
        }
      });
    }
  },

  bindEvents() {
    const seeAchievements = document.getElementById('see-all-achievements');
    if (seeAchievements) {
      seeAchievements.addEventListener('click', (e) => {
        e.preventDefault();
        window.AppRouter.navigate('profile');
      });
    }
  }
};

window.Dashboard = Dashboard;
