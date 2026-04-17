// ============================================================
//  ЖҰМЫС ТАБУ ПЛАТФОРМАСЫ — main.js
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. DARK / LIGHT THEME TOGGLE
  // ============================================================
  const themeToggle = document.getElementById('theme-toggle');
  const body = document.body;

  // Always start in light mode (clear any saved dark state)
  localStorage.removeItem('theme');
  if (themeToggle) themeToggle.textContent = '🌙';

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      body.classList.toggle('dark-theme');
      const isDark = body.classList.contains('dark-theme');
      themeToggle.textContent = isDark ? '☀️' : '🌙';
    });
  }

  // ============================================================
  // 2. MOBILE HAMBURGER MENU
  // ============================================================
  const hamburger = document.getElementById('hamburger');
  const nav       = document.getElementById('main-nav');

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      nav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', nav.classList.contains('open'));
    });

    // Close nav when a link is clicked (mobile)
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  // ============================================================
  // 3. CONTACT FORM — JS-level validation + submit feedback
  // ============================================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {

    // Real-time validation hint
    contactForm.querySelectorAll('input[required], textarea[required], select[required]').forEach(field => {
      field.addEventListener('blur', () => {
        if (!field.checkValidity()) {
          field.style.borderColor = 'var(--danger)';
        } else {
          field.style.borderColor = 'var(--success)';
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Check native HTML5 validity
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = '✅ Хабар жіберілді!';
      btn.style.background = 'linear-gradient(135deg, #10B981, #059669)';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.disabled = false;
        contactForm.reset();
        // Reset custom validation colors
        contactForm.querySelectorAll('input, textarea, select').forEach(f => {
          f.style.borderColor = '';
        });
      }, 3000);
    });
  }

  // ============================================================
  // 4. SCROLL-TRIGGERED ANIMATIONS
  // ============================================================
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('anim-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.card, .job-card, .blog-card, .team-card, .stat-box').forEach((el, i) => {
    el.classList.add('anim-hidden');
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    observer.observe(el);
  });

  // ============================================================
  // 5. HERO SEARCH REDIRECT
  // ============================================================
  const heroSearch = document.getElementById('hero-search');
  if (heroSearch) {
    heroSearch.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('search-input')?.value.trim();
      if (q) {
        window.location.href = `services.html?q=${encodeURIComponent(q)}`;
      }
    });
  }

  // ============================================================
  // 6. COUNTER ANIMATION FOR STATS
  // ============================================================
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target.toLocaleString() + (el.dataset.suffix || '');
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current).toLocaleString() + (el.dataset.suffix || '');
      }
    }, 16);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = '1';
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

  // ============================================================
  // 7. AUTH STATE — Тапсырма 9: Барлық беттерде nav auth күйі
  // ============================================================
  const navAuthLink = document.getElementById('nav-auth-link');
  if (navAuthLink) {
    const currentUser = JSON.parse(localStorage.getItem('jwt_current') || 'null');
    if (currentUser) {
      // Кірген пайдаланушы — атын көрсету
      navAuthLink.textContent = `👤 ${currentUser.name.split(' ')[0]}`;
      navAuthLink.href = 'login.html';
      navAuthLink.title = currentUser.email;
      navAuthLink.style.color = '#A5B4FC';

      // "Шығу" батырмасын динамикалық қосу
      const logoutBtn = document.createElement('button');
      logoutBtn.id = 'nav-logout-btn';
      logoutBtn.textContent = 'Шығу';
      logoutBtn.style.cssText = [
        'padding:7px 16px',
        'border-radius:50px',
        'border:1.5px solid #EF4444',
        'color:#EF4444',
        'background:transparent',
        'cursor:pointer',
        'font-weight:600',
        'font-size:.85rem',
        'transition:all .3s ease',
        'font-family:inherit'
      ].join(';');

      logoutBtn.addEventListener('mouseenter', () => {
        logoutBtn.style.background = '#EF4444';
        logoutBtn.style.color = '#fff';
      });
      logoutBtn.addEventListener('mouseleave', () => {
        logoutBtn.style.background = 'transparent';
        logoutBtn.style.color = '#EF4444';
      });
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('jwt_current');
        window.location.href = 'index.html';
      });

      // Nav-ға "Тіркелу" батырмасын Шығумен алмастыру
      const navCta = document.querySelector('.nav-cta');
      if (navCta) navCta.style.display = 'none';
      navAuthLink.parentNode.insertBefore(logoutBtn, navAuthLink.nextSibling);
    }
  }

});
