
// ТАПСЫРМА 5: setInterval — онлайн пайдаланушылар + ticker хабарлар
(function task5_liveTicker() {
  const onlineEl = document.getElementById('online-count');
  const tickerEl = document.getElementById('ticker-msg');
  const clockEl  = document.getElementById('live-clock');

  if (!onlineEl) return;

  // Нақты уақытты көрсету
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    if (clockEl) clockEl.textContent = `${hh}:${mm}:${ss}`;
  }
  updateClock();
  setInterval(updateClock, 1000); 
  let onlineBase  = 1847;
  function updateOnline() {
    const delta = Math.floor(Math.random() * 7) - 3; // -3..+3
    onlineBase = Math.max(1800, Math.min(1950, onlineBase + delta));
    onlineEl.textContent = onlineBase.toLocaleString() + ' адам';
  }
  updateOnline();
  setInterval(updateOnline, 4000); 
  const messages = [
    '🎉 Айбек Нұрлан Frontend Developer қызметіне орналасты!',
    '📢 Kaspi Bank жаңа 5 вакансия жариялады',
    '💼 Дана Сейтова CV жоқтады — 3 сұхбатқа шақырылды',
    '🚀 Kolesa Group Product Manager іздеуде — 1,200,000 ₸',
    '✅ Арман Бекенов Air Astana-ға өтінім берді',
    '🔥 IT саласында бүгін 47 жаңа вакансия пайда болды',
    '📈 Орташа жалақы деңгейі бұл айда 8% өсті',
    '🌐 Remote вакансиялар саны 23%-ға артты',
  ];
  let msgIndex = 0;

  function rotateTicker() {
    if (!tickerEl) return;
    tickerEl.style.opacity = '0';
    setTimeout(() => {
      tickerEl.textContent = messages[msgIndex % messages.length];
      tickerEl.style.opacity = '1';
      tickerEl.style.transition = 'opacity .5s ease';
      msgIndex++;
    }, 400);
  }
  rotateTicker();
  setInterval(rotateTicker, 5000); // Тапсырма 5: setTimeout/setInterval
})();

// ТАПСЫРМА 2: Жұмыс хабарламасына жазылу формасы — валидация
(function task2_alertForm() {
  const form       = document.getElementById('alert-signup-form');
  if (!form) return;

  const nameInput  = document.getElementById('alert-name');
  const emailInput = document.getElementById('alert-email');
  const nameErr    = document.getElementById('alert-name-err');
  const emailErr   = document.getElementById('alert-email-err');
  const successEl  = document.getElementById('alert-success');
  const submitBtn  = document.getElementById('alert-submit-btn');

  // Тапсырма 2: Нақты-уақытта blur валидациясы
  nameInput.addEventListener('blur', () => {
    if (!nameInput.value.trim()) {
      nameErr.style.display = 'block';
      nameInput.style.borderColor = '#EF4444';
    } else {
      nameErr.style.display = 'none';
      nameInput.style.borderColor = '#10B981';
    }
  });

  emailInput.addEventListener('blur', () => {
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(emailInput.value.trim())) {
      emailErr.style.display = 'block';
      emailInput.style.borderColor = '#EF4444';
    } else {
      emailErr.style.display = 'none';
      emailInput.style.borderColor = '#10B981';
    }
  });

  // Тапсырма 2: Форма жіберілгенде деректерді өңдеу
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name  = nameInput.value.trim();
    const email = emailInput.value.trim();
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let valid = true;

    // Деректерді тексеру
    if (!name) {
      nameErr.style.display = 'block';
      nameInput.style.borderColor = '#EF4444';
      valid = false;
    }
    if (!emailRx.test(email)) {
      emailErr.style.display = 'block';
      emailInput.style.borderColor = '#EF4444';
      valid = false;
    }
    if (!valid) return;

    // Деректерді экранға шығару
    submitBtn.textContent = '⏳ Жіберілуде...';
    submitBtn.disabled = true;

    // setTimeout (Тапсырма 5-пен байланысты) — жіберу симуляциясы
    setTimeout(() => {
      // Деректерді localStorage-те сақтауға болады
      const subs = JSON.parse(localStorage.getItem('jt_subscribers') || '[]');
      subs.push({ name, email, date: new Date().toISOString() });
      localStorage.setItem('jt_subscribers', JSON.stringify(subs));

      successEl.innerHTML = `
        ✅ Сәтті жазылдыңыз, <strong>${name}</strong>!<br>
        📧 <strong>${email}</strong> мекенжайына хабарламалар жіберілетін болады.
      `;
      successEl.style.display = 'block';
      nameInput.value  = '';
      emailInput.value = '';
      nameInput.style.borderColor  = '';
      emailInput.style.borderColor = '';
      submitBtn.textContent = '🔔 Жазылу — тегін';
      submitBtn.disabled = false;

      // 6 секундтан кейін сәтті хабарды жасыру
      setTimeout(() => { successEl.style.display = 'none'; }, 6000);
    }, 1200);
  });
})();
