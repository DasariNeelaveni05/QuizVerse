/* ─────────────────────────────────────────────────────
   QuizVerse — Leaderboard Controller
   ───────────────────────────────────────────────────── */

const Leaderboard = {
  activeQuizId: null,

  async init(quizId = null) {
    this.activeQuizId = quizId;
    await this.loadQuizzesList();
  },

  async loadQuizzesList() {
    try {
      const select = document.getElementById('lb-quiz-select');
      if (!select) return;

      const data = await API.get('/quiz?limit=100');
      
      select.innerHTML = '<option value="">Select a Quiz...</option>';
      data.quizzes.forEach(quiz => {
        const selectedAttr = parseInt(this.activeQuizId) === parseInt(quiz.id) ? 'selected' : '';
        select.innerHTML += `<option value="${quiz.id}" ${selectedAttr}>${quiz.title}</option>`;
      });

      // Bind select change
      select.replaceWith(select.cloneNode(true));
      const newSelect = document.getElementById('lb-quiz-select');
      newSelect.addEventListener('change', (e) => {
        this.activeQuizId = e.target.value ? parseInt(e.target.value) : null;
        this.loadLeaderboardData();
      });

      if (this.activeQuizId) {
        this.loadLeaderboardData();
      } else {
        this.renderPlaceholder();
      }

    } catch (err) {
      showToast('Failed to load quiz list', 'error');
      console.error(err);
    }
  },

  renderPlaceholder() {
    const content = document.getElementById('lb-content');
    if (content) {
      content.innerHTML = `<div class="lb-placeholder">Select a quiz to view its leaderboard</div>`;
    }
  },

  async loadLeaderboardData() {
    if (!this.activeQuizId) {
      this.renderPlaceholder();
      return;
    }

    const content = document.getElementById('lb-content');
    if (content) {
      content.innerHTML = '<div class="activity-item skeleton" style="height: 50px; margin-bottom: 8px;"></div>'.repeat(5);
    }

    try {
      const data = await API.get(`/leaderboard/${this.activeQuizId}`);
      const currentUser = API.getUser();
      this.renderLeaderboard(data, currentUser);
    } catch (err) {
      showToast('Failed to load leaderboard data', 'error');
      console.error(err);
    }
  },

  renderLeaderboard(data, currentUser) {
    const content = document.getElementById('lb-content');
    if (!content) return;

    if (!data.leaderboard || data.leaderboard.length === 0) {
      content.innerHTML = `
        <div class="activity-empty">
          <p>No attempts recorded for this quiz yet. Be the first to top the leaderboard!</p>
        </div>
      `;
      return;
    }

    // Top 3 Podium
    const top3 = data.leaderboard.slice(0, 3);
    const rest = data.leaderboard.slice(3);

    // Arrange podium order: #2 on left, #1 in center, #3 on right
    const p1 = top3.find(u => u.rank === 1);
    const p2 = top3.find(u => u.rank === 2);
    const p3 = top3.find(u => u.rank === 3);

    let html = '';
    if (top3.length > 0) {
      html += `<div class="lb-podium">`;

      // Spot #2 (left)
      if (p2) {
        html += `
          <div class="podium-spot spot-2">
            <div class="podium-avatar-wrap">
              <div class="podium-avatar">${p2.name.charAt(0).toUpperCase()}</div>
              <div class="podium-badge">2</div>
            </div>
            <div class="podium-name">${p2.name}</div>
            <div class="podium-score">${Math.round(p2.best_percentage)}%</div>
          </div>
        `;
      } else {
        html += `<div></div>`;
      }

      // Spot #1 (center)
      if (p1) {
        html += `
          <div class="podium-spot spot-1">
            <div class="podium-avatar-wrap">
              <div class="podium-avatar">${p1.name.charAt(0).toUpperCase()}</div>
              <div class="podium-badge">1</div>
            </div>
            <div class="podium-name">${p1.name}</div>
            <div class="podium-score">${Math.round(p1.best_percentage)}%</div>
          </div>
        `;
      } else {
        html += `<div></div>`;
      }

      // Spot #3 (right)
      if (p3) {
        html += `
          <div class="podium-spot spot-3">
            <div class="podium-avatar-wrap">
              <div class="podium-avatar">${p3.name.charAt(0).toUpperCase()}</div>
              <div class="podium-badge">3</div>
            </div>
            <div class="podium-name">${p3.name}</div>
            <div class="podium-score">${Math.round(p3.best_percentage)}%</div>
          </div>
        `;
      } else {
        html += `<div></div>`;
      }

      html += `</div>`;
    }

    // Rankings Table
    if (rest.length > 0 || (currentUser && data.my_rank)) {
      html += `
        <div class="lb-table-wrap">
          <table class="lb-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Learner</th>
                <th>Academic Stage</th>
                <th>Best Score</th>
              </tr>
            </thead>
            <tbody>
      `;

      rest.forEach(item => {
        const isMeClass = currentUser && parseInt(item.user_id) === parseInt(currentUser.id) ? 'is-me' : '';
        html += `
          <tr class="${isMeClass}">
            <td class="lb-table-rank">#${item.rank}</td>
            <td>
              <div class="lb-table-user">
                <div class="lb-table-avatar">${item.name.charAt(0).toUpperCase()}</div>
                <span class="lb-table-name">${item.name}</span>
              </div>
            </td>
            <td>${item.stage_name || 'General Stage'}</td>
            <td class="lb-table-score">${Math.round(item.best_percentage)}%</td>
          </tr>
        `;
      });

      // Show user's position at the bottom of the table if they are not in the list
      const userInList = data.leaderboard.some(item => currentUser && parseInt(item.user_id) === parseInt(currentUser.id));
      if (!userInList && data.my_score && data.my_rank) {
        html += `
          <tr class="is-me" style="border-top: 2px dashed var(--primary)">
            <td class="lb-table-rank">#${data.my_rank}</td>
            <td>
              <div class="lb-table-user">
                <div class="lb-table-avatar" style="background: var(--primary);">${currentUser.name.charAt(0).toUpperCase()}</div>
                <span class="lb-table-name">${currentUser.name} (You)</span>
              </div>
            </td>
            <td>Your Position</td>
            <td class="lb-table-score">${Math.round(data.my_score.best_percentage)}%</td>
          </tr>
        `;
      }

      html += `
            </tbody>
          </table>
        </div>
      `;
    }

    content.innerHTML = html;
  }
};

window.Leaderboard = Leaderboard;
