/* ─────────────────────────────────────────────────────
   QuizVerse — User Onboarding Wizard
   ───────────────────────────────────────────────────── */

const Onboarding = {
  currentStep: 1,
  meta: null,
  
  // Selection state
  selectedStageId: null,
  selectedBoardId: null,
  selectedGradeId: null,
  selectedStreamId: null,
  selectedSubjectIds: [],

  async init() {
    this.currentStep = 1;
    this.selectedStageId = null;
    this.selectedBoardId = null;
    this.selectedGradeId = null;
    this.selectedStreamId = null;
    this.selectedSubjectIds = [];

    this.bindEvents();
    await this.loadMetadata();
    this.showStep(1);
  },

  bindEvents() {
    const btnNext = document.getElementById('ob-next');
    const btnBack = document.getElementById('ob-back');

    if (btnNext) {
      btnNext.replaceWith(btnNext.cloneNode(true));
    }
    if (btnBack) {
      btnBack.replaceWith(btnBack.cloneNode(true));
    }

    document.getElementById('ob-next').addEventListener('click', () => this.handleNext());
    document.getElementById('ob-back').addEventListener('click', () => this.handleBack());
  },

  async loadMetadata() {
    try {
      this.meta = await API.get('/user/meta');
      this.renderStages();
      this.renderBoardsAndGrades();
      this.renderStreams();
    } catch (err) {
      showToast('Failed to load personalization settings', 'error');
      console.error(err);
    }
  },

  renderStages() {
    const grid = document.getElementById('stage-grid');
    if (!grid || !this.meta) return;

    grid.innerHTML = '';
    this.meta.life_stages.forEach(stage => {
      const card = document.createElement('div');
      card.className = 'stage-item';
      card.dataset.id = stage.id;
      
      // Select icons based on name/slug
      let emoji = '📚';
      if (stage.slug.includes('high')) emoji = '📝';
      if (stage.slug.includes('inter')) emoji = '🔬';
      if (stage.slug.includes('entrance')) emoji = '🎯';
      if (stage.slug.includes('degree')) emoji = '🎓';
      if (stage.slug.includes('comp')) emoji = '🏛️';
      if (stage.slug.includes('career')) emoji = '💻';
      if (stage.slug.includes('interview')) emoji = '🤝';

      card.innerHTML = `
        <div class="stage-icon">${emoji}</div>
        <div class="stage-name" style="max-width: unset;">${stage.name}</div>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('#stage-grid .stage-item').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectedStageId = parseInt(stage.id);
        
        // Filter grades for Step 2
        this.filterGrades();
      });

      grid.appendChild(card);
    });
  },

  renderBoardsAndGrades() {
    const boardSelect = document.getElementById('ob-board');
    if (boardSelect && this.meta) {
      boardSelect.innerHTML = '<option value="">Select Board</option>';
      this.meta.boards.forEach(board => {
        boardSelect.innerHTML += `<option value="${board.id}">${board.name}</option>`;
      });
      boardSelect.addEventListener('change', (e) => {
        this.selectedBoardId = e.target.value ? parseInt(e.target.value) : null;
      });
    }

    const gradeSelect = document.getElementById('ob-grade');
    if (gradeSelect) {
      gradeSelect.addEventListener('change', (e) => {
        this.selectedGradeId = e.target.value ? parseInt(e.target.value) : null;
        if (this.selectedGradeId) {
          this.loadSubjects();
        }
      });
    }
  },

  filterGrades() {
    const gradeSelect = document.getElementById('ob-grade');
    if (!gradeSelect || !this.meta) return;

    gradeSelect.innerHTML = '<option value="">Select Grade</option>';
    this.selectedGradeId = null;

    const filtered = this.meta.grades.filter(g => g.life_stage_id === this.selectedStageId);
    filtered.forEach(grade => {
      gradeSelect.innerHTML += `<option value="${grade.id}">${grade.name}</option>`;
    });
  },

  renderStreams() {
    const grid = document.getElementById('stream-grid');
    if (!grid || !this.meta) return;

    grid.innerHTML = '';
    this.meta.streams.forEach(stream => {
      const card = document.createElement('div');
      card.className = 'stage-item'; // reuse stage-item design
      card.dataset.id = stream.id;

      let emoji = '🔬';
      if (stream.slug === 'mpc') emoji = '📐';
      if (stream.slug === 'bipc') emoji = '🧬';
      if (stream.slug === 'cec') emoji = '📊';
      if (stream.slug === 'mec') emoji = '📈';
      if (stream.slug === 'general') emoji = '🧩';

      card.innerHTML = `
        <div class="stage-icon">${emoji}</div>
        <div class="stage-name" style="max-width: unset; font-size: 11px;">${stream.name}</div>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('#stream-grid .stage-item').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectedStreamId = parseInt(stream.id);
        this.loadSubjects();
      });

      grid.appendChild(card);
    });
  },

  loadSubjects() {
    const grid = document.getElementById('ob-subject-grid');
    if (!grid || !this.meta) return;

    grid.innerHTML = '';
    this.selectedSubjectIds = [];

    // Filter subjects based on stage, grade, stream
    let filtered = this.meta.subjects.filter(sub => {
      // Must match stage if stage is specified
      if (sub.life_stage_id && sub.life_stage_id !== this.selectedStageId) return false;
      // Must match stream if stream is specified
      if (sub.stream_id && sub.stream_id !== this.selectedStreamId) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<p class="ob-hint">No specific subjects found. You will receive general subjects.</p>';
      return;
    }

    filtered.forEach(sub => {
      const card = document.createElement('div');
      card.className = 'stage-item'; // reuse stage item styles
      card.dataset.id = sub.id;
      
      card.innerHTML = `
        <div class="stage-icon">${sub.icon || '📚'}</div>
        <div class="stage-name" style="max-width: unset; font-size: 11px; color: ${sub.color || 'var(--text-accent)'}">${sub.name}</div>
      `;

      card.addEventListener('click', () => {
        if (card.classList.contains('active')) {
          card.classList.remove('active');
          this.selectedSubjectIds = this.selectedSubjectIds.filter(id => id !== sub.id);
        } else {
          card.classList.add('active');
          this.selectedSubjectIds.push(sub.id);
        }
      });

      grid.appendChild(card);
    });
  },

  showStep(step) {
    this.currentStep = step;
    
    // Hide all steps
    document.querySelectorAll('.ob-step').forEach(s => {
      s.classList.add('hidden');
      s.classList.remove('active');
    });

    // Show target step
    const targetStep = document.getElementById(`ob-step-${step}`);
    if (targetStep) {
      targetStep.classList.remove('hidden');
      targetStep.classList.add('active');
    }

    // Update dots
    document.querySelectorAll('.step-dot').forEach(dot => {
      const dotStep = parseInt(dot.getAttribute('data-step'));
      dot.className = 'step-dot';
      if (dotStep === step) dot.classList.add('active');
      else if (dotStep < step) dot.classList.add('completed');
    });

    // Update buttons
    const btnBack = document.getElementById('ob-back');
    const btnNext = document.getElementById('ob-next');

    if (step === 1) {
      btnBack.style.display = 'none';
    } else {
      btnBack.style.display = 'inline-flex';
    }

    if (step === 4) {
      btnNext.textContent = 'Finish & Explore';
    } else {
      btnNext.textContent = 'Next →';
    }
  },

  handleNext() {
    if (this.currentStep === 1) {
      if (!this.selectedStageId) {
        showToast('Please select a life stage to proceed.', 'warning');
        return;
      }
      this.showStep(2);
    } 
    else if (this.currentStep === 2) {
      if (!this.selectedGradeId) {
        showToast('Please select a grade/class to proceed.', 'warning');
        return;
      }
      
      // If Stage is NOT Intermediate (Class 11-12, usually stage ID 3), 
      // we don't need stream selection. Skip to Step 4.
      // Let's verify stage ID for Intermediate
      const intermediateStage = this.meta.life_stages.find(s => s.slug === 'intermediate-11-12');
      const intermediateId = intermediateStage ? intermediateStage.id : 3;

      if (this.selectedStageId !== intermediateId) {
        // Auto select general stream (CEC/general)
        const generalStream = this.meta.streams.find(s => s.slug === 'general');
        this.selectedStreamId = generalStream ? generalStream.id : 5;
        this.loadSubjects();
        this.showStep(4);
      } else {
        this.showStep(3);
      }
    } 
    else if (this.currentStep === 3) {
      if (!this.selectedStreamId) {
        showToast('Please select a stream to proceed.', 'warning');
        return;
      }
      this.showStep(4);
    } 
    else if (this.currentStep === 4) {
      this.submitOnboarding();
    }
  },

  handleBack() {
    if (this.currentStep === 4) {
      const intermediateStage = this.meta.life_stages.find(s => s.slug === 'intermediate-11-12');
      const intermediateId = intermediateStage ? intermediateStage.id : 3;

      if (this.selectedStageId !== intermediateId) {
        this.showStep(2);
      } else {
        this.showStep(3);
      }
    } else if (this.currentStep === 3) {
      this.showStep(2);
    } else if (this.currentStep === 2) {
      this.showStep(1);
    }
  },

  async submitOnboarding() {
    try {
      const submitData = {
        life_stage_id: this.selectedStageId,
        board_id: this.selectedBoardId,
        grade_id: this.selectedGradeId,
        stream_id: this.selectedStreamId,
        subject_ids: this.selectedSubjectIds
      };

      await API.put('/user/profile', submitData);
      
      // Refresh user object
      const data = await API.get('/auth/me');
      API.setUser(data.user);

      showToast('Welcome to QuizVerse! Your journey starts now.', 'success');
      
      // Show main nav
      const nav = document.getElementById('main-nav');
      if (nav) nav.classList.remove('hidden');

      window.AppRouter.navigate('dashboard');
    } catch (err) {
      showToast(err.message || 'Failed to complete setup.', 'error');
      console.error(err);
    }
  }
};

window.Onboarding = Onboarding;
