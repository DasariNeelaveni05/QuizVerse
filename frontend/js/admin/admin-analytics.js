/* ─────────────────────────────────────────────────────
   QuizVerse — Admin Analytics Controller
   ───────────────────────────────────────────────────── */

const AdminAnalytics = {
  async init() {
    this.renderLoading();
    await this.loadAnalytics();
  },

  renderLoading() {
    const statsGrid = document.getElementById('admin-stats-grid');
    if (statsGrid) {
      statsGrid.innerHTML = `
        <div class="admin-stat-card skeleton" style="height: 80px;"></div>
        <div class="admin-stat-card skeleton" style="height: 80px;"></div>
        <div class="admin-stat-card skeleton" style="height: 80px;"></div>
        <div class="admin-stat-card skeleton" style="height: 80px;"></div>
      `;
    }
  },

  async loadAnalytics() {
    try {
      const data = await API.get('/admin/analytics/overview');
      this.renderStats(data.stats);
      this.renderTopQuizzes(data.top_quizzes);
      this.renderSubjectDistribution(data.subject_distribution);
    } catch (err) {
      showToast('Failed to load admin analytics overview', 'error');
      console.error(err);
    }
  },

  renderStats(stats) {
    const grid = document.getElementById('admin-stats-grid');
    if (!grid) return;

    grid.innerHTML = `
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.total_students}</div>
        <div class="admin-stat-name">Total Students</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.total_quizzes}</div>
        <div class="admin-stat-name">Active Quizzes</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.total_questions}</div>
        <div class="admin-stat-name">Library Questions</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.total_attempts}</div>
        <div class="admin-stat-name">Quiz Attempts</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.avg_score}%</div>
        <div class="admin-stat-name">Average Score</div>
      </div>
      <div class="admin-stat-card">
        <div class="admin-stat-val">${stats.pass_rate}%</div>
        <div class="admin-stat-name">Pass Rate</div>
      </div>
    `;
  },

  renderTopQuizzes(quizzes) {
    const container = document.getElementById('top-quizzes-chart');
    if (!container) return;

    if (!quizzes || quizzes.length === 0) {
      container.innerHTML = '<p style="color:var(--text-secondary); text-align:center; padding-top:2rem;">No attempt records found.</p>';
      return;
    }

    // Find max attempts for scaling width percentage
    const maxAttempts = Math.max(...quizzes.map(q => q.attempts || 1));

    let html = '<div class="bar-chart-sim">';
    quizzes.forEach(quiz => {
      const attemptsCount = quiz.attempts || 0;
      const pct = maxAttempts > 0 ? (attemptsCount / maxAttempts) * 100 : 0;
      const avgScoreStr = quiz.avg_score ? ` (Avg: ${Math.round(quiz.avg_score)}%)` : '';

      html += `
        <div class="chart-bar-item">
          <span class="chart-bar-label" title="${quiz.title}">${quiz.title}</span>
          <div class="chart-bar-wrapper">
            <div class="chart-bar-fill" style="width: ${pct}%;"></div>
          </div>
          <span class="chart-bar-val" title="Attempts count">${attemptsCount}</span>
        </div>
      `;
    });
    html += '</div>';

    container.innerHTML = html;
  },

  renderSubjectDistribution(subjects) {
    const container = document.getElementById('subject-dist-chart');
    if (!container) return;

    if (!subjects || subjects.length === 0) {
      container.innerHTML = '<p style="color:var(--text-secondary); text-align:center; padding-top:2rem;">No attempts linked to subjects.</p>';
      return;
    }

    const maxAttempts = Math.max(...subjects.map(s => s.attempts || 1));

    let html = '<div class="bar-chart-sim">';
    subjects.forEach(sub => {
      const attemptsCount = sub.attempts || 0;
      const pct = maxAttempts > 0 ? (attemptsCount / maxAttempts) * 100 : 0;
      const barColor = sub.color || 'var(--primary-light)';

      html += `
        <div class="chart-bar-item">
          <span class="chart-bar-label">${sub.name}</span>
          <div class="chart-bar-wrapper">
            <div class="chart-bar-fill" style="width: ${pct}%; background: ${barColor}; box-shadow: 0 0 8px ${barColor}55;"></div>
          </div>
          <span class="chart-bar-val">${attemptsCount}</span>
        </div>
      `;
    });
    html += '</div>';

    container.innerHTML = html;
  }
};

window.AdminAnalytics = AdminAnalytics;
