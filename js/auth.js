// ============================================================
//  ПРАКТИКАЛЫҚ №2 — auth.js
//  Тапсырмалар 7, 8, 9
// ============================================================

// ── Утилиты ──────────────────────────────────────────────────
function getUsers() {
  return JSON.parse(localStorage.getItem('jwt_users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('jwt_users', JSON.stringify(users));
}
function setCurrentUser(user) {
  localStorage.setItem('jwt_current', JSON.stringify(user));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('jwt_current') || 'null');
}
function clearCurrentUser() {
  localStorage.removeItem('jwt_current');
}

// Пароль күші
function getPasswordStrength(pass) {
  if (!pass)       return { level: 0, label: 'Күші: жоқ',    color: '#E2E8F0', width: '0%'   };
  if (pass.length < 4) return { level: 1, label: 'Өте әлсіз', color: '#EF4444', width: '20%'  };
  if (pass.length < 6) return { level: 2, label: 'Әлсіз',     color: '#F59E0B', width: '40%'  };
  if (pass.length < 9) return { level: 3, label: 'Орташа',    color: '#3B82F6', width: '65%'  };
  return             { level: 4, label: 'Күшті 💪',           color: '#10B981', width: '100%' };
}


// ============================================================
// ТАПСЫРМА 7: Тіркелу (register.html)
// ============================================================
(function task7() {
  const form       = document.getElementById('register-form');
  if (!form) return;

  const nameInput  = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const passInput  = document.getElementById('reg-pass');
  const passEye    = document.getElementById('reg-pass-eye');
  const nameErr    = document.getElementById('reg-name-err');
  const emailErr   = document.getElementById('reg-email-err');
  const passErr    = document.getElementById('reg-pass-err');
  const alertEl    = document.getElementById('reg-alert');
  const strengthFill  = document.getElementById('strength-fill');
  const strengthLabel = document.getElementById('strength-label');
  const submitBtn  = document.getElementById('reg-submit-btn');

  // Егер кірген болса — login бетіне бас
  if (getCurrentUser()) {
    window.location.href = 'login.html';
    return;
  }

  // 👁 Пароль көрсету/жасыру
  passEye.addEventListener('click', () => {
    const isHidden = passInput.type === 'password';
    passInput.type = isHidden ? 'text' : 'password';
    passEye.textContent = isHidden ? '🙈' : '👁';
  });

  // Пароль күшін анық-нақты бақылау
  passInput.addEventListener('input', () => {
    const s = getPasswordStrength(passInput.value);
    strengthFill.style.width      = s.width;
    strengthFill.style.background = s.color;
    strengthLabel.textContent     = s.label;
  });

  // Валидация
  function showErr(input, errEl, msg) {
    input.classList.add('field-error');
    input.classList.remove('field-ok');
    errEl.textContent = msg;
    errEl.classList.add('show');
  }
  function showOk(input, errEl) {
    input.classList.remove('field-error');
    input.classList.add('field-ok');
    errEl.classList.remove('show');
  }

  function validateAll() {
    let valid = true;
    const name  = nameInput.value.trim();
    const email = emailInput.value.trim();
    const pass  = passInput.value;
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Аты
    if (!name) { showErr(nameInput, nameErr, 'Атыңызды толтырыңыз!');    valid = false; }
    else        showOk(nameInput, nameErr);

    // Email
    if (!email)              { showErr(emailInput, emailErr, 'Email енгізіңіз!');          valid = false; }
    else if (!emailRx.test(email)) { showErr(emailInput, emailErr, 'Дұрыс email енгізіңіз!'); valid = false; }
    else showOk(emailInput, emailErr);

    // Пароль
    if (!pass)          { showErr(passInput, passErr, 'Құпиясөзді енгізіңіз!');         valid = false; }
    else if (pass.length < 6) { showErr(passInput, passErr, 'Кемінде 6 символ болуы тиіс!'); valid = false; }
    else showOk(passInput, passErr);

    return valid;
  }

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertEl.className = 'auth-alert';
    alertEl.style.display = 'none';

    if (!validateAll()) return;

    const email = emailInput.value.trim().toLowerCase();
    const users = getUsers();

    // Email бар ма?
    if (users.find(u => u.email === email)) {
      alertEl.textContent = '⚠️ Бұл email тіркелген! Басқа email енгізіңіз.';
      alertEl.className = 'auth-alert error';
      alertEl.style.display = 'block';
      return;
    }

    // Жаңа пайдаланушыны сақтаймыз
    const newUser = {
      name:  nameInput.value.trim(),
      email: email,
      password: passInput.value,
      registeredAt: new Date().toISOString()
    };
    users.push(newUser);
    saveUsers(users);

    // Сәтті хабарлама
    submitBtn.disabled = true;
    alertEl.textContent = '🎉 Тіркелу сәтті өтті! Кіру бетіне бағытталып жатырсыз...';
    alertEl.className = 'auth-alert success';
    alertEl.style.display = 'block';

    // 2 секундтан кейін login бетіне өту
    setTimeout(() => { window.location.href = 'login.html'; }, 2000);
  });

  // Real-time blur validation
  nameInput.addEventListener('blur',  () => {
    const n = nameInput.value.trim();
    if (!n) showErr(nameInput, nameErr, 'Атыңызды толтырыңыз!');
    else    showOk(nameInput, nameErr);
  });
  emailInput.addEventListener('blur', () => {
    const e = emailInput.value.trim();
    const rx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!e) showErr(emailInput, emailErr, 'Email енгізіңіз!');
    else if (!rx.test(e)) showErr(emailInput, emailErr, 'Дұрыс email енгізіңіз!');
    else showOk(emailInput, emailErr);
  });
  passInput.addEventListener('blur', () => {
    const p = passInput.value;
    if (!p) showErr(passInput, passErr, 'Құпиясөзді енгізіңіз!');
    else if (p.length < 6) showErr(passInput, passErr, 'Кемінде 6 символ болуы тиіс!');
    else showOk(passInput, passErr);
  });
})();


// ============================================================
// ТАПСЫРМАЛАР 8 & 9: Кіру (login.html) + Auth state
// ============================================================
(function task8and9() {
  const form        = document.getElementById('login-form');
  if (!form) return;

  const emailInput  = document.getElementById('login-email');
  const passInput   = document.getElementById('login-pass');
  const passEye     = document.getElementById('login-pass-eye');
  const emailErr    = document.getElementById('login-email-err');
  const passErr     = document.getElementById('login-pass-err');
  const alertEl     = document.getElementById('login-alert');
  const formSection = document.getElementById('login-form-section');
  const welcomeEl   = document.getElementById('login-welcome');
  const welcomeName = document.getElementById('welcome-name');
  const welcomeEmail = document.getElementById('welcome-email');
  const logoutBtn   = document.getElementById('logout-btn');

  // ── ТАПСЫРМА 9: Auth state — if already logged in, show welcome ──
  const current = getCurrentUser();
  if (current) {
    showWelcome(current);
  }

  function showWelcome(user) {
    formSection.style.display = 'none';
    welcomeEl.style.display   = 'block';
    welcomeName.textContent   = `Сәлем, ${user.name}! 👋`;
    welcomeEmail.textContent  = `Аккаунт: ${user.email}`;
  }

  // 👁 Пароль көрсету/жасыру
  passEye.addEventListener('click', () => {
    const hidden = passInput.type === 'password';
    passInput.type      = hidden ? 'text' : 'password';
    passEye.textContent = hidden ? '🙈' : '👁';
  });

  // Logout — ТАПСЫРМА 9
  logoutBtn.addEventListener('click', () => {
    clearCurrentUser();
    welcomeEl.style.display   = 'none';
    formSection.style.display = 'block';
    alertEl.className = 'auth-alert success';
    alertEl.textContent = '👋 Жүйеден шықтыңыз. Қайта кіруге болады!';
    alertEl.style.display = 'flex';
  });

  // ── ТАПСЫРМА 8: Login validation ──
  function showErr(input, errEl, msg) {
    input.classList.add('field-error');
    errEl.textContent = msg;
    errEl.classList.add('show');
  }
  function clearErr(input, errEl) {
    input.classList.remove('field-error');
    errEl.classList.remove('show');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertEl.className = 'auth-alert';
    alertEl.style.display = 'none';

    const email = emailInput.value.trim().toLowerCase();
    const pass  = passInput.value;
    let valid = true;

    // Валидация
    if (!email) { showErr(emailInput, emailErr, 'Email енгізіңіз!'); valid = false; }
    else clearErr(emailInput, emailErr);

    if (!pass)  { showErr(passInput, passErr, 'Құпиясөзді енгізіңіз!'); valid = false; }
    else clearErr(passInput, passErr);

    if (!valid) return;

    // localStorage-тен тексеру
    const users   = getUsers();
    const matched = users.find(u => u.email === email && u.password === pass);

    if (matched) {
      // ✅ СӘТТІ — тапсырма 8
      setCurrentUser(matched);
      alertEl.textContent = '🎉 Сәтті кірдіңіз! Қош келдіңіз!';
      alertEl.className = 'auth-alert success';
      alertEl.style.display = 'flex';

      // 1.2с-тан кейін welcome панелін көрсет (тапсырма 9)
      setTimeout(() => {
        showWelcome(matched);
        alertEl.style.display = 'none';
      }, 1200);

    } else {
      // ❌ ҚАТЕ — тапсырма 8
      alertEl.textContent = '❌ Email немесе пароль қате. Тексеріп, қайталаңыз.';
      alertEl.className = 'auth-alert error';
      alertEl.style.display = 'flex';
      emailInput.classList.add('field-error');
      passInput.classList.add('field-error');
      passInput.value = '';
    }
  });

  // Clear errors on input
  emailInput.addEventListener('input', () => clearErr(emailInput, emailErr));
  passInput.addEventListener('input',  () => clearErr(passInput,  passErr));
})();
