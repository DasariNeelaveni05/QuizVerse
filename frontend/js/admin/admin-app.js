/* ─────────────────────────────────────────────────────
   QuizVerse — Admin Section Application Controller
   ───────────────────────────────────────────────────── */

const AdminApp = {
  activeView: 'analytics',
  meta: null,

  async init() {
    this.bindEvents();
    this.switchView('analytics');
    await this.loadAdminMeta();
  },

  bindEvents() {
    // Nav links
    document.querySelectorAll('.admin-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-admin-view');
        this.switchView(targetView);
      });
    });

    // Exit Admin button
    const exitBtn = document.getElementById('admin-logout');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        // Go back to student dashboard
        window.AppRouter.navigate('dashboard');
      });
    }
  },

  async loadAdminMeta() {
    try {
      this.meta = await API.get('/admin/meta');
    } catch (err) {
      showToast('Failed to load admin form metadata', 'error');
      console.error(err);
    }
  },

  switchView(view) {
    this.activeView = view;

    // Sidebar active class
    document.querySelectorAll('.admin-nav-link').forEach(link => {
      const linkView = link.getAttribute('data-admin-view');
      if (linkView === view) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Panels visibility
    document.querySelectorAll('.admin-panel').forEach(panel => {
      panel.classList.add('hidden');
      panel.classList.remove('active');
    });

    const targetPanel = document.getElementById(`apanel-${view}`);
    if (targetPanel) {
      targetPanel.classList.remove('hidden');
      targetPanel.classList.add('active');
    }

    // Initialize sub-controllers
    if (view === 'analytics') {
      if (window.AdminAnalytics) window.AdminAnalytics.init();
    } else if (view === 'questions') {
      if (window.AdminQuestions) window.AdminQuestions.init();
    } else if (view === 'quizzes') {
      if (window.AdminQuizzes) window.AdminQuizzes.init();
    } else if (view === 'users') {
      this.initUsersPanel();
    }
  },

  // Users auditing simple list controller
  usersPage: 1,
  async initUsersPanel() {
    this.usersPage = 1;
    this.loadUsersList();
    
    // Bind search
    const search = document.getElementById('user-search');
    if (search) {
      search.replaceWith(search.cloneNode(true));
      const newSearch = document.getElementById('user-search');
      newSearch.addEventListener('input', () => {
        this.usersPage = 1;
        this.loadUsersList();
      });
    }
  },

  async loadUsersList() {
    const tbody = document.getElementById('users-tbody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Loading users...</td></tr>';
    }

    try {
      const search = document.getElementById('user-search')?.value || '';
      const data = await API.get(`/admin/analytics/users?page=${this.usersPage}&limit=10&search=${encodeURIComponent(search)}`);
      
      this.renderUsersTable(data.users);
      this.renderUsersPagination(data.total);
    } catch (err) {
      showToast('Failed to load user records', 'error');
      console.error(err);
    }
  },

  renderUsersTable(users) {
    const tbody = document.getElementById('users-tbody');
    if (!tbody) return;

    if (!users || users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No students found matching your criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    users.forEach(user => {
      const joinedDate = new Date(user.created_at).toLocaleDateString();
      tbody.innerHTML += `
        <tr>
          <td>${user.id}</td>
          <td><strong>${user.name}</strong></td>
          <td>${user.email}</td>
          <td><span class="badge-tag" style="background: rgba(255,255,255,0.05); color: var(--text-secondary);">${user.stage_name || 'Not Onboarded'}</span></td>
          <td>${user.total_quizzes_taken || 0} attempts</td>
          <td>🔥 ${user.streak_days || 0} days</td>
          <td>${joinedDate}</td>
        </tr>
      `;
    });
  },

  renderUsersPagination(total) {
    const nav = document.getElementById('users-pagination');
    if (!nav) return;

    nav.innerHTML = '';
    const totalPages = Math.ceil(total / 10);
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `page-btn ${this.usersPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        this.usersPage = i;
        this.loadUsersList();
      });
      nav.appendChild(btn);
    }
  }
};

window.AdminApp = AdminApp;
