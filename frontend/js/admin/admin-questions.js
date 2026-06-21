/* ─────────────────────────────────────────────────────
   QuizVerse — Admin Questions CRUD Controller
   ───────────────────────────────────────────────────── */

const AdminQuestions = {
  currentPage: 1,
  editingQuestionId: null,

  async init() {
    this.currentPage = 1;
    this.editingQuestionId = null;

    this.bindEvents();
    this.populateFilters();
    await this.loadQuestions();
  },

  bindEvents() {
    // Search & Filter change events
    const search = document.getElementById('q-search');
    const subFilter = document.getElementById('q-subject-filter');
    const diffFilter = document.getElementById('q-difficulty-filter');

    if (search) {
      search.replaceWith(search.cloneNode(true));
      document.getElementById('q-search').addEventListener('input', () => {
        this.currentPage = 1;
        this.loadQuestions();
      });
    }

    if (subFilter) {
      subFilter.replaceWith(subFilter.cloneNode(true));
      document.getElementById('q-subject-filter').addEventListener('change', () => {
        this.currentPage = 1;
        this.loadQuestions();
      });
    }

    if (diffFilter) {
      diffFilter.replaceWith(diffFilter.cloneNode(true));
      document.getElementById('q-difficulty-filter').addEventListener('change', () => {
        this.currentPage = 1;
        this.loadQuestions();
      });
    }

    // Modal Add button
    const addBtn = document.getElementById('add-question-btn');
    if (addBtn) {
      addBtn.replaceWith(addBtn.cloneNode(true));
      document.getElementById('add-question-btn').addEventListener('click', () => {
        this.openQuestionModal();
      });
    }

    // Question Form Submit
    const qForm = document.getElementById('question-form');
    if (qForm) {
      qForm.replaceWith(qForm.cloneNode(true));
      document.getElementById('question-form').addEventListener('submit', (e) => this.saveQuestionForm(e));
    }

    // Option type change
    const qType = document.getElementById('qf-type');
    if (qType) {
      qType.replaceWith(qType.cloneNode(true));
      document.getElementById('qf-type').addEventListener('change', (e) => this.handleTypeChange(e.target.value));
    }

    // Subject selection change (updates topics)
    const qSubject = document.getElementById('qf-subject');
    if (qSubject) {
      qSubject.replaceWith(qSubject.cloneNode(true));
      document.getElementById('qf-subject').addEventListener('change', (e) => this.updateTopicsDropdown(e.target.value));
    }

    // Add option button
    const addOpt = document.getElementById('add-option-btn');
    if (addOpt) {
      addOpt.replaceWith(addOpt.cloneNode(true));
      document.getElementById('add-option-btn').addEventListener('click', () => this.addOptionItem());
    }

    // Close buttons for Question Modal
    document.getElementById('close-question-modal').addEventListener('click', () => this.closeQuestionModal());
    document.getElementById('cancel-question-form').addEventListener('click', () => this.closeQuestionModal());

    // Bulk upload buttons
    const bulkBtn = document.getElementById('bulk-upload-btn');
    if (bulkBtn) {
      bulkBtn.replaceWith(bulkBtn.cloneNode(true));
      document.getElementById('bulk-upload-btn').addEventListener('click', () => this.openBulkModal());
    }

    document.getElementById('close-bulk-modal').addEventListener('click', () => this.closeBulkModal());
    document.getElementById('cancel-bulk').addEventListener('click', () => this.closeBulkModal());

    // Setup Drag and Drop
    this.setupDragAndDrop();
  },

  populateFilters() {
    const subFilter = document.getElementById('q-subject-filter');
    if (subFilter && AdminApp.meta) {
      subFilter.innerHTML = '<option value="">All Subjects</option>';
      AdminApp.meta.subjects.forEach(sub => {
        subFilter.innerHTML += `<option value="${sub.id}">${sub.name}</option>`;
      });
    }
  },

  async loadQuestions() {
    const tbody = document.getElementById('questions-tbody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Loading questions library...</td></tr>';
    }

    try {
      const search = document.getElementById('q-search')?.value || '';
      const subId = document.getElementById('q-subject-filter')?.value || '';
      const diff = document.getElementById('q-difficulty-filter')?.value || '';

      const data = await API.get(`/admin/questions?page=${this.currentPage}&limit=15&search=${encodeURIComponent(search)}&subject_id=${subId}&difficulty=${diff}`);

      this.renderQuestionsTable(data.questions);
      this.renderPagination(data.total);

    } catch (err) {
      showToast('Failed to load questions list', 'error');
      console.error(err);
    }
  },

  renderQuestionsTable(questions) {
    const tbody = document.getElementById('questions-tbody');
    if (!tbody) return;

    if (!questions || questions.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No questions match filter criteria.</td></tr>';
      return;
    }

    tbody.innerHTML = '';
    questions.forEach(q => {
      const difficultyClass = `qc-difficulty-${q.difficulty}`;
      tbody.innerHTML += `
        <tr>
          <td>${q.id}</td>
          <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <strong>${q.question_text}</strong>
          </td>
          <td>${q.subject_name || 'General'}</td>
          <td><span class="badge-tag">${q.question_type.toUpperCase()}</span></td>
          <td><span class="qc-tag ${difficultyClass}">${q.difficulty}</span></td>
          <td style="display:flex; gap: 8px;">
            <button class="btn btn-ghost btn-xs" id="q-edit-btn-${q.id}">Edit</button>
            <button class="btn btn-danger btn-xs" id="q-delete-btn-${q.id}" style="box-shadow:none;">Delete</button>
          </td>
        </tr>
      `;
    });

    // Bind edit/delete
    questions.forEach(q => {
      document.getElementById(`q-edit-btn-${q.id}`).addEventListener('click', () => this.editQuestion(q.id));
      document.getElementById(`q-delete-btn-${q.id}`).addEventListener('click', () => this.deleteQuestion(q.id));
    });
  },

  renderPagination(total) {
    const container = document.getElementById('q-pagination');
    if (!container) return;

    container.innerHTML = '';
    const totalPages = Math.ceil(total / 15);
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `page-btn ${this.currentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        this.currentPage = i;
        this.loadQuestions();
      });
      container.appendChild(btn);
    }
  },

  async deleteQuestion(id) {
    if (!confirm('Are you sure you want to delete this question? This action is permanent and may affect existing quizzes.')) return;
    try {
      await API.delete(`/admin/questions/${id}`);
      showToast('Question deleted successfully.', 'success');
      this.loadQuestions();
    } catch (err) {
      showToast(err.message || 'Failed to delete question', 'error');
    }
  },

  openQuestionModal(question = null) {
    this.editingQuestionId = question ? question.id : null;
    
    // Set title
    const modalTitle = document.getElementById('question-modal-title');
    if (modalTitle) modalTitle.textContent = question ? 'Edit Question' : 'Add Question';

    // Populate modal subjects drop down
    const qSub = document.getElementById('qf-subject');
    if (qSub && AdminApp.meta) {
      qSub.innerHTML = '<option value="">Select Subject</option>';
      AdminApp.meta.subjects.forEach(sub => {
        qSub.innerHTML += `<option value="${sub.id}">${sub.name}</option>`;
      });
    }

    const qText = document.getElementById('qf-text');
    const qType = document.getElementById('qf-type');
    const qDiff = document.getElementById('qf-difficulty');
    const qExp = document.getElementById('qf-explanation');

    if (question) {
      if (qText) qText.value = question.question_text || '';
      if (qType) qType.value = question.question_type || 'mcq';
      if (qDiff) qDiff.value = question.difficulty || 'medium';
      if (qExp) qExp.value = question.explanation || '';
      if (qSub) qSub.value = question.subject_id || '';
      
      this.updateTopicsDropdown(question.subject_id, question.topic_id);
      this.loadOptionsForEdit(question.options, question.question_type);
    } else {
      if (qText) qText.value = '';
      if (qType) qType.value = 'mcq';
      if (qDiff) qDiff.value = 'medium';
      if (qExp) qExp.value = '';
      if (qSub) qSub.value = '';
      
      this.updateTopicsDropdown(null);
      this.handleTypeChange('mcq');
    }

    document.getElementById('question-modal').classList.remove('hidden');
  },

  updateTopicsDropdown(subjectId, selectedTopicId = null) {
    const qTopic = document.getElementById('qf-topic');
    if (!qTopic) return;

    qTopic.innerHTML = '<option value="">Select Topic</option>';
    if (!subjectId || !AdminApp.meta) return;

    const filtered = AdminApp.meta.topics.filter(t => t.subject_id === parseInt(subjectId));
    filtered.forEach(t => {
      const selected = selectedTopicId && parseInt(t.id) === parseInt(selectedTopicId) ? 'selected' : '';
      qTopic.innerHTML += `<option value="${t.id}" ${selected}>${t.name}</option>`;
    });
  },

  handleTypeChange(type) {
    const list = document.getElementById('options-list');
    const addOptBtn = document.getElementById('add-option-btn');
    if (!list || !addOptBtn) return;

    list.innerHTML = '';

    if (type === 'mcq') {
      addOptBtn.style.display = 'inline-flex';
      // Add 4 default options
      this.addOptionItem('', false);
      this.addOptionItem('', false);
      this.addOptionItem('', false);
      this.addOptionItem('', false);
    } 
    else if (type === 'true_false') {
      addOptBtn.style.display = 'none';
      this.addOptionItem('True', true, false);
      this.addOptionItem('False', false, false);
    } 
    else if (type === 'fill_blank') {
      addOptBtn.style.display = 'none';
      list.innerHTML = `
        <div class="form-group">
          <label>Correct Blank Answer Text *</label>
          <input type="text" class="fib-correct-text" placeholder="e.g. photosynthesis" required style="background: rgba(255,255,255,0.05);" />
        </div>
      `;
    }
  },

  loadOptionsForEdit(options, type) {
    const list = document.getElementById('options-list');
    const addOptBtn = document.getElementById('add-option-btn');
    if (!list || !addOptBtn) return;

    list.innerHTML = '';

    if (type === 'mcq') {
      addOptBtn.style.display = 'inline-flex';
      options.forEach(opt => {
        this.addOptionItem(opt.option_text, !!opt.is_correct);
      });
    } 
    else if (type === 'true_false') {
      addOptBtn.style.display = 'none';
      const trueOpt = options.find(o => o.option_text === 'True') || { is_correct: false };
      const falseOpt = options.find(o => o.option_text === 'False') || { is_correct: false };
      
      this.addOptionItem('True', !!trueOpt.is_correct, false);
      this.addOptionItem('False', !!falseOpt.is_correct, false);
    } 
    else if (type === 'fill_blank') {
      addOptBtn.style.display = 'none';
      const correctOpt = options.find(o => o.is_correct) || { option_text: '' };
      list.innerHTML = `
        <div class="form-group">
          <label>Correct Blank Answer Text *</label>
          <input type="text" class="fib-correct-text" value="${correctOpt.option_text}" required style="background: rgba(255,255,255,0.05);" />
        </div>
      `;
    }
  },

  addOptionItem(text = '', isCorrect = false, allowRemove = true) {
    const list = document.getElementById('options-list');
    if (!list) return;

    const item = document.createElement('div');
    item.className = 'option-form-item';
    item.style.marginBottom = '8px';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'qf-correct-radio';
    radio.checked = isCorrect;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'qf-option-input-text';
    input.value = text;
    input.placeholder = 'Option text...';
    input.required = true;
    
    item.appendChild(radio);
    item.appendChild(input);

    if (allowRemove) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn-remove-option';
      removeBtn.textContent = '✕';
      removeBtn.addEventListener('click', () => {
        item.remove();
      });
      item.appendChild(removeBtn);
    }

    list.appendChild(item);
  },

  async editQuestion(id) {
    try {
      const data = await API.get(`/admin/questions/${id}`);
      this.openQuestionModal(data.question);
      // Re-populate options
      this.loadOptionsForEdit(data.options, data.question.question_type);
    } catch (err) {
      showToast('Failed to retrieve question details', 'error');
      console.error(err);
    }
  },

  closeQuestionModal() {
    document.getElementById('question-modal').classList.add('hidden');
    this.editingQuestionId = null;
  },

  async saveQuestionForm(e) {
    e.preventDefault();

    const subject_id = parseInt(document.getElementById('qf-subject').value);
    const topic_id = parseInt(document.getElementById('qf-topic').value);
    const question_text = document.getElementById('qf-text').value.trim();
    const question_type = document.getElementById('qf-type').value;
    const difficulty = document.getElementById('qf-difficulty').value;
    const explanation = document.getElementById('qf-explanation').value.trim();

    if (!subject_id || !topic_id) {
      showToast('Please select subject and topic', 'warning');
      return;
    }

    // Format options payload
    let options = [];
    if (question_type === 'mcq' || question_type === 'true_false') {
      const items = document.querySelectorAll('#options-list .option-form-item');
      if (items.length === 0) {
        showToast('Please add options', 'warning');
        return;
      }

      let checkSelected = false;
      items.forEach(item => {
        const text = item.querySelector('.qf-option-input-text').value.trim();
        const isCorrect = item.querySelector('input[type="radio"]').checked;
        if (isCorrect) checkSelected = true;
        options.push({ text, is_correct: isCorrect });
      });

      if (!checkSelected) {
        showToast('Please select one option as correct answer.', 'warning');
        return;
      }
    } 
    else if (question_type === 'fill_blank') {
      const ansVal = document.querySelector('.fib-correct-text').value.trim();
      if (!ansVal) {
        showToast('Please enter correct answer.', 'warning');
        return;
      }
      options.push({ text: ansVal, is_correct: true });
    }

    const payload = {
      subject_id, topic_id, question_text, question_type, difficulty, explanation, options
    };

    try {
      if (this.editingQuestionId) {
        await API.put(`/admin/questions/${this.editingQuestionId}`, payload);
        showToast('Question updated successfully.', 'success');
      } else {
        await API.post('/admin/questions', payload);
        showToast('Question added successfully.', 'success');
      }

      this.closeQuestionModal();
      this.loadQuestions();
    } catch (err) {
      showToast(err.message || 'Failed to save question', 'error');
    }
  },

  // BULK UPLOAD CSV
  selectedCsvFile: null,

  openBulkModal() {
    this.selectedCsvFile = null;
    const dropText = document.getElementById('dz-filename');
    if (dropText) dropText.textContent = '';
    
    const resDiv = document.getElementById('bulk-result');
    if (resDiv) resDiv.innerHTML = '';

    document.getElementById('bulk-modal').classList.remove('hidden');
  },

  closeBulkModal() {
    document.getElementById('bulk-modal').classList.add('hidden');
    this.selectedCsvFile = null;
  },

  setupDragAndDrop() {
    const zone = document.getElementById('drop-zone');
    const input = document.getElementById('csv-file-input');
    const uploadBtn = document.getElementById('upload-csv-btn');

    if (!zone || !input || !uploadBtn) return;

    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => {
      zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      if (e.dataTransfer.files.length > 0) {
        this.handleFileSelected(e.dataTransfer.files[0]);
      }
    });

    zone.addEventListener('click', () => {
      input.click();
    });

    input.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.handleFileSelected(e.target.files[0]);
      }
    });

    uploadBtn.replaceWith(uploadBtn.cloneNode(true));
    document.getElementById('upload-csv-btn').addEventListener('click', () => {
      this.uploadCsvFile();
    });
  },

  handleFileSelected(file) {
    if (file.name.slice(-4).toLowerCase() !== '.csv') {
      showToast('Please select a valid .csv file', 'error');
      return;
    }
    this.selectedCsvFile = file;
    document.getElementById('dz-filename').textContent = `Selected: ${file.name} (${Math.round(file.size / 1024)} KB)`;
  },

  async uploadCsvFile() {
    if (!this.selectedCsvFile) {
      showToast('No CSV file selected.', 'warning');
      return;
    }

    const resDiv = document.getElementById('bulk-result');
    if (resDiv) resDiv.innerHTML = '<p>Processing file upload...</p>';

    try {
      const formData = new FormData();
      formData.append('csv', this.selectedCsvFile);

      const response = await fetch('http://localhost:5000/api/admin/questions/bulk-upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API.getToken()}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      showToast(data.message, 'success');
      this.loadQuestions();

      if (resDiv) {
        let errHTML = '';
        if (data.errors && data.errors.length > 0) {
          errHTML = `<div style="color:var(--danger); margin-top: 10px; font-size:12px;"><strong>Errors:</strong><br/>`;
          data.errors.forEach(e => {
            errHTML += `Row ${e.row}: ${e.error}<br/>`;
          });
          errHTML += `</div>`;
        }
        resDiv.innerHTML = `
          <p style="color:var(--success-light)">✓ Successfully imported ${data.inserted} questions.</p>
          ${errHTML}
        `;
      }

    } catch (err) {
      showToast(err.message || 'Failed to upload CSV', 'error');
      if (resDiv) resDiv.innerHTML = `<p style="color:var(--danger)">Upload error: ${err.message}</p>`;
    }
  }
};

window.AdminQuestions = AdminQuestions;
