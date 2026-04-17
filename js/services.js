
const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg, type = 'success') {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.className = `toast toast-${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}



// ТАПСЫРМА 6: Фильтр батырмалары — classList.add/remove
(function task6_filter() {
  const filterBar  = document.getElementById('filter-bar');
  const jobCards   = document.querySelectorAll('#jobs-grid .vac-card');
  if (!filterBar) return;

  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    // Тапсырма 6: Барлық батырмалардан 'filter-active' алып тастаймыз
    filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('filter-active'));
    // Тапсырма 6: Тек басылған батырмаға 'filter-active' қосамыз
    btn.classList.add('filter-active');

    const filter = btn.dataset.filter;

    jobCards.forEach(card => {
      const category = card.dataset.category || '';
      const isRemote  = card.dataset.remote === 'true';
      const isNew      = card.dataset.new    === 'true';

      let show = false;
      if (filter === 'all')           show = true;
      else if (filter === 'remote')   show = isRemote;
      else if (filter === 'new')      show = isNew;
      else                            show = category === filter;

      card.style.display = show ? '' : 'none';
      if (show) {
        card.style.animation = 'none';
        requestAnimationFrame(() => { card.style.animation = ''; });
      }
    });
  });
})();

// ТАПСЫРМА 1: Өтінім беру батырмасы — мәтін + класс өзгереді
(function task1_applyBtn() {
  const grid = document.getElementById('jobs-grid');
  if (!grid) return;

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.apply-btn');
    if (!btn) return;

    const isApplied = btn.classList.contains('applied');

    if (!isApplied) {
      // Тапсырма 1: Мәтін өзгереді + класс қосылады
      btn.classList.add('applied');
      const original = btn.textContent;
      btn.textContent = '✓ Өтінім берілді';

      showToast(`✅ ${btn.dataset.job} — өтініміңіз жіберілді!`, 'success');
      setTimeout(() => {
        btn.classList.remove('applied');
        btn.textContent = 'Өтінім беру';
      }, 5000);
    } else {
      showToast('⏳ Өтінімді өңдеу үстінде...', 'info');
    }
  });
})();


// ТАПСЫРМА 3: Сақталған вакансиялар — DOM қосу / жою

(function task3_savedJobs() {
  const grid       = document.getElementById('jobs-grid');
  const savedList  = document.getElementById('saved-list');
  const savedCount = document.getElementById('saved-count');
  const savedEmpty = document.getElementById('saved-empty');
  if (!grid || !savedList) return;

  let savedJobs = JSON.parse(localStorage.getItem('jt_saved') || '[]');

  function updateCount() {
    savedCount.textContent = savedJobs.length;
    savedEmpty.style.display = savedJobs.length === 0 ? 'block' : 'none';
  }

  function renderSaved() {
    // Тізімдегі сақталған элементтерді жойып қайта саламыз
    savedList.querySelectorAll('.saved-item').forEach(el => el.remove());
    savedJobs.forEach(job => addSavedItemToDOM(job));
    updateCount();
  }

  function addSavedItemToDOM(job) {
    const item = document.createElement('div');
    item.className = 'saved-item';
    item.dataset.jobId = job.id;
    item.innerHTML = `
      <div>
        <div class="saved-item-info">📌 ${job.title}</div>
        <div class="saved-item-sub">${job.company}</div>
      </div>
      <button class="saved-remove" data-remove="${job.id}" aria-label="Жою">✕</button>
    `;
    savedList.appendChild(item);
  }

  // Бет жүктелгенде сақталғандарды қалпына келтіру
  renderSaved();

  // Save батырмаларын тіркеу (grid delegation)
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.save-btn');
    if (!btn) return;

    const title   = btn.dataset.job;
    const company = btn.dataset.company;
    const id      = title + '_' + company;

    const alreadySaved = savedJobs.find(j => j.id === id);

    if (!alreadySaved) {
      // Тапсырма 3: Жаңа элемент қосу
      const newJob = { id, title, company };
      savedJobs.push(newJob);
      localStorage.setItem('jt_saved', JSON.stringify(savedJobs));

      addSavedItemToDOM(newJob);
      updateCount();
      btn.textContent = '❤️';
      btn.classList.add('saved');
      showToast(`❤️ ${title} — сақтандылар тізіміне қосылды`, 'info');
    } else {
      // Тапсырма 3: Элементті жою
      savedJobs = savedJobs.filter(j => j.id !== id);
      localStorage.setItem('jt_saved', JSON.stringify(savedJobs));

      const domItem = savedList.querySelector(`[data-job-id="${id}"]`);
      if (domItem) {
        domItem.style.transition = 'all .3s ease';
        domItem.style.opacity = '0';
        domItem.style.transform = 'translateX(20px)';
        setTimeout(() => domItem.remove(), 300);
      }
      updateCount();
      btn.textContent = '🤍';
      btn.classList.remove('saved');
      showToast(`🗑️ ${title} — тізімнен жойылды`, 'info');
    }
  });

  // Saved list сілтемесінен жою (оқиға делегациясы)
  savedList.addEventListener('click', (e) => {
    const btn = e.target.closest('.saved-remove');
    if (!btn) return;

    const removeId = btn.dataset.remove;
    savedJobs = savedJobs.filter(j => j.id !== removeId);
    localStorage.setItem('jt_saved', JSON.stringify(savedJobs));

    // DOM-дан жою
    const domItem = savedList.querySelector(`[data-job-id="${removeId}"]`);
    if (domItem) {
      domItem.style.transition = 'all .3s ease';
      domItem.style.opacity = '0';
      domItem.style.transform = 'translateX(20px)';
      setTimeout(() => domItem.remove(), 300);
    }

    // Grid-тегі ❤️-ні де қалпына келтіру
    const saveBtn = document.querySelector(`.save-btn[data-job="${removeId.split('_')[0]}"]`);
    if (saveBtn) { saveBtn.textContent = '🤍'; saveBtn.classList.remove('saved'); }

    updateCount();
  });

  // Сақталған вакансияларды бет жүктелгенде белгілеу
  document.querySelectorAll('.save-btn').forEach(btn => {
    const id = btn.dataset.job + '_' + btn.dataset.company;
    if (savedJobs.find(j => j.id === id)) {
      btn.textContent = '❤️';
      btn.classList.add('saved');
    }
  });
})();
