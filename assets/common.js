/* 共通：閉じられる画面（スマホの「戻る」、Esc、閉じるボタンのどれでも閉じる） */
const kit = (root, frame) => {
  const one = (s, e = root) => e.querySelector(s), all = (s, e = root) => [...e.querySelectorAll(s)];
  const live = !frame, layers = [];
  const pop = () => { const l = layers.pop(); if (l) { l.close(); if (l.back) l.back.focus({ preventScroll: true }); } return !!l; };
  const open = (close, back) => { layers.push({ close, back }); if (live) history.pushState({ layer: layers.length }, ''); };
  const leave = () => { if (live && history.state && history.state.layer) history.back(); else pop(); };
  if (live) addEventListener('popstate', pop);
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && layers.length) { e.preventDefault(); leave(); } });
  /* 目次から移るときは、いま開いている画面の履歴を行き先に置きかえる */
  const jump = a => {
    const h = a.getAttribute('href'), l = layers.pop(); if (l) l.close(); if (!live) return;
    if (h.startsWith('#')) { const t = one(h); if (live) history.replaceState(null, '', h); t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    else if (live) location.replace(a.href);
  };
  /* 画像が読めないときは、説明の文を読める形で出す */
  const silent = img => img.complete && !!img.currentSrc && img.naturalWidth === 0;
  for (const img of all('img')) { const mark = () => img.classList.add('off'); if (silent(img)) mark(); else img.onerror = mark; }
  /* 矢印キーで動く、ひとつを選ぶ部品 */
  const pick = (tabs, show) => tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return; e.preventDefault(); const n = (k + tabs.length) % tabs.length; show(n); tabs[n].focus();
    });
  });
  return { one, all, open, leave, jump, pick, live };
};
