/* Rue's Digitals: language switch. English is written in the page; Arabic lives in js/ar.js.
   Rue.tr('text {n}', { n }) translates a sentence with a value in it. Everything else on the
   page is translated on its own whenever its English text is a key in js/ar.js. */
(function () {
  const R = window.Rue, root = document.documentElement, ar = root.lang === 'ar', AR = window.RueArabic || {};
  const key = (s) => s.replace(/\s+/g, ' ').trim();
  R.lang = ar ? 'ar' : 'en';
  R.tr = (s, v) => ((ar && AR[key(s)]) || s).replace(/\{(\w)\}/g, (m, k) => (v && k in v ? v[k] : m));

  if (ar) {
    const ATTR = ['placeholder', 'aria-label', 'title'];
    const text = (n) => { const k = key(n.data), t = AR[k]; if (t && !(n.parentElement && n.parentElement.closest('[data-raw],script,style'))) n.data = (/^\s/.test(n.data) ? ' ' : '') + t + (/\s$/.test(n.data) ? ' ' : ''); };
    const attrs = (e) => ATTR.forEach((a) => { const v = e.getAttribute(a), t = v && AR[key(v)]; if (t) e.setAttribute(a, t); });
    const walk = (n) => {
      if (n.nodeType === 3) return text(n);
      if (n.nodeType !== 1) return;
      attrs(n);
      const w = document.createTreeWalker(n, 5); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attrs(w.currentNode);
    };
    walk(document.body);
    document.title = R.tr(document.title);
    const d = document.querySelector('meta[name=description]'); d.content = R.tr(d.content);
    R.SHOPS.forEach((s) => { s.name = R.tr(s.name); if (s.oldName) s.oldName = R.tr(s.oldName); });
    new MutationObserver((l) => l.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attrs(m.target); else text(m.target); }))
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }

  /* The button reloads the page in the other language and puts the visitor back where they were */
  const b = document.querySelector('#lang');
  b.textContent = ar ? 'English' : 'العربية'; b.lang = ar ? 'en' : 'ar';
  b.addEventListener('click', () => {
    const keep = R.keep ? R.keep() : {}, secs = [...document.querySelectorAll('main>section')];
    const s = secs.find((x) => x.getBoundingClientRect().bottom > 80) || secs[0], r = s.getBoundingClientRect();
    keep.sec = secs.indexOf(s); keep.at = Math.max(0, -r.top / r.height);
    try { sessionStorage.setItem('rue-keep', JSON.stringify(keep)); localStorage.setItem('rue-lang', ar ? 'en' : 'ar'); } catch {}
    const u = new URL(location.href); u.hash = ''; u.searchParams.set('lang', ar ? 'en' : 'ar'); location.replace(u);
  });
  try { R.kept = JSON.parse(sessionStorage.getItem('rue-keep') || 'null'); sessionStorage.removeItem('rue-keep'); } catch {}
})();
