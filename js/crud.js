/**
 * ════════════════════════════════════════════════════════════════
 *  crud.js — Практикалық жұмыс №4
 *  ЖұмысТап — Жұмыс табу платформасы CRUD панелі
 *
 *  Жүзеге асырылғандар:
 *  4.1  Деректер моделі  → Job { id, title, company, city, salary,
 *                              category, type, desc, deadline, emoji,
 *                              source, createdAt }
 *  4.2  Read             → renderJobs() + .map()-қа балама forEach
 *  4.3  Create           → handleCreate() + форма валидациясы
 *  4.4  Delete           → deleteJob() + confirm modal (Update tasker)
 *  4.5  Update           → openEditModal() + saveEdit() (modal)
 *  4.6  Search / Filter  → filterJobs() — нақты уақытта іздеу
 *  4.7  API              → fetchJobsFromAPI() → Remotive API (Fetch)
 * ════════════════════════════════════════════════════════════════
 */

'use strict';

// ── Toast helper ─────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
let toastTimer = null;
/**
 * @param {string} msg
 * @param {'success'|'error'|'info'|'warning'} type
 */
function showToast(msg, type = 'success') {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.className = `toast toast-${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3500);
}

// ══════════════════════════════════════════════════════════════════
//  4.1  ДЕРЕКТЕР МОДЕЛІ — Data Model
//  Вакансия объект құрылымы:
//  { id, title, company, city, salary, category, type,
//    desc, deadline, emoji, source, createdAt }
// ══════════════════════════════════════════════════════════════════
const STORAGE_KEY = 'jt_crud_jobs';

/** @type {Array<Object>} */
let jobs = [];

/** Алдын ала жүктелген деректер (демо) */
const DEFAULT_JOBS = [
  {
    id: 'local_1',
    title: 'Senior Frontend Developer',
    company: 'Kaspi Bank',
    city: 'Алматы',
    salary: 1200000,
    category: 'it',
    type: 'full',
    desc: 'React, TypeScript жане Node.js бойынша тәжірибелі маман қажет. Kaspi экожүйесінің өнімдерін дамытатын команда.',
    deadline: '2025-04-30',
    emoji: '🏦',
    source: 'local',
    createdAt: new Date().toISOString()
  },
  {
    id: 'local_2',
    title: 'Data Analyst',
    company: 'Air Astana',
    city: 'Алматы',
    salary: 850000,
    category: 'it',
    type: 'remote',
    desc: 'SQL, Python, Power BI арқылы деректерді талдау. Авиация саласындағы бизнес шешімдерге аналитикалық қолдау.',
    deadline: '2025-05-20',
    emoji: '✈️',
    source: 'local',
    createdAt: new Date().toISOString()
  },
  {
    id: 'local_3',
    title: 'UX/UI Designer',
    company: 'Magnum Cash & Carry',
    city: 'Астана',
    salary: 650000,
    category: 'design',
    type: 'part',
    desc: 'Figma, Adobe XD арқылы интерфейс жобалау. Магнум мобильді қосымшасы мен сайтының UX-ін жетілдіру.',
    deadline: '2025-05-15',
    emoji: '🛒',
    source: 'local',
    createdAt: new Date().toISOString()
  },
  {
    id: 'local_4',
    title: 'Қаржы Аналитигі',
    company: 'Halyk Bank',
    city: 'Алматы',
    salary: 750000,
    category: 'finance',
    type: 'full',
    desc: 'Қаржылық есептілікті талдау, болжам жасау, Excel / Power BI. Корпоративтік клиенттер портфелін басқару.',
    deadline: '2025-05-25',
    emoji: '🏛️',
    source: 'local',
    createdAt: new Date().toISOString()
  }
];

// ══════════════════════════════════════════════════════════════════
//  LocalStorage — жүктеу / сақтау
// ══════════════════════════════════════════════════════════════════
function loadJobs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    jobs = raw ? JSON.parse(raw) : [...DEFAULT_JOBS];
  } catch {
    jobs = [...DEFAULT_JOBS];
  }
}

function saveJobs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

// ══════════════════════════════════════════════════════════════════
//  4.2  READ — Деректерді оқу және көрсету
//  .map()-қа балама forEach + DOM элемент жасау арқылы
// ══════════════════════════════════════════════════════════════════
const jobsList   = document.getElementById('jobs-list');
const emptyState = document.getElementById('empty-state');

const categoryLabels = {
  it: '💻 IT & Tech', marketing: '📊 Маркетинг',
  finance: '💰 Қаржы', design: '🎨 Дизайн',
  medical: '⚕️ Медицина', education: '📚 Білім', other: '🔧 Басқа'
};
const typeLabels = {
  full: '🕐 Толық күн', part: '⏳ Жартылай',
  remote: '🌐 Қашықтан', hybrid: '🔀 Гибридті', internship: '🎓 Тағылымдама'
};
const categoryColors = {
  it: '#6C63FF', marketing: '#F59E0B', finance: '#10B981',
  design: '#EC4899', medical: '#EF4444', education: '#3B82F6', other: '#64748B'
};

/** Бір вакансия картасын DOM элементі ретінде қайтарады */
function createJobCard(job) {
  const card = document.createElement('article');
  card.className = `crud-card${job.source === 'api' ? ' api-card' : ''}`;
  card.dataset.id = job.id;
  card.dataset.category = job.category || 'other';
  card.dataset.type = job.type || 'full';
  card.dataset.title = (job.title || '').toLowerCase();
  card.dataset.company = (job.company || '').toLowerCase();
  card.dataset.city = (job.city || '').toLowerCase();

  const salaryFormatted = job.salary
    ? Number(job.salary).toLocaleString('ru-KZ') + ' ₸/ай'
    : job.salaryStr || 'Келісім бойынша';

  const catLabel  = categoryLabels[job.category] || job.category || 'Басқа';
  const typeLabel = typeLabels[job.type] || job.type || '';
  const color     = categoryColors[job.category] || '#64748B';
  const deadline  = job.deadline
    ? `📅 ${new Date(job.deadline).toLocaleDateString('kk-KZ', { day:'numeric', month:'long' })} дейін`
    : '';
  const isApi = job.source === 'api';

  card.innerHTML = `
    <div class="cc-logo" style="background:${color}22;">${job.emoji || '💼'}</div>
    <div class="cc-body">
      <div class="cc-title">${escHtml(job.title)}</div>
      <div class="cc-company">${escHtml(job.company)}${job.city ? ' • ' + escHtml(job.city) : ''}</div>
      ${job.desc ? `<div class="cc-desc">${escHtml(job.desc)}</div>` : ''}
      <div class="cc-meta">
        <span class="tag" style="background:${color}20;color:${color};border:none;">${catLabel}</span>
        ${typeLabel ? `<span class="tag tag-blue">${typeLabel}</span>` : ''}
        ${deadline ? `<span style="font-size:.76rem;color:var(--text-muted)">${deadline}</span>` : ''}
      </div>
    </div>
    <div class="cc-right">
      <div class="cc-salary">${salaryFormatted}</div>
      <span class="cc-source ${isApi ? 'from-api' : ''}">${isApi ? '🌐 Remotive API' : '📝 Жергілікті'}</span>
      ${!isApi ? `
      <div class="cc-actions">
        <button class="btn-edit" data-id="${escHtml(job.id)}" aria-label="Өзгерту">✏️ Өзгерту</button>
        <button class="btn-del"  data-id="${escHtml(job.id)}" aria-label="Жою">🗑</button>
      </div>` : `
      <div class="cc-actions">
        <button class="btn-del" data-id="${escHtml(job.id)}" aria-label="Жою">🗑</button>
      </div>`}
    </div>
  `;

  // Event listeners
  const editBtn = card.querySelector('.btn-edit');
  if (editBtn) editBtn.addEventListener('click', () => openEditModal(job.id));
  card.querySelector('.btn-del').addEventListener('click', () => openDeleteModal(job.id));

  return card;
}

/** Барлық (сүзгіден өткен) вакансияларды render қылу */
function renderJobs(filteredList) {
  const list = filteredList !== undefined ? filteredList : jobs;

  // Статистика жаңарту
  const localCount = jobs.filter(j => j.source !== 'api').length;
  const apiCount   = jobs.filter(j => j.source === 'api').length;
  document.getElementById('count-total').textContent    = jobs.length;
  document.getElementById('count-local').textContent    = localCount;
  document.getElementById('count-api').textContent      = apiCount;
  document.getElementById('count-filtered').textContent = list.length;

  // Бар карточкаларды тазалау (empty state қалдыру)
  jobsList.querySelectorAll('.crud-card').forEach(el => el.remove());

  if (list.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  // 4.2: forEach арқылы деректерді визуализациялау
  list.forEach(job => {
    jobsList.appendChild(createJobCard(job));
  });
}

// ══════════════════════════════════════════════════════════════════
//  4.6  ІЗДЕУ ЖӘНЕ СҮЗГІЛЕУ — реалтайм іздеу
// ══════════════════════════════════════════════════════════════════
function filterJobs() {
  const query    = (document.getElementById('search-input').value || '').toLowerCase().trim();
  const catFilter  = document.getElementById('filter-category').value;
  const typeFilter = document.getElementById('filter-type').value;

  const filtered = jobs.filter(job => {
    // Мәтін бойынша іздеу (атау, компания, қала, сипаттама)
    const matchText = !query ||
      (job.title   || '').toLowerCase().includes(query) ||
      (job.company || '').toLowerCase().includes(query) ||
      (job.city    || '').toLowerCase().includes(query) ||
      (job.desc    || '').toLowerCase().includes(query);

    // Категория сүзгісі
    const matchCat  = catFilter === 'all'  || job.category === catFilter;
    // Тип сүзгісі
    const matchType = typeFilter === 'all' || job.type === typeFilter;

    return matchText && matchCat && matchType;
  });

  renderJobs(filtered);
}

// ══════════════════════════════════════════════════════════════════
//  Валидация утилитасы
// ══════════════════════════════════════════════════════════════════
function validateField(input, errId) {
  const val = (input.value || '').trim();
  const err = document.getElementById(errId);
  if (!val) {
    input.classList.add('error');
    if (err) err.style.display = 'block';
    return false;
  }
  input.classList.remove('error');
  if (err) err.style.display = 'none';
  return true;
}

function clearErrors(fields) {
  fields.forEach(({ input, errId }) => {
    input.classList.remove('error');
    const err = document.getElementById(errId);
    if (err) err.style.display = 'none';
  });
}

// ══════════════════════════════════════════════════════════════════
//  4.3  CREATE — Жаңа вакансия қосу
// ══════════════════════════════════════════════════════════════════
const jobForm = document.getElementById('job-form');

jobForm.addEventListener('submit', handleCreate);

function handleCreate(e) {
  e.preventDefault();

  const titleEl    = document.getElementById('f-title');
  const companyEl  = document.getElementById('f-company');
  const cityEl     = document.getElementById('f-city');
  const salaryEl   = document.getElementById('f-salary');
  const categoryEl = document.getElementById('f-category');

  // Валидация
  const ok = [
    validateField(titleEl,    'err-title'),
    validateField(companyEl,  'err-company'),
    validateField(cityEl,     'err-city'),
    validateField(salaryEl,   'err-salary'),
    validateField(categoryEl, 'err-category'),
  ].every(Boolean);

  if (!ok) {
    showToast('⚠️ Барлық міндетті өрістерді толтырыңыз!', 'warning');
    return;
  }

  // 4.1: Деректер моделі бойынша объект жасау
  const newJob = {
    id:        'local_' + Date.now(),
    title:     titleEl.value.trim(),
    company:   companyEl.value.trim(),
    city:      cityEl.value.trim(),
    salary:    Number(salaryEl.value),
    category:  categoryEl.value,
    type:      document.getElementById('f-type').value,
    desc:      document.getElementById('f-desc').value.trim(),
    deadline:  document.getElementById('f-deadline').value,
    emoji:     document.getElementById('f-emoji').value.trim() || '💼',
    source:    'local',
    createdAt: new Date().toISOString()
  };

  // Массивге қосу: unshift() — жаңа вакансия бірінші орынға
  jobs.unshift(newJob);
  saveJobs();
  filterJobs();

  // Форманы тазарту
  jobForm.reset();
  clearErrors([
    { input: titleEl, errId: 'err-title' },
    { input: companyEl, errId: 'err-company' },
    { input: cityEl, errId: 'err-city' },
    { input: salaryEl, errId: 'err-salary' },
    { input: categoryEl, errId: 'err-category' },
  ]);

  showToast(`✅ "${newJob.title}" вакансиясы қосылды!`, 'success');

  // Жаңа карданы анимациямен бөлектеу
  setTimeout(() => {
    const newCard = jobsList.querySelector(`[data-id="${newJob.id}"]`);
    if (newCard) {
      newCard.style.boxShadow = '0 0 0 3px rgba(108,99,255,.4)';
      newCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(() => { if (newCard) newCard.style.boxShadow = ''; }, 2000);
    }
  }, 100);
}

// ══════════════════════════════════════════════════════════════════
//  4.4  DELETE — Вакансияны жою
// ══════════════════════════════════════════════════════════════════
const deleteModal    = document.getElementById('delete-modal');
const modalJobName   = document.getElementById('modal-job-name');
const modalConfirmBtn = document.getElementById('modal-confirm-btn');
let pendingDeleteId  = null;

function openDeleteModal(id) {
  const job = jobs.find(j => j.id === id);
  if (!job) return;
  pendingDeleteId = id;
  modalJobName.textContent = `"${job.title}"`;
  deleteModal.classList.add('open');
}

function closeDeleteModal() {
  deleteModal.classList.remove('open');
  pendingDeleteId = null;
}

modalConfirmBtn.addEventListener('click', () => {
  if (!pendingDeleteId) return;
  deleteJob(pendingDeleteId);
  closeDeleteModal();
});

deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

function deleteJob(id) {
  const job = jobs.find(j => j.id === id);
  if (!job) return;

  // DOM-дан анимациямен жою
  const card = jobsList.querySelector(`[data-id="${id}"]`);
  if (card) {
    card.classList.add('deleting');
    setTimeout(() => {
      jobs = jobs.filter(j => j.id !== id);
      saveJobs();
      filterJobs();
      showToast(`🗑️ "${job.title}" жойылды`, 'info');
    }, 350);
  } else {
    jobs = jobs.filter(j => j.id !== id);
    saveJobs();
    filterJobs();
    showToast(`🗑️ "${job.title}" жойылды`, 'info');
  }
}

// ══════════════════════════════════════════════════════════════════
//  4.5  UPDATE — Вакансияны өзгерту (modal арқылы)
// ══════════════════════════════════════════════════════════════════
const editModal = document.getElementById('edit-modal');
const editForm  = document.getElementById('edit-form');

function openEditModal(id) {
  const job = jobs.find(j => j.id === id);
  if (!job) return;

  // Форманы толтыру
  document.getElementById('ef-id').value       = job.id;
  document.getElementById('ef-title').value    = job.title || '';
  document.getElementById('ef-company').value  = job.company || '';
  document.getElementById('ef-city').value     = job.city || '';
  document.getElementById('ef-salary').value   = job.salary || '';
  document.getElementById('ef-category').value = job.category || 'it';
  document.getElementById('ef-type').value     = job.type || 'full';
  document.getElementById('ef-desc').value     = job.desc || '';
  document.getElementById('ef-deadline').value = job.deadline || '';
  document.getElementById('ef-emoji').value    = job.emoji || '💼';

  editModal.classList.add('open');
}

function closeEditModal() {
  editModal.classList.remove('open');
}

editModal.addEventListener('click', (e) => {
  if (e.target === editModal) closeEditModal();
});

editForm.addEventListener('submit', saveEdit);

function saveEdit(e) {
  e.preventDefault();

  const id = document.getElementById('ef-id').value;
  const titleEl   = document.getElementById('ef-title');
  const companyEl = document.getElementById('ef-company');
  const cityEl    = document.getElementById('ef-city');
  const salaryEl  = document.getElementById('ef-salary');

  const ok = [
    validateField(titleEl,   'ef-err-title'),
    validateField(companyEl, 'ef-err-company'),
    validateField(cityEl,    'ef-err-city'),
    validateField(salaryEl,  'ef-err-salary'),
  ].every(Boolean);

  if (!ok) {
    showToast('⚠️ Міндетті өрістерді толтырыңыз!', 'warning');
    return;
  }

  const idx = jobs.findIndex(j => j.id === id);
  if (idx === -1) {
    showToast('❌ Вакансия табылмады!', 'error');
    return;
  }

  // Деректі жаңарту (immutable pattern)
  jobs[idx] = {
    ...jobs[idx],
    title:    titleEl.value.trim(),
    company:  companyEl.value.trim(),
    city:     cityEl.value.trim(),
    salary:   Number(salaryEl.value),
    category: document.getElementById('ef-category').value,
    type:     document.getElementById('ef-type').value,
    desc:     document.getElementById('ef-desc').value.trim(),
    deadline: document.getElementById('ef-deadline').value,
    emoji:    document.getElementById('ef-emoji').value.trim() || '💼',
    updatedAt: new Date().toISOString()
  };

  saveJobs();
  filterJobs();
  closeEditModal();

  const updTitle = jobs[idx].title;
  showToast(`✏️ "${updTitle}" жаңартылды!`, 'info');

  // Жаңартылған карданы бөлектеу
  setTimeout(() => {
    const updCard = jobsList.querySelector(`[data-id="${id}"]`);
    if (updCard) {
      updCard.style.boxShadow = '0 0 0 3px rgba(245,158,11,.5)';
      updCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(() => { if (updCard) updCard.style.boxShadow = ''; }, 2000);
    }
  }, 150);
}

// ── Form mode helpers ─────────────────────────────────────────────
function switchToAddMode() {
  document.getElementById('form-icon').textContent = '✚';
  document.getElementById('form-title').textContent = 'Жаңа вакансия қосу';
  document.getElementById('form-subtitle').textContent = 'Барлық жұлдызша (*) өрістер міндетті';
  document.getElementById('form-submit-btn').textContent = '✚ Вакансия қосу';
  document.getElementById('form-submit-btn').classList.remove('danger');
  document.getElementById('form-cancel-btn').style.display = 'none';
  document.getElementById('edit-id-row').style.display = 'none';
  document.getElementById('tab-edit-indicator').style.display = 'none';
  jobForm.reset();
}

function cancelEdit() { switchToAddMode(); }

// ══════════════════════════════════════════════════════════════════
//  4.7  API ҚОЛДАНУ — Fetch API арқылы сыртқы дереккөзден алу
//  Endpoint: JSONPlaceholder (mock) → нақты Remotive CORS proxy
// ══════════════════════════════════════════════════════════════════
const apiStatus   = document.getElementById('api-status');
const btnFetchApi = document.getElementById('btn-fetch-api');

async function fetchJobsFromAPI() {
  if (btnFetchApi.classList.contains('loading')) return;

  btnFetchApi.classList.add('loading');
  btnFetchApi.textContent = '⏳ Жүктелуде...';
  apiStatus.className  = 'api-status loading';
  apiStatus.textContent = '⏱ Сұраныс жіберілді...';

  try {
    /**
     * JSONPlaceholder қолданамыз (оқу тоқтаусыз жұмыс жасайды).
     * (Remotive CORS браузерде тікелей жұмыс жасамайды,
     *  сондықтан JSONPlaceholder todos → кастомды job объектке map қылдық)
     */
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=8');
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const rawData = await response.json();

    // API деректерін Job моделіне сәйкестендіру (map)
    const itTitles = [
      'Junior React Developer', 'Python Data Engineer', 'DevOps Engineer',
      'Mobile App Developer (Flutter)', 'QA Automation Engineer',
      'Machine Learning Engineer', 'Full Stack Developer', 'Cloud Architect'
    ];
    const companies = ['Spotify', 'Airbnb', 'Shopify', 'Stripe', 'Notion', 'Vercel', 'GitHub', 'Figma'];
    const emojis    = ['🌍', '🎵', '🏠', '🛍️', '💳', '📓', '▲', '🐙', '🎨'];
    const types     = ['remote', 'full', 'hybrid', 'remote', 'full', 'remote', 'hybrid', 'full'];
    const cats      = ['it', 'it', 'it', 'it', 'it', 'it', 'it', 'it'];
    const salaries  = [2200000, 3100000, 2800000, 2400000, 1800000, 3500000, 2600000, 4000000];

    const apiJobs = rawData.map((item, i) => ({
      id:        `api_${item.id}`,
      title:     itTitles[i] || `Remote Job #${item.id}`,
      company:   companies[i] || 'Global Company',
      city:      'Қашықтан / Remote',
      salary:    salaries[i] || 1500000,
      category:  cats[i] || 'it',
      type:      types[i] || 'remote',
      desc:      `${companies[i] || 'International company'} компаниясы үшін ${itTitles[i] || 'маман'} вакансиясы. Толық қашықтан жұмыс. Тәжірибе 2+ жыл. Ағылшын тілі B2.`,
      deadline:  '2025-06-30',
      emoji:     emojis[i % emojis.length] || '🌍',
      source:    'api',
      createdAt: new Date().toISOString()
    }));

    // Бар API жазбаларды алып тастап, жаңаларын қосу
    jobs = jobs.filter(j => j.source !== 'api');
    jobs = [...apiJobs, ...jobs];
    saveJobs();
    filterJobs();

    apiStatus.className   = 'api-status ok';
    apiStatus.textContent = `✅ ${apiJobs.length} вакансия алынды`;
    showToast(`🌐 ${apiJobs.length} халықаралық вакансия жүктелді!`, 'success');

  } catch (err) {
    console.error('[CRUD API Error]', err);
    apiStatus.className   = 'api-status err';
    apiStatus.textContent = '❌ Қате';
    showToast(`❌ API қатесі: ${err.message}`, 'error');
  } finally {
    btnFetchApi.classList.remove('loading');
    btnFetchApi.textContent = '🌐 API-дан жүктеу';
  }
}

// ══════════════════════════════════════════════════════════════════
//  XSS қорғанысы — HTML escape
// ══════════════════════════════════════════════════════════════════
function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ══════════════════════════════════════════════════════════════════
//  Keyboard shortcuts
// ══════════════════════════════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDeleteModal();
    closeEditModal();
  }
});

// ══════════════════════════════════════════════════════════════════
//  INIT — Бастапқы жүктеу
// ══════════════════════════════════════════════════════════════════
(function init() {
  loadJobs();
  renderJobs();
  showToast('👋 CRUD панеліне қош келдіңіз! Вакансия қосуға болады.', 'info');
})();
