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
const admissionForm = document.querySelector('#admission-form');
if (admissionForm) admissionForm.addEventListener('submit', event => {
  event.preventDefault();
  notice.querySelector('p').textContent = 'このデモでは、申し込みを送信できません。';
  notice.showModal();
});
