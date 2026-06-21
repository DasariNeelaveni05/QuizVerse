/* ─────────────────────────────────────────────────────
   QuizVerse — Profile Controller
   ───────────────────────────────────────────────────── */

const Profile = {
  meta: null,
  profile: null,

  async init() {
    this.renderSkeletons();
    await this.loadProfileData();
    await this.loadMetaOptions();
    await this.loadAchievements();
    await this.loadHistory();
    this.bindEvents();
  },

  renderSkeletons() {
    const list = document.getElementById('history-list');
    if (list) {
      list.innerHTML = '<div class="activity-item skeleton" style="height: 60px; margin-bottom: 8px;"></div>'.repeat(3);
    }

    const grid = document.getElementById('achievements-grid');
    if (grid) {
      grid.innerHTML = '<div class="stat-card skeleton" style="height: 80px;"></div>'.repeat(4);
    }
  },

  async loadProfileData() {
    try {
      const data = await API.get('/user/profile');
      this.profile = data.profile;

      // Also retrieve dashboard metrics to show overall statistics on profile
      let stats = { total_attempts: 0, avg_percentage: 0, best_percentage: 0, passed_count: 0 };
      try {
        const dashData = await API.get('/user/dashboard');
        if (dashData && dashData.stats) {
          stats = dashData.stats;
        }
      } catch (dashErr) {
        console.warn('Dashboard stats not available for profile', dashErr);
      }

      // Update header displays
      const avatar = document.getElementById('profile-avatar-display');
      if (avatar) avatar.textContent = this.profile.name.charAt(0).toUpperCase();

      const nameDisp = document.getElementById('profile-name-display');
      if (nameDisp) nameDisp.textContent = this.profile.name;

      const emailDisp = document.getElementById('profile-email-display');
      if (emailDisp) emailDisp.textContent = this.profile.email;

      const stageBadge = document.getElementById('profile-stage-badge');
      if (stageBadge) {
        stageBadge.textContent = this.profile.stage_name || 'Stage: Unset';
      }

      const streakBadge = document.getElementById('profile-streak-badge');
      if (streakBadge) {
        streakBadge.textContent = `🔥 ${this.profile.streak_days || 0} days`;
      }

      // Update statistics
      const statTotal = document.getElementById('profile-stat-total');
      if (statTotal) statTotal.textContent = stats.total_attempts;

      const statAvg = document.getElementById('profile-stat-avg');
      if (statAvg) statAvg.textContent = `${stats.avg_percentage}%`;

      const statBest = document.getElementById('profile-stat-best');
      if (statBest) statBest.textContent = `${stats.best_percentage}%`;

      const statPassed = document.getElementById('profile-stat-passed');
      if (statPassed) statPassed.textContent = stats.passed_count;

      // Populate form
      const pfName = document.getElementById('pf-name');
      if (pfName) pfName.value = this.profile.name || '';

      const pfBio = document.getElementById('pf-bio');
      if (pfBio) pfBio.value = this.profile.bio || '';

    } catch (err) {
      showToast('Failed to load user profile details', 'error');
      console.error(err);
    }
  },

  async loadMetaOptions() {
    try {
      this.meta = await API.get('/user/meta');
      
      const stageSelect = document.getElementById('pf-stage');
      const boardSelect = document.getElementById('pf-board');
      const gradeSelect = document.getElementById('pf-grade');

      if (!stageSelect || !boardSelect || !gradeSelect) return;

      // Populate stages
      stageSelect.innerHTML = '<option value="">Select Stage</option>';
      this.meta.life_stages.forEach(stage => {
        const selected = this.profile && this.profile.life_stage_id === stage.id ? 'selected' : '';
        stageSelect.innerHTML += `<option value="${stage.id}" ${selected}>${stage.name}</option>`;
      });

      // Populate boards
      boardSelect.innerHTML = '<option value="">Select Board</option>';
      this.meta.boards.forEach(board => {
        const selected = this.profile && this.profile.board_id === board.id ? 'selected' : '';
        boardSelect.innerHTML += `<option value="${board.id}" ${selected}>${board.name}</option>`;
      });

      // Populate grades (filtered by selected stage)
      this.filterGrades();

      // Bind dynamic grade filter on stage change
      stageSelect.replaceWith(stageSelect.cloneNode(true));
      const newStageSelect = document.getElementById('pf-stage');
      newStageSelect.addEventListener('change', () => {
        this.filterGrades();
      });

    } catch (err) {
      console.error(err);
    }
  },

  filterGrades() {
    const stageSelect = document.getElementById('pf-stage');
    const gradeSelect = document.getElementById('pf-grade');
    if (!stageSelect || !gradeSelect || !this.meta) return;

    const selectedStageId = stageSelect.value ? parseInt(stageSelect.value) : null;
    gradeSelect.innerHTML = '<option value="">Select Grade</option>';

    const filtered = this.meta.grades.filter(g => g.life_stage_id === selectedStageId);
    filtered.forEach(grade => {
      const selected = this.profile && this.profile.grade_id === grade.id ? 'selected' : '';
      gradeSelect.innerHTML += `<option value="${grade.id}" ${selected}>${grade.name}</option>`;
    });
  },

  async loadAchievements() {
    try {
      const data = await API.get('/user/achievements');
      const grid = document.getElementById('achievements-grid');
      if (!grid) return;

      grid.innerHTML = '';
      
      // Build a map of earned achievement IDs
      const earnedMap = {};
      data.earned.forEach(e => {
        earnedMap[e.id] = e.earned_at;
      });

      if (!data.all || data.all.length === 0) {
        grid.innerHTML = '<div class="activity-empty"><p>No achievements configured.</p></div>';
        return;
      }

      data.all.forEach(ach => {
        const isEarned = !!earnedMap[ach.id];
        const card = document.createElement('div');
        
        card.className = `achievement-badge-card ${isEarned ? 'earned' : 'locked'}`;

        const dateStr = isEarned 
          ? `<span class="achievement-date">Earned: ${new Date(earnedMap[ach.id]).toLocaleDateString()}</span>` 
          : '<span class="achievement-status-locked">Locked 🔒</span>';

        card.innerHTML = `
          <div class="achievement-badge-icon" style="border-color: ${isEarned ? (ach.badge_color || '#4F46E5') : 'var(--border)'}">
            ${ach.icon || '🏆'}
          </div>
          <div class="achievement-badge-info">
            <h4 class="achievement-badge-title">${ach.name}</h4>
            <p class="achievement-badge-desc">${ach.description}</p>
            ${dateStr}
          </div>
        `;
        grid.appendChild(card);
      });

    } catch (err) {
      console.error(err);
    }
  },

  async loadHistory() {
    try {
      const data = await API.get('/user/history?limit=25');
      const container = document.getElementById('history-list');
      if (!container) return;

      if (!data.attempts || data.attempts.length === 0) {
        container.innerHTML = `
          <div class="activity-empty">
            <p>No quiz history found. Complete a quiz to see details here!</p>
          </div>
        `;
        return;
      }

      container.innerHTML = '';
      data.attempts.forEach(attempt => {
        const item = document.createElement('div');
        item.className = 'history-log-item';
        
        const scoreClass = attempt.passed ? 'passed' : 'failed';
        const date = new Date(attempt.created_at).toLocaleDateString(undefined, {
          month: 'short', day: 'numeric', year: 'numeric'
        });

        item.innerHTML = `
          <div class="history-log-left">
            <div class="history-log-icon">${attempt.subject_icon || '📝'}</div>
            <div class="history-log-details">
              <h4>${attempt.quiz_title}</h4>
              <span class="history-log-meta">${date} • ${attempt.subject_name || 'General'} • <span class="diff-badge ${attempt.difficulty}">${attempt.difficulty}</span></span>
            </div>
          </div>
          <div class="history-log-right">
            <div class="history-log-score ${scoreClass}">
              ${Math.round(attempt.percentage)}%
            </div>
            <button class="btn btn-ghost btn-sm" id="view-res-btn-${attempt.id}">Review</button>
          </div>
        `;

        container.appendChild(item);

        document.getElementById(`view-res-btn-${attempt.id}`).addEventListener('click', () => {
          window.AppRouter.navigate('results', attempt.id);
        });
      });

    } catch (err) {
      console.error(err);
    }
  },

  bindEvents() {
    // Tab switching bindings
    const tabButtons = document.querySelectorAll('.profile-tab-btn');
    const tabPanes = document.querySelectorAll('.profile-tab-pane');

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetId = `profile-pane-${btn.dataset.tab}`;
        const targetPane = document.getElementById(targetId);
        if (targetPane) {
          targetPane.classList.add('active');
        }
      });
    });

    const form = document.getElementById('profile-form');
    if (!form) return;

    form.replaceWith(form.cloneNode(true));
    const newForm = document.getElementById('profile-form');
    
    newForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('pf-name').value.trim();
      const bio = document.getElementById('pf-bio').value.trim();
      const life_stage_id = document.getElementById('pf-stage').value ? parseInt(document.getElementById('pf-stage').value) : null;
      const board_id = document.getElementById('pf-board').value ? parseInt(document.getElementById('pf-board').value) : null;
      const grade_id = document.getElementById('pf-grade').value ? parseInt(document.getElementById('pf-grade').value) : null;

      try {
        await API.put('/user/profile', {
          name, bio, life_stage_id, board_id, grade_id
        });

        // Update token user info
        const me = await API.get('/auth/me');
        API.setUser(me.user);

        showToast('Profile updated successfully!', 'success');
        
        // Refresh view
        this.init();
      } catch (err) {
        showToast(err.message || 'Failed to save profile modifications', 'error');
      }
    });
  }
};

window.Profile = Profile;
