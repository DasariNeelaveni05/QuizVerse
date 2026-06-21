/* ─────────────────────────────────────────────────────
   QuizVerse — Authentication Manager
   ───────────────────────────────────────────────────── */

const Auth = {
  init() {
    this.bindEvents();
    this.restoreRememberedEmail();
  },

  restoreRememberedEmail() {
    const rememberedEmail = localStorage.getItem('quizverse_remembered_email');
    const emailInput = document.getElementById('login-email');
    const rememberCheckbox = document.getElementById('login-remember');
    if (rememberedEmail && emailInput) {
      emailInput.value = rememberedEmail;
      if (rememberCheckbox) rememberCheckbox.checked = true;
    }
  },

  bindEvents() {
    // Tab switching
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');

    if (tabLogin && tabRegister && loginForm && registerForm) {
      tabLogin.addEventListener('click', () => this.switchTab('login'));
      tabRegister.addEventListener('click', () => this.switchTab('register'));
    }

    if (switchToRegister) {
      switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTab('register');
      });
    }

    if (switchToLogin) {
      switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchTab('login');
      });
    }

    // Toggle Password Visibility
    document.querySelectorAll('.pw-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (input) {
          if (input.type === 'password') {
            input.type = 'text';
            btn.textContent = '🙈';
          } else {
            input.type = 'password';
            btn.textContent = '👁';
          }
        }
      });
    });

    // Password strength check
    const regPassword = document.getElementById('reg-password');
    if (regPassword) {
      regPassword.addEventListener('input', () => this.checkPasswordStrength(regPassword.value));
    }

    // Social login mock handlers
    ['social-google', 'social-github'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          showToast('Social login is mock-only. Please use email registration.', 'warning');
        });
      }
    });

    // Login Form Submit
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }

    // Register Form Submit
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => this.handleRegister(e));
    }

    // Global Logout Button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => this.handleLogout());
    }
  },

  switchTab(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (tab === 'login') {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      loginForm.classList.add('active');
      loginForm.classList.remove('hidden');
      registerForm.classList.remove('active');
      registerForm.classList.add('hidden');
    } else {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      registerForm.classList.add('active');
      registerForm.classList.remove('hidden');
      loginForm.classList.remove('active');
      loginForm.classList.add('hidden');
    }
  },

  checkPasswordStrength(pw) {
    const strengthBar = document.getElementById('pw-strength');
    if (!strengthBar) return;

    if (!pw) {
      strengthBar.className = 'pw-strength';
      strengthBar.style.width = '0';
      return;
    }

    let strength = 0;
    if (pw.length >= 6) strength += 20;
    if (pw.length >= 10) strength += 20;
    if (/[A-Z]/.test(pw)) strength += 20;
    if (/[0-9]/.test(pw)) strength += 20;
    if (/[^A-Za-z0-9]/.test(pw)) strength += 20;

    strengthBar.className = 'pw-strength';
    strengthBar.style.width = `${strength}%`;

    if (strength <= 40) strengthBar.classList.add('weak');
    else if (strength <= 80) strengthBar.classList.add('medium');
    else strengthBar.classList.add('strong');
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const submitBtn = document.getElementById('login-submit');
    const rememberMe = document.getElementById('login-remember')?.checked;

    this.setLoading(submitBtn, true);

    try {
      const data = await API.post('/auth/login', { email, password });
      
      API.setToken(data.token);
      API.setUser(data.user);

      if (rememberMe) {
        localStorage.setItem('quizverse_remembered_email', email);
      } else {
        localStorage.removeItem('quizverse_remembered_email');
      }

      showToast(data.message, 'success');
      
      // Navigate to app views
      this.redirectPostAuth(data.user);
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      this.setLoading(submitBtn, false);
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const submitBtn = document.getElementById('register-submit');

    this.setLoading(submitBtn, true);

    try {
      const data = await API.post('/auth/register', { name, email, password });
      
      API.setToken(data.token);
      API.setUser(data.user);

      showToast(data.message, 'success');
      
      // New user always goes to onboarding
      window.AppRouter.navigate('onboarding');
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      this.setLoading(submitBtn, false);
    }
  },

  handleLogout() {
    API.clearAuth();
    showToast('Logged out successfully', 'success');
    
    // Hide navigation
    const nav = document.getElementById('main-nav');
    if (nav) nav.classList.add('hidden');

    window.AppRouter.navigate('landing');
  },

  redirectPostAuth(user) {
    // Show nav
    const nav = document.getElementById('main-nav');
    if (nav) {
      nav.classList.remove('hidden');
      // If user is admin, show exit admin button and link in sidebar
      const navAvatar = document.getElementById('nav-avatar');
      if (navAvatar) {
        navAvatar.textContent = user.name.charAt(0).toUpperCase();
      }
    }

    if (user.role === 'admin') {
      window.AppRouter.navigate('admin');
      return;
    }

    // Check if onboarding complete
    if (user.profile && user.profile.life_stage_id) {
      window.AppRouter.navigate('dashboard');
    } else {
      window.AppRouter.navigate('onboarding');
    }
  },

  setLoading(button, isLoading) {
    if (!button) return;
    const textSpan = button.querySelector('.btn-text');
    const loaderSpan = button.querySelector('.btn-loader');
    
    if (isLoading) {
      button.disabled = true;
      if (textSpan) textSpan.classList.add('hidden');
      if (loaderSpan) loaderSpan.classList.remove('hidden');
    } else {
      button.disabled = false;
      if (textSpan) textSpan.classList.remove('hidden');
      if (loaderSpan) loaderSpan.classList.add('hidden');
    }
  }
};

window.Auth = Auth;
