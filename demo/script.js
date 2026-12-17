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
const weekScroll = document.querySelector('.week-scroll');
const weekHint = document.querySelector('#week-scroll-hint');
if (weekScroll && weekHint) {
  const updateWeekHint = () => {
    const canScroll = weekScroll.scrollWidth > weekScroll.clientWidth;
    weekHint.hidden = !canScroll;
    if (canScroll) weekScroll.setAttribute('aria-describedby', 'week-scroll-hint');
    else weekScroll.removeAttribute('aria-describedby');
  };
  if ('ResizeObserver' in window) new ResizeObserver(updateWeekHint).observe(weekScroll);
  else window.addEventListener('resize', updateWeekHint);
  updateWeekHint();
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

// The original 31 daily records remain available if JavaScript is disabled.
const calendarRoot = document.querySelector('#calendar-root');
const monthDetails = document.querySelector('#monthly-details');
if (calendarRoot && monthDetails) {
  const days = [...monthDetails.querySelectorAll(':scope > article')];
  if (days.length === 31) {
    const names = ['日', '月', '火', '水', '木', '金', '土'];
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', '令和8年12月の日付を選択');
    names.forEach(name => { const label = document.createElement('span'); label.className = 'calendar-weekday'; label.textContent = name; label.setAttribute('aria-hidden', 'true'); grid.append(label); });
    const initialDay = names.indexOf(days[0].querySelector('.date-week').textContent.replace(/[（）]/g, ''));
    for (let n = 0; n < initialDay; n++) { const blank = document.createElement('span'); blank.setAttribute('aria-hidden', 'true'); grid.append(blank); }
    const buttons = days.map((day, index) => {
      const statuses = [];
      if (day.querySelector('.time-value') && !day.querySelector('.yearend-rest')) statuses.push('予定');
      if (day.querySelector('.is-rest, .yearend-rest')) statuses.push('休み');
      if ([...day.querySelectorAll('.event-field dt')].some(dt => dt.textContent.trim() === '備考')) statuses.push('備考');
      if ([...day.querySelectorAll('.event-field dt')].some(dt => dt.textContent.trim() !== '備考')) statuses.push('行事');
      if (day.querySelector('.empty-summary')) statuses.push('空欄');
      const label = statuses.length ? statuses.join('・') : '原表を確認';
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'calendar-day';
      button.setAttribute('aria-label', day.querySelector('h4').textContent + ' ' + label);
      button.setAttribute('aria-controls', 'monthly-details');
      const number = document.createElement('span'); number.textContent = String(index + 1);
      const state = document.createElement('span'); state.className = 'calendar-status'; state.textContent = statuses.length > 1 ? statuses.map(value => ({'予定':'予', '休み':'休', '備考':'備', '行事':'行'})[value]).join('・') : label;
      state.setAttribute('aria-hidden', 'true'); button.append(number, state);
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const delta = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7}[event.key];
        if (delta !== undefined && buttons[index + delta]) { event.preventDefault(); buttons[index + delta].focus(); }
      });
      grid.append(button); return button;
    });
    function select(index) {
      days.forEach((day, i) => { day.hidden = i !== index; buttons[i].setAttribute('aria-pressed', String(i === index)); });
    }
    const legend = document.createElement('p'); legend.className = 'calendar-legend'; legend.textContent = '予：予定　休：休み　行：行事　備：備考　空欄：原表に記載なし'; calendarRoot.append(legend, grid); calendarRoot.hidden = false;
    monthDetails.setAttribute('aria-live', 'polite');
    monthDetails.classList.add('calendar-detail');
    monthDetails.closest('.calendar-layout').classList.add('calendar-active');
    select(0);
  }
}

const contactConfirm = document.querySelector('#contact-confirm');
if (contactConfirm) {
  const fields = document.querySelector('#contact-fields');
  const review = document.querySelector('#contact-review');
  const inputs = ['name', 'email', 'message'].map(name => document.querySelector('#contact-' + name));
  inputs.forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
  contactConfirm.addEventListener('click', () => {
    inputs.forEach(input => input.setCustomValidity(input.required && !input.value.trim() ? '空白以外の文字を入力してください。' : ''));
    if (!inputs.every(input => input.reportValidity())) return;
    ['name', 'email', 'message'].forEach((name, i) => { document.querySelector('#review-' + name).textContent = inputs[i].value; });
    fields.hidden = true; review.hidden = false; document.querySelector('#contact-back').focus();
  });
  document.querySelector('#contact-back').addEventListener('click', () => { review.hidden = true; fields.hidden = false; contactConfirm.focus(); });
}
