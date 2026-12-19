(() => {
  'use strict';
  const clean = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '').replaceAll('씽크', '싱크');
  for (const panel of document.querySelectorAll('.faq-filter')) {
    const input = panel.querySelector('input');
    const status = panel.querySelector('.faq-count');
    const buttons = [...panel.querySelectorAll('button[data-topic]')];
    const rows = [...panel.parentElement.querySelectorAll('details[data-category]')].map(item => ({
      item,
      text: clean(item.querySelector('summary').textContent + ' ' + item.querySelector('p').textContent)
    }));
    let topic = panel.dataset.start;
    function filter() {
      const words = input.value.trim().split(/\s+/).map(clean).filter(Boolean);
      let count = 0;
      for (const {item, text} of rows) {
        const matches = (topic === 'all' || item.dataset.category === topic) && words.every(word => text.includes(word));
        item.hidden = !matches;
        if (matches) count++;
        else item.open = false;
      }
      for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.topic === topic));
      status.textContent = count === 0 ? '일치하는 질문이 없습니다. 다른 단어로 검색해 주세요.' : words.length ? '검색 결과 '+count+'개' : '';
    }
    for (const btn of buttons) btn.addEventListener('click', () => {
      topic = btn.dataset.topic;
      input.value = '';
      filter();
    });
    input.addEventListener('input', () => {
      topic = input.value.trim() ? 'all' : panel.dataset.start;
      filter();
    });
    filter();
    panel.hidden = false;
  }
})();
