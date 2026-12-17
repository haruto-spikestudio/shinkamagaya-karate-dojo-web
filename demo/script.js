const pages = {
  about: 'about.html',
  event: 'event.html',
  result: 'result.html',
  admission: 'admission.html',
  access: 'access.html'
};
document.querySelectorAll('[data-page]').forEach(link => {
  link.href = pages[link.dataset.page];
  const current = location.pathname.split('/').pop();
  if (current === pages[link.dataset.page]) link.setAttribute('aria-current', 'page');
});
const notice = document.querySelector('#notice');
document.querySelectorAll('.unavailable').forEach(button => button.addEventListener('click', () => notice.showModal()));
const scheduleScroll = document.querySelector('#schedule-scroll');
const scheduleHint = document.querySelector('#schedule-scroll-hint');
if (scheduleScroll && scheduleHint) {
  const updateScheduleHint = () => {
    const canScroll = scheduleScroll.scrollWidth > scheduleScroll.clientWidth;
    scheduleHint.hidden = !canScroll;
    if (canScroll) scheduleScroll.setAttribute('aria-describedby', 'schedule-scroll-hint');
    else scheduleScroll.removeAttribute('aria-describedby');
  };
  if ('ResizeObserver' in window) new ResizeObserver(updateScheduleHint).observe(scheduleScroll);
  else window.addEventListener('resize', updateScheduleHint);
  updateScheduleHint();
}
const admissionForm = document.querySelector('#admission-form');
if (admissionForm) admissionForm.addEventListener('submit', event => {
  event.preventDefault();
  notice.querySelector('p').textContent = 'このデモでは、申し込みを送信できません。';
  notice.showModal();
});

const menu = document.querySelector('#main-menu');
const toggle = document.querySelector('.menu-toggle');
if (menu && toggle) {
  const mobile = matchMedia('(max-width: 760px)');
  const closeMenu = (restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    if (restoreFocus) toggle.focus();
  };
  document.documentElement.classList.add('menu-ready');
  toggle.addEventListener('click', () => {
    const opening = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(opening));
    menu.classList.toggle('is-open', opening);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !notice.open && mobile.matches && toggle.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      closeMenu(true);
    }
  });
  menu.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) closeMenu();
  });
  mobile.addEventListener('change', () => closeMenu());
}
