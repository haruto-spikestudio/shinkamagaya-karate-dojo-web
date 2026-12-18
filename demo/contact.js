// 公開フォーム ID。オーナーから提供されるまで空のままにする。
const FORMSPREE_FORM_ID = '';

(() => {
  const fields = document.querySelector('#contact-fields');
  if (!fields) return;
  const review = document.querySelector('#contact-review');
  const confirm = document.querySelector('#contact-confirm');
  const back = document.querySelector('#contact-back');
  const send = document.querySelector('#contact-send');
  const status = document.querySelector('#contact-status');
  const availability = document.querySelector('#contact-availability');
  const instruction = document.querySelector('#contact-instruction');
  const consent = document.querySelector('#contact-consent');
  const gotcha = document.querySelector('#contact-gotcha');
  const names = ['name', 'email', 'message'];
  const inputs = names.map(name => document.querySelector('#contact-' + name));
  const configured = /^[a-zA-Z0-9]+$/.test(FORMSPREE_FORM_ID);
  const uncertain = '送信できたか確認できませんでした。入力内容は残っています。重複の可能性があるため、状況をご確認のうえ、必要な場合に再送してください。';
  let sending = false;
  fields.disabled = false;
  availability.textContent = configured
    ? '入力内容を確認した後、「送信する」を押すと送信されます。'
    : '受付の設定がまだ完了していないため送信できません。入力内容はこの画面にのみ残り、送信・保存されません。ページを離れると失われます。';
  send.disabled = !configured;
  inputs.forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
  confirm.addEventListener('click', () => {
    inputs.forEach(input => input.setCustomValidity(!input.value.trim() ? '空白以外の文字を入力してください。' : ''));
    if (!consent.reportValidity() || !inputs.every(input => input.reportValidity())) return;
    names.forEach((name, i) => { document.querySelector('#review-' + name).textContent = inputs[i].value; });
    status.textContent = '';
    instruction.textContent = configured ? '内容をご確認のうえ送信してください。' : '受付設定が未完了のため送信できません。入力内容は戻って確認できますが、ページを離れると失われます。';
    fields.hidden = true; review.hidden = false;
    document.querySelector('#review-heading').focus();
  });
  back.addEventListener('click', () => {
    if (sending) return;
    review.hidden = true; fields.hidden = false; confirm.focus();
  });
  send.addEventListener('click', async () => {
    if (!configured || sending || review.hidden) return;
    if (!consent.checked) {
      review.hidden = true; fields.hidden = false; consent.reportValidity(); return;
    }
    sending = true; send.disabled = true; back.disabled = true;
    document.querySelector('#review-heading').focus();
    status.textContent = '送信中です。しばらくお待ちください。';
    const data = new FormData();
    names.forEach((name, i) => data.append(name, inputs[i].value));
    data.append('_subject', '新鎌ケ谷空手道場サイトからのお問い合わせ');
    data.append('_gotcha', gotcha.value);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('https://formspree.io/f/' + FORMSPREE_FORM_ID, {method: 'POST', body: data, headers: {'Accept': 'application/json'}, signal: controller.signal});
      if (response.ok) {
        inputs.forEach(input => { input.value = ''; });
        consent.checked = false; gotcha.value = '';
        names.forEach(name => { document.querySelector('#review-' + name).textContent = ''; });
        review.querySelector('dl').hidden = true;
        instruction.textContent = '';
        status.textContent = 'お問い合わせを受け付けました。';
        back.hidden = true; send.hidden = true;
        document.querySelector('#contact-success-link').hidden = false;
      } else {
        status.textContent = response.status >= 400 && response.status < 500
          ? '送信できませんでした。入力内容は残っています。時間をおいて再度お試しいただくか、お電話（047-401-1641）でお問い合わせください。'
          : uncertain;
      }
    } catch (_) {
      status.textContent = uncertain;
    } finally {
      clearTimeout(timer); sending = false;
      if (!send.hidden) { send.disabled = false; back.disabled = false; }
    }
  });
})();
