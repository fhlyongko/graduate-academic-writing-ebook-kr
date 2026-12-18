(() => {
  const key = 'grad-writing-workbook-v1';
  const checks = [...document.querySelectorAll('[data-id]')];
  const progress = document.querySelector('#progress');
  const status = document.querySelector('#status');
  let stored = {};
  let persistent = true;
  let timer;
  try { stored = JSON.parse(localStorage.getItem(key) || '{}') || {}; }
  catch { persistent = false; }
  const summary = () => {
    const n = checks.filter(input => input.checked).length;
    progress.textContent = `완료 ${n} / ${checks.length}${persistent ? '' : ' · 이 브라우저에서는 새로고침 후 표시가 유지되지 않을 수 있습니다.'}`;
  };
  function say(message) {
    status.textContent = message;
    status.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { status.hidden = true; }, 3500);
  }
  checks.forEach(input => {
    input.checked = stored[input.dataset.id] === true;
    input.closest('label').hidden = false;
    input.addEventListener('change', () => {
      stored[input.dataset.id] = input.checked;
      try { localStorage.setItem(key, JSON.stringify(stored)); }
      catch { persistent = false; }
      summary();
    });
  });
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const field = document.getElementById(button.dataset.copy);
      try { await navigator.clipboard.writeText(field.textContent); say('양식을 복사했습니다.'); }
      catch { say('자동 복사가 안 되면 위 양식의 텍스트를 선택해 복사하세요.'); }
    });
  });
  let originalDetails = [];
  addEventListener('beforeprint', () => {
    originalDetails = [...document.querySelectorAll('details')].map(d => [d, d.open]);
    originalDetails.forEach(([d]) => { d.open = true; });
  });
  addEventListener('afterprint', () => originalDetails.forEach(([d, open]) => { d.open = open; }));
  const print = document.querySelector('#print');
  print.hidden = false; print.addEventListener('click', () => window.print());
  progress.hidden = false; summary();
})();
