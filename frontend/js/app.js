/* ─────────────────────────────────────────────────────
   QuizVerse — Main Single Page Application Router
   ───────────────────────────────────────────────────── */

const AppRouter = {
  routes: {},
  currentView: 'landing',

  async init() {
    this.initTheme();
    this.bindNavEvents();
    this.bindGlobalEvents();
    
    // Initial Authentication check
    await this.checkAuthStatus();
    
    // Setup router hash listener
    window.addEventListener('hashchange', () => this.handleRouting());
    
    // Trigger initial routing
    this.handleRouting();
    
    // Hide startup loader
    this.hideLoader();
  },

  initTheme() {
    const savedTheme = localStorage.getItem('quizverse-theme');
    const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  },

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('quizverse-theme', newTheme);
  },

  hideLoader() {
    const loader = document.getElementById('app-loader');
    if (loader) {
      loader.classList.add('fade-out');
      setTimeout(() => {
        loader.classList.add('hidden');
      }, 500);
    }
  },

  async checkAuthStatus() {
    const token = API.getToken();
    if (!token) {
      API.clearAuth();
      return;
    }

    try {
      const data = await API.get('/auth/me');
      API.setUser(data.user);
      
      // Update nav details
      const navAvatar = document.getElementById('nav-avatar');
      if (navAvatar) {
        navAvatar.textContent = data.user.name.charAt(0).toUpperCase();
      }
    } catch (err) {
      console.warn('Initial auth check failed, clearing token.', err);
      API.clearAuth();
    }
  },

  handleRouting() {
    const hash = window.location.hash || '#landing';
    const parts = hash.split('/');
    const route = parts[0]; // e.g., '#quiz'
    const param = parts[1]; // e.g., '5' (id)

    const user = API.getUser();

    // Route Protection Guard
    const guestRoutes = ['#landing', '#auth'];
    const isProtected = !guestRoutes.includes(route);

    if (isProtected && !user) {
      window.location.hash = '#auth';
      return;
    }

    if (user && route === '#auth') {
      window.location.hash = '#dashboard';
      return;
    }

    // Toggle main navigation base on view (hide on landing, auth, onboarding, and quiz engine)
    const nav = document.getElementById('main-nav');
    if (nav) {
      const hideNavViews = ['#landing', '#auth', '#onboarding', '#quiz'];
      if (user && !hideNavViews.includes(route)) {
        nav.classList.remove('hidden');
      } else {
        nav.classList.add('hidden');
      }
    }

    // Routing switcher
    switch (route) {
      case '#landing':
        this.switchView('landing');
        this.initLandingHero();
        break;

      case '#auth':
        this.switchView('auth');
        Auth.init();
        break;

      case '#onboarding':
        this.switchView('onboarding');
        Onboarding.init();
        break;

      case '#dashboard':
        this.switchView('dashboard');
        Dashboard.init();
        break;

      case '#quiz-browser':
        this.switchView('quiz-browser');
        this.initQuizBrowser();
        break;

      case '#quiz':
        if (!param) {
          window.location.hash = '#quiz-browser';
          break;
        }
        this.switchView('quiz');
        QuizEngine.init(param);
        break;

      case '#results':
        if (!param) {
          window.location.hash = '#dashboard';
          break;
        }
        this.switchView('results');
        Results.init(param);
        break;

      case '#leaderboard':
        this.switchView('leaderboard');
        Leaderboard.init(param);
        break;

      case '#profile':
        this.switchView('profile');
        Profile.init();
        break;

      case '#admin':
        if (!user || user.role !== 'admin') {
          window.location.hash = '#dashboard';
          break;
        }
        this.switchView('admin');
        AdminApp.init();
        break;

      default:
        window.location.hash = '#landing';
    }
  },

  switchView(viewName) {
    this.currentView = viewName;

    // Toggle views
    document.querySelectorAll('.view').forEach(view => {
      view.classList.add('hidden');
      view.classList.remove('active');
    });

    const activeView = document.getElementById(`view-${viewName}`);
    if (activeView) {
      activeView.classList.remove('hidden');
      activeView.classList.add('active');
    }

    // Toggle active link class in nav bar
    document.querySelectorAll('.nav-link').forEach(link => {
      const targetView = link.getAttribute('data-view');
      if (targetView === viewName) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Close notifications dropdown on view change
    const dropdown = document.getElementById('notif-dropdown');
    if (dropdown) dropdown.classList.add('hidden');
  },

  navigate(viewName, param = null) {
    if (param) {
      window.location.hash = `#${viewName}/${param}`;
    } else {
      window.location.hash = `#${viewName}`;
    }
  },

  /* ─────────────────────────────────────────────────────
     LANDING HERO COUNTERS
     ───────────────────────────────────────────────────── */
  initLandingHero() {
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'));
      if (!target) return;
      let current = 0;
      const increment = Math.ceil(target / 50);
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          stat.textContent = target.toLocaleString() + '+';
          clearInterval(timer);
        } else {
          stat.textContent = current.toLocaleString();
        }
      }, 30);
    });

    // Wire ALL landing page CTA buttons (old IDs + new IDs)
    const goRegister = () => this.navigate('auth');
    const goLogin = () => {
      this.navigate('auth');
      setTimeout(() => { if (typeof Auth !== 'undefined') Auth.switchTab('login'); }, 50);
    };

    [
      'hero-register-btn',   // landing nav button
      'cta-register-btn',    // CTA section button
      'hero-cta-register',   // hero section primary button
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', goRegister);
    });

    [
      'hero-login-btn',      // landing nav ghost button
      'hero-cta-login',      // hero section secondary button
      'cta-login-btn',       // CTA section secondary button
    ].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', goLogin);
    });

    // Landing nav brand logo
    const brandLogo = document.getElementById('nav-brand-landing');
    if (brandLogo) {
      brandLogo.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Landing nav smooth scroll for anchor links
    document.querySelectorAll('.landing-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#lp-')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Scroll-based nav shadow for landing-nav
    const landingNav = document.getElementById('landing-nav');
    const onLandingScroll = () => {
      if (!landingNav) return;
      if (window.scrollY > 20) {
        landingNav.classList.add('scrolled');
      } else {
        landingNav.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', onLandingScroll, { passive: true });

    // Scroll-reveal IntersectionObserver for .lp-reveal elements
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.lp-reveal').forEach(el => {
      revealObserver.observe(el);
    });
  },

  /* ─────────────────────────────────────────────────────
     QUIZ LIBRARY / BROWSER
     ───────────────────────────────────────────────────── */
  browserPage: 1,
  async initQuizBrowser() {
    this.browserPage = 1;
    this.populateBrowserFilters();
    this.loadQuizBrowserGrid();

    // Bind filters input
    const search = document.getElementById('filter-search');
    const stage = document.getElementById('filter-stage');
    const subject = document.getElementById('filter-subject');
    const diff = document.getElementById('filter-difficulty');

    if (search) {
      search.replaceWith(search.cloneNode(true));
      document.getElementById('filter-search').addEventListener('input', () => {
        this.browserPage = 1;
        this.loadQuizBrowserGrid();
      });
    }

    if (stage) {
      stage.replaceWith(stage.cloneNode(true));
      document.getElementById('filter-stage').addEventListener('change', () => {
        this.browserPage = 1;
        this.loadQuizBrowserGrid();
      });
    }

    if (subject) {
      subject.replaceWith(subject.cloneNode(true));
      document.getElementById('filter-subject').addEventListener('change', () => {
        this.browserPage = 1;
        this.loadQuizBrowserGrid();
      });
    }

    if (diff) {
      diff.replaceWith(diff.cloneNode(true));
      document.getElementById('filter-difficulty').addEventListener('change', () => {
        this.browserPage = 1;
        this.loadQuizBrowserGrid();
      });
    }
  },

  async populateBrowserFilters() {
    try {
      const meta = await API.get('/user/meta');
      
      const stage = document.getElementById('filter-stage');
      const subject = document.getElementById('filter-subject');

      if (stage) {
        stage.innerHTML = '<option value="">All Stages</option>';
        meta.life_stages.forEach(s => {
          stage.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
      }

      if (subject) {
        subject.innerHTML = '<option value="">All Subjects</option>';
        meta.subjects.forEach(sub => {
          subject.innerHTML += `<option value="${sub.id}">${sub.name}</option>`;
        });
      }

    } catch (err) {
      console.error('Failed to populate library filters', err);
    }
  },

  async loadQuizBrowserGrid() {
    const grid = document.getElementById('quiz-browser-grid');
    if (grid) {
      grid.innerHTML = '<div class="quiz-card skeleton" style="height: 180px;"></div>'.repeat(6);
    }

    try {
      const search = document.getElementById('filter-search')?.value || '';
      const stageId = document.getElementById('filter-stage')?.value || '';
      const subjectId = document.getElementById('filter-subject')?.value || '';
      const diff = document.getElementById('filter-difficulty')?.value || '';

      const query = `/quiz?page=${this.browserPage}&limit=12&search=${encodeURIComponent(search)}&life_stage_id=${stageId}&subject_id=${subjectId}&difficulty=${diff}`;
      const data = await API.get(query);

      this.renderQuizBrowserCards(data.quizzes);
      this.renderQuizBrowserPagination(data.total);

    } catch (err) {
      showToast('Failed to load library quizzes', 'error');
      console.error(err);
    }
  },

  renderQuizBrowserCards(quizzes) {
    const grid = document.getElementById('quiz-browser-grid');
    if (!grid) return;

    if (!quizzes || quizzes.length === 0) {
      grid.innerHTML = `
        <div class="quiz-empty full-width">
          <p>No quizzes found matching your criteria. Try adjusting your search filters.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';
    quizzes.forEach(quiz => {
      const card = document.createElement('div');
      card.className = 'quiz-card';
      
      const difficultyClass = `qc-difficulty-${quiz.difficulty}`;
      const durationMin = Math.round(quiz.duration_seconds / 60);

      card.innerHTML = `
        <div class="qc-header">
          <span class="qc-subject" style="background: ${quiz.subject_color ? quiz.subject_color + '22' : 'var(--primary-light)22'}; color: ${quiz.subject_color || 'var(--text-accent)'}">
            ${quiz.subject_icon || '⚡'} ${quiz.subject_name || 'General'}
          </span>
        </div>
        <h3 class="qc-title">${quiz.title}</h3>
        <div class="qc-meta">
          <span class="qc-tag ${difficultyClass}">${quiz.difficulty}</span>
          <span class="qc-tag">${quiz.question_count || 0} Questions</span>
          <span class="qc-tag">⏱️ ${durationMin} min</span>
        </div>
        <div class="qc-footer">
          <span class="qc-attempts-badge">Attempts: ${quiz.user_attempts} / ${quiz.max_attempts || '∞'}</span>
          <button class="btn btn-primary btn-sm qc-start-btn">Start</button>
        </div>
      `;

      card.addEventListener('click', () => {
        this.navigate('quiz', quiz.id);
      });

      grid.appendChild(card);
    });
  },

  renderQuizBrowserPagination(total) {
    const container = document.getElementById('quiz-pagination');
    if (!container) return;

    container.innerHTML = '';
    const totalPages = Math.ceil(total / 12);
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `page-btn ${this.browserPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        this.browserPage = i;
        this.loadQuizBrowserGrid();
      });
      container.appendChild(btn);
    }
  },

  /* ─────────────────────────────────────────────────────
     GLOBAL NAVIGATION & NOTIFICATIONS
     ───────────────────────────────────────────────────── */
  bindNavEvents() {
    // Nav bar view buttons
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-view');
        this.navigate(targetView);
      });
    });

    // Brand logo returns to dashboard/landing
    const logo = document.getElementById('nav-brand');
    if (logo) {
      logo.addEventListener('click', (e) => {
        e.preventDefault();
        const user = API.getUser();
        if (user) this.navigate('dashboard');
        else this.navigate('landing');
      });
    }

    // Avatar link goes to profile
    const avatar = document.getElementById('nav-avatar');
    if (avatar) {
      avatar.addEventListener('click', () => this.navigate('profile'));
    }

    // Theme toggle
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleTheme();
      });
    }

    // Notifications toggle dropdown
    const notifBtn = document.getElementById('notif-btn');
    if (notifBtn) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = document.getElementById('notif-dropdown');
        if (dropdown) {
          dropdown.classList.toggle('hidden');
          if (!dropdown.classList.contains('hidden')) {
            this.loadNotificationsList();
          }
        }
      });
    }

    // Mark all read button
    const markBtn = document.getElementById('mark-all-read');
    if (markBtn) {
      markBtn.addEventListener('click', () => this.markAllNotificationsRead());
    }

    // Global document click closes notifications dropdown
    document.addEventListener('click', () => {
      const dropdown = document.getElementById('notif-dropdown');
      if (dropdown) dropdown.classList.add('hidden');
    });

    // Mobile Hamburger Toggle
    const burger = document.getElementById('nav-hamburger');
    const links = document.getElementById('nav-links');
    if (burger && links) {
      burger.addEventListener('click', () => {
        links.classList.toggle('mobile-active');
      });
    }
  },

  async loadNotificationsList() {
    const list = document.getElementById('notif-list');
    if (list) {
      list.innerHTML = '<div style="padding: 15px; text-align: center; color: var(--text-secondary);">Loading...</div>';
    }

    try {
      const data = await API.get('/user/notifications');
      this.renderNotifications(data.notifications);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  },

  renderNotifications(notifications) {
    const list = document.getElementById('notif-list');
    if (!list) return;

    if (!notifications || notifications.length === 0) {
      list.innerHTML = '<div style="padding: 15px; text-align: center; color: var(--text-muted);">No notifications.</div>';
      return;
    }

    list.innerHTML = '';
    notifications.forEach(n => {
      const item = document.createElement('div');
      item.className = `notif-item ${n.is_read ? '' : 'unread'}`;
      
      const date = new Date(n.created_at).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      item.innerHTML = `
        <div class="notif-title">${n.title}</div>
        <div class="notif-msg">${n.message}</div>
        <div class="notif-time">${date}</div>
      `;

      // Mark individual notification read on hover/click
      item.addEventListener('click', async () => {
        if (!n.is_read) {
          try {
            await API.put(`/user/notifications/${n.id}/read`);
            item.classList.remove('unread');
            n.is_read = true;
            
            // Update counts
            const countBadge = document.getElementById('notif-badge');
            if (countBadge) {
              let count = parseInt(countBadge.textContent) - 1;
              countBadge.textContent = count;
              if (count <= 0) countBadge.classList.add('hidden');
            }
          } catch (err) {
            console.error(err);
          }
        }

        // Navigate appropriately base on type
        if (n.related_quiz_id && n.type === 'result') {
          this.navigate('results', n.related_quiz_id); // note: might need attempt id rather than quiz id, so we just go to profile/dashboard
        }
      });

      list.appendChild(item);
    });
  },

  async markAllNotificationsRead() {
    const unreadItems = document.querySelectorAll('.notif-item.unread');
    if (unreadItems.length === 0) return;

    // Call API for all of them
    const promises = Array.from(unreadItems).map(async (item) => {
      // Find matching notification element or index
      // We can grab it from custom ID if we set it, or just trigger API read.
      // For simplicity, we can fetch all notifications list and mark all read.
      // Wait, let's mark all read on UI first.
      item.classList.remove('unread');
    });

    try {
      const data = await API.get('/user/notifications');
      const unreadList = data.notifications.filter(n => !n.is_read);
      
      for (const n of unreadList) {
        await API.put(`/user/notifications/${n.id}/read`);
      }

      showToast('All notifications marked as read.', 'success');
      
      const badge = document.getElementById('notif-badge');
      if (badge) {
        badge.textContent = '0';
        badge.classList.add('hidden');
      }

    } catch (err) {
      console.error(err);
    }
  },

  bindGlobalEvents() {
    // Session expired listener
    window.addEventListener('auth_expired', () => {
      this.navigate('landing');
    });
  }
};

window.AppRouter = AppRouter;

// Auto initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  AppRouter.init();
});
