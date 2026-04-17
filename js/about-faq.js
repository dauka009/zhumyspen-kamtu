// ============================================================
//  about-faq.js — Тапсырма 4 (about.html бетіне)
//  Тапсырма 4: Көріну / Жасыру — FAQ аккордеон
//  classList.toggle('open'), classList.toggle('visible')
// ============================================================

(function task4_faqAccordion() {
  const faqList = document.getElementById('faq-list');
  if (!faqList) return;

  faqList.addEventListener('click', (e) => {
    const question = e.target.closest('.faq-question');
    if (!question) return;

    const item   = question.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');

    // Тапсырма 4: Барлық ашық элементтерді жабу
    faqList.querySelectorAll('.faq-item.open').forEach(openItem => {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-answer').classList.remove('visible');
    });

    // Тапсырма 4: Басылған элементті ашу немесе жабу (toggle)
    if (!isOpen) {
      item.classList.add('open');         // classList.add — тапсырма 4 & 6
      answer.classList.add('visible');    // classList.add 'visible'
    }
    // Жабылса — classList.remove жоғарыдағы forEach-те орындалды
  });
})();
