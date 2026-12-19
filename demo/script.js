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
// Use the same weekday cards for the desktop grid and the mobile selector.
const weekScroll = document.querySelector('.week-scroll');
if (weekScroll) {
  const cards = [...weekScroll.querySelectorAll('.week-grid > article')];
  const selector = document.createElement('div');
  selector.className = 'week-selector';
  selector.setAttribute('role', 'group');
  selector.setAttribute('aria-label', '曜日を選択');
  const buttons = cards.map((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = card.querySelector('h4').textContent;
    button.setAttribute('aria-controls', 'weekday-' + index);
    card.id = 'weekday-' + index;
    button.addEventListener('click', () => select(index));
    selector.append(button);
    return button;
  });
  function select(index) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    cards.forEach((card, i) => card.classList.toggle('week-selected', i === index));
  }
  select(0);
  weekScroll.before(selector);
  weekScroll.classList.add('week-enhanced');
  weekScroll.removeAttribute('tabindex');
  const hint = document.querySelector('#week-scroll-hint');
  if (hint) hint.hidden = true;
}
const admissionForm = document.querySelector('#admission-form');
if (admissionForm) admissionForm.addEventListener('submit', event => {
  event.preventDefault();
  notice.querySelector('p').textContent = 'このフォームからは、申し込みを送信できません。';
  notice.showModal();
});

const menu = document.querySelector('#main-menu');
const toggle = document.querySelector('.menu-toggle');
if (menu && toggle) {
  const mobile = matchMedia('(max-width: 760px)');
  const backdrop = document.createElement('div');
  backdrop.className = 'menu-backdrop';
  backdrop.hidden = true;
  document.body.append(backdrop);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'menu-close';
  close.textContent = '閉じる ×';
  menu.prepend(close);
  // Isolate siblings along the path to the drawer, never the drawer's ancestors.
  const background = [];
  for (let node = menu; node !== document.body; node = node.parentElement) {
    [...node.parentElement.children].forEach(sibling => {
      if (sibling !== node && sibling !== backdrop) background.push(sibling);
    });
  }
  let previousInert = [];
  const closeMenu = (restoreFocus = false) => {
    previousInert.forEach(([element, wasInert]) => { element.inert = wasInert; });
    previousInert = [];
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    document.documentElement.classList.remove('menu-open');
    backdrop.hidden = true;
    if (restoreFocus && mobile.matches) toggle.focus();
  };
  document.documentElement.classList.add('menu-ready');
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') return closeMenu(true);
    toggle.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-open');
    document.documentElement.classList.add('menu-open');
    backdrop.hidden = false;
    previousInert = background.map(element => [element, element.inert]);
    background.forEach(element => { element.inert = true; });
    close.focus();
  });
  close.addEventListener('click', () => closeMenu(true));
  backdrop.addEventListener('click', () => closeMenu(true));
  document.addEventListener('keydown', event => {
    if (!mobile.matches || toggle.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape' && !notice.open) { event.preventDefault(); closeMenu(true); }
    if (event.key === 'Tab') {
      const items = [close, ...menu.querySelectorAll('a[href]')];
      if (!items.includes(document.activeElement)) { event.preventDefault(); (event.shiftKey ? items[items.length - 1] : items[0]).focus(); }
      else if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    }
  });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (mobile.matches && link) {
      const destination = new URL(link.href, location.href);
      closeMenu(destination.origin === location.origin && destination.pathname === location.pathname);
    }
  });
  mobile.addEventListener('change', () => {
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    closeMenu();
    if (wasOpen && !mobile.matches) menu.querySelector('a[href]').focus();
  });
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

// Only prepare rules not already seen while the external script was loading.
const rulePrep = window.__sectionRulePrep;
if (rulePrep) {
  rulePrep.mark();
  rulePrep.stop();
}
if (rulePrep && document.documentElement.classList.contains('motion-ready') && 'IntersectionObserver' in window && typeof window.matchMedia === 'function') {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (motion.matches) {
    const prepared = [];
    let observer;
    try {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const heading = entry.target;
          observer.unobserve(heading);
          heading.classList.remove('rule-pending');
          if (!motion.matches) return;
          const finish = event => {
            if (event.target !== heading || event.pseudoElement !== '::before' || event.animationName !== 'section-rule-draw') return;
            heading.classList.remove('rule-draw');
            heading.removeEventListener('animationend', finish);
            heading.removeEventListener('animationcancel', finish);
          };
          heading.addEventListener('animationend', finish);
          heading.addEventListener('animationcancel', finish);
          heading.classList.add('rule-draw');
        });
      });
      document.querySelectorAll('.section-title, .content-section > h2').forEach(heading => {
        const rect = heading.getBoundingClientRect();
        if (!heading.getClientRects().length) return;
        const visible = rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
        if (visible || rulePrep.seen.has(heading)) return;
        heading.classList.add('rule-pending');
        prepared.push(heading);
        observer.observe(heading);
      });
    } catch (error) {
      if (observer) observer.disconnect();
      prepared.forEach(heading => heading.classList.remove('rule-pending'));
    }
  }
}
