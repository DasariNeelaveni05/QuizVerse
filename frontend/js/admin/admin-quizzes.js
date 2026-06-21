/* ─────────────────────────────────────────────────────
   QuizVerse — Admin Quizzes CRUD Controller
   ───────────────────────────────────────────────────── */

const AdminQuizzes = {
  editingQuizId: null,

  async init() {
    this.editingQuizId = null;
    this.bindEvents();
    await this.loadQuizzes();
  },

  bindEvents() {
    // Add Quiz button
    const addBtn = document.getElementById('add-quiz-btn');
    if (addBtn) {
      addBtn.replaceWith(addBtn.cloneNode(true));
      document.getElementById('add-quiz-btn').addEventListener('click', () => {
        this.openQuizModal();
      });
    }

    // Negative marking checkbox toggle
    const negCheck = document.getElementById('qzf-negative');
    const negVal = document.getElementById('qzf-neg-val');
    if (negCheck && negVal) {
      negCheck.replaceWith(negCheck.cloneNode(true));
      const newCheck = document.getElementById('qzf-negative');
      newCheck.addEventListener('change', (e) => {
        negVal.style.display = e.target.checked ? 'block' : 'none';
      });
    }

    // Form Submit
    const qzForm = document.getElementById('quiz-form');
    if (qzForm) {
      qzForm.replaceWith(qzForm.cloneNode(true));
      document.getElementById('quiz-form').addEventListener('submit', (e) => this.saveQuizForm(e));
    }

    // Modal closes
    document.getElementById('close-quiz-modal').addEventListener('click', () => this.closeQuizModal());
    document.getElementById('cancel-quiz-form').addEventListener('click', () => this.closeQuizModal());
  },

  async loadQuizzes() {
    const tbody = document.getElementById('quizzes-tbody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;">Loading quizzes list...</td></tr>';
    }

    try {
      const data = await API.get('/admin/quizzes');
      this.renderQuizzesTable(data.quizzes);
    } catch (err) {
      showToast('Failed to retrieve quizzes', 'error');
      console.error(err);
    }
  },

  renderQuizzesTable(quizzes) {
    const tbody = document.getElementById('quizzes-tbody');
    if (!tbody) return;

    if (!quizzes || quizzes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;">No quizzes found in library.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    quizzes.forEach(q => {
      const statusText = q.is_active ? 'Active' : 'Inactive';
      const statusStyle = q.is_active ? 'color:var(--success-light)' : 'color:var(--text-muted)';
      const durationMin = Math.round(q.duration_seconds / 60);

      tbody.innerHTML += `
        <tr>
          <td>${q.id}</td>
          <td><strong>${q.title}</strong></td>
          <td>${q.subject_name || 'General'}</td>
          <td>${q.question_count || 0} items</td>
          <td>${q.attempt_count || 0} attempts</td>
          <td>⏱️ ${durationMin} min</td>
          <td><span style="${statusStyle}">${statusText}</span></td>
          <td style="display:flex; gap: 8px;">
            <button class="btn btn-ghost btn-xs" id="qz-edit-btn-${q.id}">Edit</button>
            <button class="btn btn-danger btn-xs" id="qz-delete-btn-${q.id}" style="box-shadow:none;">Delete</button>
          </td>
        </tr>
      `;
    });

    // Bind edit / delete triggers
    quizzes.forEach(q => {
      document.getElementById(`qz-edit-btn-${q.id}`).addEventListener('click', () => this.editQuiz(q.id));
      document.getElementById(`qz-delete-btn-${q.id}`).addEventListener('click', () => this.deleteQuiz(q.id));
    });
  },

  async deleteQuiz(id) {
    if (!confirm('Are you sure you want to delete this quiz? This will remove all student attempts and leaderboard entries associated with it.')) return;
    try {
      await API.delete(`/admin/quizzes/${id}`);
      showToast('Quiz deleted successfully.', 'success');
      this.loadQuizzes();
    } catch (err) {
      showToast(err.message || 'Failed to delete quiz', 'error');
    }
  },

  openQuizModal(quiz = null, questions = []) {
    this.editingQuizId = quiz ? quiz.id : null;

    const modalTitle = document.getElementById('quiz-modal-title');
    if (modalTitle) modalTitle.textContent = quiz ? 'Edit Quiz' : 'Create Quiz';

    // Populate dropdowns from AdminApp metadata
    const qzSub = document.getElementById('qzf-subject');
    const qzStage = document.getElementById('qzf-stage');

    if (qzSub && AdminApp.meta) {
      qzSub.innerHTML = '<option value="">Select Subject</option>';
      AdminApp.meta.subjects.forEach(sub => {
        qzSub.innerHTML += `<option value="${sub.id}">${sub.name}</option>`;
      });
    }

    if (qzStage && AdminApp.meta) {
      qzStage.innerHTML = '<option value="">Select Life Stage</option>';
      AdminApp.meta.life_stages.forEach(stage => {
        qzStage.innerHTML += `<option value="${stage.id}">${stage.name}</option>`;
      });
    }

    // Fields
    const qzTitle = document.getElementById('qzf-title');
    const qzDesc = document.getElementById('qzf-description');
    const qzDur = document.getElementById('qzf-duration');
    const qzMarks = document.getElementById('qzf-marks');
    const qzPass = document.getElementById('qzf-pass');
    const qzDiff = document.getElementById('qzf-difficulty');
    const qzAttempts = document.getElementById('qzf-attempts');
    const qzNeg = document.getElementById('qzf-negative');
    const qzNegVal = document.getElementById('qzf-neg-val');
    const qzQuestions = document.getElementById('qzf-questions');

    if (quiz) {
      if (qzTitle) qzTitle.value = quiz.title || '';
      if (qzDesc) qzDesc.value = quiz.description || '';
      if (qzSub) qzSub.value = quiz.subject_id || '';
      if (qzStage) qzStage.value = quiz.life_stage_id || '';
      if (qzDur) qzDur.value = quiz.duration_seconds || 1800;
      if (qzMarks) qzMarks.value = quiz.total_marks || 100;
      if (qzPass) qzPass.value = quiz.pass_percentage || 40;
      if (qzDiff) qzDiff.value = quiz.difficulty || 'mixed';
      if (qzAttempts) qzAttempts.value = quiz.max_attempts || 3;
      if (qzNeg) {
        qzNeg.checked = !!quiz.negative_marking;
        if (qzNegVal) {
          qzNegVal.style.display = quiz.negative_marking ? 'block' : 'none';
          qzNegVal.value = quiz.negative_marks_per_wrong || 0.25;
        }
      }

      // Map question IDs to comma list
      const ids = questions.map(q => q.question_id).join(', ');
      if (qzQuestions) qzQuestions.value = ids;

    } else {
      if (qzTitle) qzTitle.value = '';
      if (qzDesc) qzDesc.value = '';
      if (qzSub) qzSub.value = '';
      if (qzStage) qzStage.value = '';
      if (qzDur) qzDur.value = 1800;
      if (qzMarks) qzMarks.value = 100;
      if (qzPass) qzPass.value = 40;
      if (qzDiff) qzDiff.value = 'mixed';
      if (qzAttempts) qzAttempts.value = 3;
      if (qzNeg) {
        qzNeg.checked = false;
        if (qzNegVal) {
          qzNegVal.style.display = 'none';
          qzNegVal.value = 0.25;
        }
      }
      if (qzQuestions) qzQuestions.value = '';
    }

    document.getElementById('quiz-modal').classList.remove('hidden');
  },

  async editQuiz(id) {
    try {
      const data = await API.get(`/admin/quizzes/${id}`);
      this.openQuizModal(data.quiz, data.questions);
    } catch (err) {
      showToast('Failed to fetch quiz information', 'error');
      console.error(err);
    }
  },

  closeQuizModal() {
    document.getElementById('quiz-modal').classList.add('hidden');
    this.editingQuizId = null;
  },

  async saveQuizForm(e) {
    e.preventDefault();

    const title = document.getElementById('qzf-title').value.trim();
    const description = document.getElementById('qzf-description').value.trim();
    const subject_id = document.getElementById('qzf-subject').value ? parseInt(document.getElementById('qzf-subject').value) : null;
    const life_stage_id = document.getElementById('qzf-stage').value ? parseInt(document.getElementById('qzf-stage').value) : null;
    const duration_seconds = parseInt(document.getElementById('qzf-duration').value);
    const total_marks = parseFloat(document.getElementById('qzf-marks').value);
    const pass_percentage = parseFloat(document.getElementById('qzf-pass').value);
    const difficulty = document.getElementById('qzf-difficulty').value;
    const max_attempts = parseInt(document.getElementById('qzf-attempts').value);
    const negative_marking = document.getElementById('qzf-negative').checked;
    const negative_marks_per_wrong = negative_marking ? parseFloat(document.getElementById('qzf-neg-val').value) : 0;
    const qIdsStr = document.getElementById('qzf-questions').value;

    const question_ids = qIdsStr
      .split(',')
      .map(id => parseInt(id.trim()))
      .filter(id => !isNaN(id));

    const payload = {
      title, description, subject_id, life_stage_id, duration_seconds, total_marks,
      pass_percentage, difficulty, max_attempts, negative_marking, negative_marks_per_wrong,
      question_ids
    };

    try {
      if (this.editingQuizId) {
        await API.put(`/admin/quizzes/${this.editingQuizId}`, payload);
        showToast('Quiz updated successfully.', 'success');
      } else {
        await API.post('/admin/quizzes', payload);
        showToast('Quiz created successfully.', 'success');
      }

      this.closeQuizModal();
      this.loadQuizzes();
    } catch (err) {
      showToast(err.message || 'Failed to save quiz settings', 'error');
    }
  }
};

window.AdminQuizzes = AdminQuizzes;
