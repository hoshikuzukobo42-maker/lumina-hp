/* 試作の記録（星見の間） */
const starroom = (root, frame, first) => {
  const { one, all, open, leave, live } = kit(root, frame);
  const main = one('main'), screen = one('.screen'), film = one('.film'), after = one('.after'), broken = one('.broken'), pp = one('.pp'), seek = one('.seek'), tm = one('.tm');
  const recs = all('.lit .s'), marks = all('.chart [data-k]'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let at = -1, video = null, held = false, still = !!first;

  /* いまの状態を、画面・道・操作の3か所に同じように出す */
  const state = k => {
    const r = recs.find(a => a.dataset.k === k); main.dataset.state = r ? 'rec' : k; at = r ? recs.indexOf(r) : -1;
    all('[data-for]').forEach(e => { e.hidden = e.dataset.for !== main.dataset.state; }); marks.forEach(m => m.dataset.k === k ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current'));
    ['.tag', '.ctl', '.info'].forEach(s => { one(s).hidden = !r; }); after.hidden = broken.hidden = true;
    all('.thumb .home, .thumb .latest').forEach(e => { e.hidden = k !== 'now'; }); one('.thumb .out').hidden = k === 'now'; all('.thumb .prev, .thumb .next').forEach(e => { e.hidden = !r; });
    if (r) { one('.thumb .prev').disabled = at === 0; all('.next').forEach(b => { b.disabled = at === recs.length - 1; }); one('.day').textContent = r.dataset.day + ' 収録'; one('.info h2').textContent = r.dataset.title; one('.info p').textContent = r.dataset.tell; one('.card time').textContent = r.querySelector('time').textContent; one('.card .big').textContent = r.dataset.title; }
  };
  const clear = () => { const old = video; video = null; held = false; film.classList.remove('on'); if (!old) return; old.pause(); old.removeAttribute('src'); old.load(); old.remove(); };
  const icon = on => { pp.firstElementChild.firstElementChild.setAttribute('d', on ? PAUSE : PLAY); pp.setAttribute('aria-label', on ? '一時停止' : '再生'); };
  const run = () => { after.hidden = true; const active = video; const p = active.play(); if (p) p.catch(() => { if (active === video) icon(false); }); };
  const show = (k, back) => {
    if (main.dataset.state === 'now' && k !== 'now') open(() => { clear(); state('now'); }, back);
    clear(); state(k); const r = recs[at]; if (!r) return;
    seek.value = 0; tm.textContent = '0:00 / ' + r.querySelector('small').textContent.replace(/[^\d]+(\d+).*/, (m, s) => clock(+s)); icon(false);
    if (!r.getAttribute('href').endsWith('.mp4')) { one('.hint').hidden = false; pp.disabled = seek.disabled = one('.full').disabled = true; return; }
    video = root.ownerDocument.createElement('video'); const v = video;
    Object.assign(v, { muted: true, playsInline: true, preload: 'auto' }); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', r.dataset.title + '（試作の記録・音声なし）');
    const tick = () => { if (v !== video) return; const d = v.duration || 0; if (!held) seek.value = d ? v.currentTime / d * 1000 : 0; tm.textContent = clock(v.currentTime) + ' / ' + clock(d); seek.setAttribute('aria-valuetext', tm.textContent); };
    ['timeupdate', 'loadedmetadata', 'seeked'].forEach(n => v.addEventListener(n, tick));
    v.addEventListener('loadeddata', () => { if (v === video) film.classList.add('on'); }); v.addEventListener('play', () => { if (v === video) icon(true); }); v.addEventListener('pause', () => { if (v === video) icon(false); });
    v.addEventListener('ended', () => { if (v === video) { after.hidden = false; one('.again').focus({ preventScroll: true }); } });
    v.addEventListener('error', () => { if (v === video) { broken.hidden = false; one('.broken a').href = r.href; } });
    v.addEventListener('click', () => v.paused ? run() : v.pause());
    v.poster = r.getAttribute('href').replace(/\.mp4$/, '-poster.webp');
    v.src = r.getAttribute('href'); film.append(v); if (!calm.matches && !still) run();
  };
  const step = n => { const t = recs[at + n]; if (t) { show(t.dataset.k); screen.focus({ preventScroll: true }); } };
  const near = () => { const t = one('.theater').getBoundingClientRect().top, y = frame ? t - frame.getBoundingClientRect().top : t; if (y > (frame ? frame.clientHeight : innerHeight) * .4 || y < -80) (frame || window).scrollBy({ top: y, behavior: calm.matches ? 'auto' : 'smooth' }); };

  marks.forEach(m => m.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const k = m.dataset.k;
    if (k === 'now') { if (main.dataset.state !== 'now') leave(); return; }
    show(k, m); near();
  }));
  all('[data-play]').forEach(b => b.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); show(b.dataset.play, b); near(); }));
  all('.next').forEach(b => b.addEventListener('click', () => step(1))); one('.prev').addEventListener('click', () => step(-1)); all('.out').forEach(b => b.addEventListener('click', leave));
  one('.again').addEventListener('click', () => { video.currentTime = 0; run(); pp.focus({ preventScroll: true }); }); one('.retry').addEventListener('click', () => show(recs[at].dataset.k));
  pp.addEventListener('click', () => { if (!video) return; if (video.ended) video.currentTime = 0; video.paused ? run() : video.pause(); });
  seek.addEventListener('input', () => { held = true; if (video && video.duration) { after.hidden = true; video.currentTime = seek.value / 1000 * video.duration; } }); seek.addEventListener('change', () => { held = false; });
  const full = one('.full'); full.addEventListener('click', () => { if (screen.requestFullscreen) screen.requestFullscreen().catch(() => {}); else if (video && video.webkitEnterFullscreen) video.webkitEnterFullscreen(); });
  if (!screen.requestFullscreen && !('webkitEnterFullscreen' in HTMLVideoElement.prototype)) full.hidden = true;

  /* 星と星を結ぶ線。星の実際の位置から引く */
  const draw = () => {
    const c = one('.chart').getBoundingClientRect(), s = one('.line'); if (!c.width) return; s.setAttribute('viewBox', '0 0 ' + c.width + ' ' + c.height);
    const k = c.width / one('.chart').offsetWidth, p = all('.chart .s i, .nowmark span').map(e => { const b = e.getBoundingClientRect(); return { x: (b.left + b.width / 2 - c.left), y: (b.top + b.height / 2 - c.top), r: b.width / 2 + 5 * k }; });
    const seg = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y), u = (b.x - a.x) / d, v = (b.y - a.y) / d; return d > a.r + b.r ? 'M' + (a.x + u * a.r).toFixed(1) + ' ' + (a.y + v * a.r).toFixed(1) + 'L' + (b.x - u * b.r).toFixed(1) + ' ' + (b.y - v * b.r).toFixed(1) : ''; };
    const n = recs.length; one('.a', s).setAttribute('d', p.slice(0, n).map((q, i) => seg(q, p[i + 1])).join('')); one('.b', s).setAttribute('d', p.slice(n, -1).map((q, i) => seg(q, p[n + i + 1])).join(''));
  };
  if (first) { show(first.split('+')[0]); if (first.endsWith('+end')) after.hidden = false; still = false; }
  draw(); new ResizeObserver(draw).observe(one('.chart')); if (document.fonts) document.fonts.ready.then(draw);
};
starroom(document.querySelector('.lu'));
