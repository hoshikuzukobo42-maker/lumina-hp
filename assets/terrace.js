/* 公式サイト（テラス） */
const terrace = (root, frame) => {
  const { one, all, open, leave, jump, pick } = kit(root, frame);
  const top = one('.top'), menu = one('.menu'), button = one('.mbtn'), behind = all('main, footer, .top');
  new IntersectionObserver(x => top.classList.toggle('on', !x[0].isIntersecting), { root: frame || null, rootMargin: '-90px 0px 0px' }).observe(one('.hero'));

  const tabs = all('.panes button'), told = all('.told > div'); one('.who').classList.add('js'); root.classList.add('js');
  pick(tabs, n => { tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; }); told.forEach((d, i) => d.classList.toggle('off', i !== n)); });

  const shut = () => { menu.hidden = true; button.setAttribute('aria-expanded', 'false'); behind.forEach(b => { b.inert = false; }); };
  button.addEventListener('click', () => { menu.hidden = false; button.setAttribute('aria-expanded', 'true'); behind.forEach(b => { b.inert = true; }); one('.shut').focus(); open(shut, button); });
  one('.shut').addEventListener('click', leave);
  all('.menu a').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; if (!frame || !a.getAttribute('href').startsWith('http')) e.preventDefault(); jump(a); }));
};
terrace(document.querySelector('.lu'));

// Keep links to individual sections of the original 3D project page usable.
function followProjectLink() {
  const id = location.hash.slice(1);
  if (/^(profile|castle|film|gallery|progress)(-title)?$/.test(id)) {
    location.replace('records.html#' + id);
    return;
  }
  const aliases = new Map([['main', 'page'], ['hero-title', 'top'], ['vision', 'world'],
    ['vision-title', 'world'], ['about-title', 'lumina'], ['contact-title', 'contact'], ['faq-title', 'faq']]);
  if (aliases.has(id)) document.getElementById(aliases.get(id)).scrollIntoView();
}
addEventListener('hashchange', followProjectLink);
followProjectLink();
