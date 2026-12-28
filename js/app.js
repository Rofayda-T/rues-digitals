(function () {
  /* Where enquiries go. Change this one line when you have a domain email.
     The page also shows this address in the contact section. */
  const CONTACT_EMAIL = 'ruesdigitals@gmail.com';

  const R = window.Rue, tr = R.tr, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { name: '', trade: 'shop', paint: 'blue', letter: 'poster' };
  const DEMO_W = 1120;
  const shown = () => state.name.trim() || tr('Your Shop');

  /* Shrink sign lettering until it fits its board */
  function fit(root) {
    $$('text.fit', root).forEach((t) => {
      const max = +t.dataset.size, w = +t.dataset.w;
      t.style.fontSize = max + 'px';
      const len = t.getComputedTextLength();
      if (len > w) t.style.fontSize = (max * w / len) + 'px';
    });
  }

  /* ================= Street and camera ================= */
  const stage = $('#stage'), cam = $('#cam'), hero = $('.hero');
  cam.innerHTML = R.street();
  const signs = {};
  R.SHOPS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'door'; b.dataset.i = i;
    b.style.left = 600 + i * 300 + 'px';
    b.setAttribute('aria-label', s.id === 'yours' ? 'Your shop. Open a demo website' : tr('{n}. See its new website', { n: s.name }));
    cam.append(b);
    signs[s.id] = $(`[data-shop="${s.id}"]`, cam);
    b.addEventListener('click', () => { if (!dragged) s.id === 'yours' ? openOwn(b) : openShop(i, b); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible') && small() && open < 0) { pan = i - 2; place(); } });
  });

  let pan = 0, open = -1, opener = null, dragged = false, dragX = 0;
  const small = () => innerWidth < 760;

  function place(instant) {
    const w = stage.clientWidth, h = stage.clientHeight;
    let s, x, y;
    if (open >= 0) {
      s = Math.min(w * .8 / 300, h * .74 / 470); x = w / 2 - (750 + open * 300) * s; y = h * .88 - 700 * s;
    } else {
      s = small() ? Math.min(h * .43 / 484, .86) : Math.min(h * (h < 740 ? .39 : .475) / 484, 1.3);
      const lim = small() ? 2 : 0;
      pan = Math.max(-lim, Math.min(lim, pan));
      x = w / 2 - (1350 + pan * 300) * s + dragX; y = h - (700 + 74) * s;
    }
    cam.classList.toggle('no-ease', !!instant || dragX !== 0);
    cam.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  }

  const STORY = {
    home: ['Dale & Sons, a plumber', 'People found the number, got no answer and called someone else.', 'New sign, new website, and an online form for visit requests.'],
    boutique: ['Maison Odette, a boutique', 'Lovely clothes, but nothing to see online before visiting.', 'New brand and shopfront, product photos, and an online store.'],
    cafe: ['Café Miro, a café', 'The menu was a blurry photo and tables were booked by phone.', 'New sign and menu design, a one-page website, and table booking.'],
    advice: ['Hart & Lowe, accountants', 'A good firm that looked closed.', 'New identity, a clear website, and a calendar for first calls.']
  };

  /* ================= Demo pop-up ================= */
  const demo = $('#demo'), scroll = $('#demo-scroll'), frame = $('#demo-frame');
  let timers = [], size = 'wide';
  const later = (f, ms) => timers.push(setTimeout(f, still.matches ? 0 : ms));
  const lock = (on) => $$('.door,#hero-copy input,#hero-copy select,#hero-copy button').forEach((e) => (on ? (e.tabIndex = -1) : e.removeAttribute('tabindex')));

  function visitShop(i, from) {
    timers.forEach(clearTimeout); timers = [];
    if (from) opener = from;
    open = i; hero.classList.add('arriving'); lock(true); place();
    const sign = signs[R.SHOPS[i].id]; sign.classList.remove('on');
    if (hero.getBoundingClientRect().top < -40) hero.scrollIntoView();
    later(() => sign.classList.add('on'), 750);
    later(() => showDemo(), 2050);
  }
  const openShop = visitShop;
  function openOwn(from) { sync(); visitShop(2, from); }

  function showDemo(inPlace) {
    const own = open === 2 || open < 0, s = R.SHOPS[open], t = own ? null : STORY[s.id];
    $('#demo-title').textContent = own ? (state.name.trim() ? tr('A demo website for {n}', { n: state.name.trim() }) : 'A demo website for your business') : t[0];
    $('#demo-text').textContent = own ? 'Scroll it, click it, change it. It is a sample, not a finished design.' : `${tr(t[1])} ${tr('The new version:')} ${((x) => x[0].toLowerCase() + x.slice(1))(tr(t[2]))} ${tr('This shop is made up.')}`;
    $('#demo-ba').hidden = $('#demo-next').hidden = own; $('#demo-own').hidden = !own;
    setView('after');
    if (!demo.open) { demo.showModal(); document.documentElement.classList.add('locked'); }
    $('#demo-title').focus({ preventScroll: true });
  }
  function setView(v) {
    const own = open === 2 || open < 0, s = own ? { ...state, name: shown() } : R.SHOPS[open];
    $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === v));
    if (!own) signs[s.id].classList.toggle('on', v === 'after');
    scroll.classList.toggle('is-old', v === 'before');
    scroll.innerHTML = v === 'after' ? R.demo(s.trade, s.name, s.paint, s.letter) : R.oldSite(s.name);
    scroll.scrollTop = 0; scroll.classList.remove('swap'); void scroll.offsetWidth; scroll.classList.add('swap');
  }
  R.wireDemo(scroll);
  function closeDemo(focusBack) {
    timers.forEach(clearTimeout); timers = [];
    if (demo.open) demo.close();
    document.documentElement.classList.remove('locked');
    if (open >= 0) { signs[R.SHOPS[open].id].classList.add('on'); if (small()) pan = open - 2; }
    open = -1; hero.classList.remove('arriving'); lock(false); place();
    if (focusBack !== false && opener) opener.focus({ preventScroll: true });
  }
  demo.addEventListener('cancel', (e) => { e.preventDefault(); closeDemo(); });
  demo.addEventListener('click', (e) => { if (e.target === demo) closeDemo(); });
  $('#demo-close').onclick = () => closeDemo();
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open >= 0 && !demo.open) closeDemo(); });
  $('#demo-next').onclick = () => { const o = [0, 1, 3, 4], n = o[(o.indexOf(open) + 1) % 4], from = $(`.door[data-i="${n}"]`); signs[R.SHOPS[open].id].classList.add('on'); demo.close(); visitShop(n, from); };
  $$('[data-view]').forEach((b) => (b.onclick = () => setView(b.dataset.view)));
  $$('[data-size]').forEach((b) => (b.onclick = () => { size = b.dataset.size; frame.classList.toggle('phone', size === 'phone'); $$('[data-size]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
  $('#demo-trade').addEventListener('change', (e) => { state.trade = e.target.value; sync(); setView('after'); });
  $('#demo-paint').addEventListener('change', (e) => { state.paint = e.target.value; const y = scroll.scrollTop; sync(); setView('after'); scroll.scrollTop = y; });
  $('#demo-note').addEventListener('click', (e) => {
    e.preventDefault(); const own = open === 2 || open < 0;
    closeDemo(false);
    contactWith('Not sure yet', own ? tr(state.name.trim() ? 'I tried the demo website for {n} ({t}) and would like something like it.' : 'I tried the demo website ({t}) and would like something like it.', { n: state.name.trim(), t: tr(R.TRADES[state.trade].label).toLowerCase() }) : '');
  });
  $('#open-demo').onclick = (e) => { opener = e.currentTarget; showDemo(); };

  $$('[data-pan]').forEach((b) => (b.onclick = () => { pan += +b.dataset.pan; place(); }));
  let start = null;
  stage.addEventListener('pointerdown', (e) => { dragged = false; if (small() && open < 0) start = e.clientX; });
  addEventListener('pointermove', (e) => { if (start === null) return; dragX = e.clientX - start; if (Math.abs(dragX) > 8) dragged = true; place(); });
  function drop() { if (start === null) return; if (Math.abs(dragX) > 40) pan -= Math.sign(dragX) * Math.max(1, Math.round(Math.abs(dragX) / 260)); dragX = 0; start = null; place(); }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  addEventListener('resize', () => place(true));

  /* ================= The visitor's own shop ================= */
  $('#opt-trade').innerHTML = Object.entries(R.TRADES).map(([k, t]) => `<label><input type="radio" name="trade" value="${k}"><span>${t.label}</span></label>`).join('');
  $('#opt-paint').innerHTML = paints('paint'); $('#demo-paint').innerHTML = paints('dpaint');
  $('#hero-trade').innerHTML = $('#demo-trade').innerHTML = Object.entries(R.TRADES).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join('');
  function paints(nm) { return Object.entries(R.PAINT).map(([k, p]) => `<label title="${p.label}"><input type="radio" name="${nm}" value="${k}"><span style="--c:${p.front};--c2:${p.ink}"><b class="vh">${p.label}</b></span></label>`).join(''); }
  $('#opt-letter').innerHTML = Object.entries(R.LETTERS).map(([k, l]) => `<label><input type="radio" name="letter" value="${k}"><span style="font-family:${l.css};font-weight:${l.weight}">${l.label}</span></label>`).join('');

  const yours = signs.yours;
  function paintSign() {
    const p = R.PAINT[state.paint], l = R.LETTERS[state.letter], t = $('.sign-text', yours);
    yours.style.setProperty('--fnew', p.front); yours.style.setProperty('--inew', p.ink); yours.style.setProperty('--dnew', p.deep);
    t.textContent = state.name.trim() || tr('Your name here'); t.style.fontFamily = l.css; t.style.fontWeight = l.weight;
    $('.display', yours).innerHTML = R.art(state.trade, p);
    fit(yours);
  }
  function shrink() { const b = $('.it-site .browser'); if (b) $('.shrink', b).style.transform = `scale(${b.clientWidth / DEMO_W})`; }
  addEventListener('resize', () => { shrink(); clock(); });
  function drawTable() {
    const p = R.PAINT[state.paint], l = R.LETTERS[state.letter], n = shown(), T = R.TRADES[state.trade], v = R.vars(p, l, n), e = R.esc(n), m = (inv) => R.mark(state.trade, n, p, l, inv);
    const table = $('#table');
    table.innerHTML = `
      <figure class="it it-site"><div class="browser"><div class="shrink" inert>${R.demo(state.trade, n, state.paint, state.letter)}</div><button type="button" class="peek" id="peek"><span>Open the demo website</span></button></div><figcaption>Website</figcaption></figure>
      <figure class="it it-post"><div class="post" style="${v}"><b>${T.post}</b>${R.pic(state.trade, p)}<i>${e}</i></div><figcaption>Social post</figcaption></figure>
      <figure class="it it-logo"><div class="logo" style="${v}">${m(false)}<b>${e}</b></div><figcaption>Logo</figcaption></figure>
      <figure class="it it-card"><div class="cards" style="${v}"><div class="card-b">${m(true)}</div><div class="card-f"><b>${e}</b><span>Your name</span><span>hello@yourwebsite.com</span></div></div><figcaption>Business card</figcaption></figure>`;
    $('#peek').onclick = (e) => { opener = $('#open-demo'); showDemo(); };
    shrink();
    $('#yours-name').textContent = state.name.trim() || 'your business';
    drawString();
  }
  function sync() {
    $('#biz').value !== state.name && ($('#biz').value = state.name);
    $('#hero-name').value !== state.name && ($('#hero-name').value = state.name);
    if (!$('#c-biz').dataset.touched) $('#c-biz').value = state.name.trim();
    ['trade', 'paint', 'letter'].forEach((k) => { const r = $(`input[name="${k}"][value="${state[k]}"]`); if (r) r.checked = true; });
    paintSign(); drawTable(); drawNight();
    $('#hero-trade').value = $('#demo-trade').value = state.trade;
    $(`input[name="dpaint"][value="${state.paint}"]`).checked = true;
  }
  $('#hero-name').addEventListener('input', (e) => { state.name = e.target.value; sync(); });
  $('#biz').addEventListener('input', (e) => { state.name = e.target.value; sync(); });
  $('#c-biz').addEventListener('input', (e) => (e.target.dataset.touched = 1));
  $('#controls').addEventListener('change', (e) => { if (e.target.type === 'radio') { state[e.target.name] = e.target.value; sync(); } });
  $('#hero-trade').addEventListener('change', (e) => { state.trade = e.target.value; sync(); });
  $('#controls').addEventListener('submit', (e) => e.preventDefault());

  $('#name-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = $('#hero-name');
    if (!f.value.trim()) { f.focus(); $('#live').textContent = 'Type your business name first.'; f.placeholder = 'Type your name first'; return; }
    f.blur(); openOwn(f);
  });

  /* ================= Services building ================= */
  const FLOORS = [
    { k: 'ai', name: 'AI and data', d: 'Software that reads, sorts and predicts, so decisions rest on more than a hunch.', g: [['AI', ['Custom machine learning models', 'Recommendation systems', 'AI added to software you already use', 'Basic chat assistants']], ['Language and data', ['Customer feedback and sentiment analysis', 'Document analysis and text sorting', 'Interactive dashboards', 'Forecasts and automated reports']]] },
    { k: 'auto', name: 'Automation', d: 'Connect the tools you use and hand over the jobs you repeat every week.', g: [['Everyday work', ['Business workflow automation', 'Email and notification automation', 'Report generation', 'Data processing']], ['Connections', ['System-to-system integrations', 'Third-party APIs', 'Custom scripts and utilities']]] },
    { k: 'apps', name: 'Apps and software', d: 'Custom tools for the way your business runs, from a booking system to a first product.', g: [['Web apps', ['Booking and appointment platforms', 'Dashboards and admin panels', 'Customer and inventory systems', 'Staff and student management', 'Subscription platforms']], ['Beyond the browser', ['Mobile and desktop apps', 'Startup prototypes and first versions', 'Game prototypes and simulations', 'Databases, APIs and secure logins', 'Testing and bug fixing']]] },
    { k: 'design', name: 'Design studio', d: 'Everything people see before they walk in, made to look like it belongs together.', g: [['Branding', ['Logo design and branding', 'Business card design', 'Packaging design']], ['Social', ['Social media post design', 'Instagram Stories and Reels', 'Advertising design']], ['Photo and video', ['Product photography', 'AI product photography', 'Photo retouching', 'Video editing and production', 'Motion graphics', 'AI video creation']], ['Print', ['Brochure and flyer design', 'Menu and catalog design', 'Banner and poster design', 'Print and marketing materials']]] },
    { k: 'web', name: 'Websites and stores', d: 'The front door. Fast, clear and easy to use on a phone.', g: [['New websites', ['Business and corporate websites', 'Online stores with checkout', 'Landing pages', 'Portfolios and personal websites']], ['Existing websites', ['Redesign and modernization', 'Content management setup', 'Speed improvements', 'Maintenance and updates']]] }
  ];
  const INSIDE = {
    ai: '<path d="M16 44h22V24H16zM27 24v-8M22 32h2M30 32h2" /><circle cx="27" cy="14" r="2"/>', auto: '<circle cx="24" cy="30" r="9"/><path d="M24 17v4M24 39v4M11 30h4M33 30h4M15 21l3 3M30 36l3 3M33 21l-3 3M18 36l-3 3"/>',
    apps: '<path d="M10 18h34v22H10zM22 40v6h10v-6M16 25h10M16 31h16"/>', design: '<path d="M14 46l12-32 12 32M18 36h16"/><path d="M17 16h18v14H17z" fill="#ffd48a"/>', web: ''
  };
  const house = $('#house'), panel = $('#floor-panel');
  house.innerHTML = `<svg class="roof" viewBox="0 0 600 96" preserveAspectRatio="none" aria-hidden="true"><path d="M70 30h46v40H70zM470 22h52v50h-52z" fill="#a9b2ca"/><path d="M80 14h12v18H80zM98 14h12v18H98zM482 6h12v18h-12zM502 6h12v18h-12z" fill="#a4553f"/><path d="M0 96L34 40h532l34 56z" fill="#3d4a72"/><path d="M26 36h548v8H26z" fill="#26325a"/></svg>` +
    FLOORS.map((f, i) => `<button type="button" role="tab" id="tab-${f.k}" class="floor floor-${f.k}" aria-controls="floor-panel"><span>${f.name}</span><i aria-hidden="true">${f.k === 'web' ? '<b class="mini-awning"></b><b class="mini-window"></b><b class="mini-door"></b>' : [0, 1, 2].map((w) => `<svg viewBox="0 0 54 60"><rect x="2" y="2" width="50" height="58" fill="#e9edf5"/><rect class="w" x="6" y="6" width="42" height="54"/><g class="in" fill="none" stroke="#5e4518" stroke-width="2.4">${w === 1 ? INSIDE[f.k] : '<path d="M6 6h11c0 26-4 40-11 48zM48 6H37c0 26 4 40 11 48z" fill="#fff1cf" stroke="none"/>'}</g><path d="M27 6v54M6 26h42" stroke="#e9edf5" stroke-width="${w === 1 ? 0 : 2.5}"/></svg>`).join('')}</i></button>`).join('');
  function pick(i, focus) {
    $$('.floor', house).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (i === j && focus) b.focus(); });
    const f = FLOORS[i];
    panel.setAttribute('aria-labelledby', 'tab-' + f.k);
    panel.innerHTML = `<h3>${f.name}</h3><p>${f.d}</p><div class="groups g${f.g.length}">${f.g.map(([h, l]) => `<div><h4>${h}</h4><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  $$('.floor', house).forEach((b, i) => {
    b.onclick = () => { pick(i); const y = panel.getBoundingClientRect().top; if (small() && y > innerHeight * .62) scrollBy({ top: y - innerHeight * .5, behavior: still.matches ? 'auto' : 'smooth' }); };
    b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (e.key === 'Home') { e.preventDefault(); pick(0, 1); } else if (e.key === 'End') { e.preventDefault(); pick(4, 1); } else if (d) { e.preventDefault(); pick((i + d + 5) % 5, 1); } };
  });
  pick(4);

  /* ================= Automation ================= */
  const string = $('#string'); let lit = 1, runs = [];
  function drawString() {
    const T = R.TRADES[state.trade], n = R.esc(shown());
    const c = [
      ['A customer writes', `<b>Sam</b><p>${T.enquiry}</p>`],
      ['They get an answer', `<b>${n}</b><p>Thanks, Sam. We have your message. Choose a time that suits you.</p>`],
      ['It lands in the calendar', `<b>Thursday, 10:00</b><p>${tr('{e}, Sam', { e: tr(T.event) })}</p>`],
      ['You get one summary', `<b>New booking</b><p>Sam, Thursday at 10:00. Contact details saved.</p>`]
    ];
    string.innerHTML = c.map(([h, b], i) => `<li class="${i < lit ? 'lit' : ''}"><svg class="wire" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 34 100 2" vector-effect="non-scaling-stroke"/></svg><svg class="bulb" viewBox="0 0 40 56" aria-hidden="true"><rect x="14" y="0" width="12" height="13" fill="#0d1733"/><path class="glass" d="M20 12c12 0 17 9 17 18S30 50 20 50 3 39 3 30s5-18 17-18z"/><path d="M15 34l5-9 5 9" fill="none" stroke="#7a4d16" stroke-width="2"/></svg><h3>${h}</h3><div class="note">${b}</div></li>`).join('');
  }
  $('#auto-run').onclick = () => {
    runs.forEach(clearTimeout); runs = [];
    const set = (k) => { lit = k; $$('li', string).forEach((li, i) => li.classList.toggle('lit', i < k)); };
    if (still.matches) return set(4);
    set(0); [1, 2, 3, 4].forEach((k, i) => runs.push(setTimeout(() => set(k), 250 + i * 850)));
    $('#auto-run').textContent = 'Send another enquiry';
  };

  /* ================= Process: one shop going up ================= */
  const scaffold = '<g class="scaffold" stroke="#b98a4a" stroke-width="5" fill="none"><path d="M-14 0v-440M70 0v-440M154 0v-440M238 0v-440M314 0v-440"/><path d="M-22 -120h344M-22 -240h344M-22 -360h344" stroke-width="9" stroke="#d2a567"/><path d="M-14 -120l84-120M70 -240l84-120M238 -120l76-120" stroke-width="3"/></g>';
  const plan = '<g class="blueprint" fill="none" stroke="#1f4a99" stroke-width="2.5"><path d="M0 0v-330h300V0zM0 -330l14-84h272l14 84M4 -190h292M20 -142h170v108H20zM210 0v-142h70V0M40 -304h44v90H40zM128 -304h44v90h-44zM216 -304h44v90h-44z"/><path d="M0 34h300M0 28v12M300 28v12" stroke-width="1.6"/></g>';
  const plot = '<g class="plot"><path d="M-30 0h360" stroke="#5f6d94" stroke-width="5"/><path d="M6 0v-34M294 0v-34" stroke="#b98a4a" stroke-width="6"/><path d="M6 -28h288" stroke="#a93f35" stroke-width="2" stroke-dasharray="7 6"/><g transform="translate(96 0)"><path d="M8 0v-84M100 0v-84" stroke="#b98a4a" stroke-width="6"/><rect x="-10" y="-112" width="128" height="58" fill="#fff"/><text x="54" y="-76" text-anchor="middle" font-size="21" font-weight="700" fill="#1f4a99" font-family="\'Bricolage Grotesque\',Arial">Your plot</text></g></g>';
  const flowers = '<g class="tending"><path d="M22 -30h166v-9H22z" fill="#7a4d16"/><g fill="#2f6b52">' + [34, 58, 82, 106, 130, 154, 176].map((x) => `<circle cx="${x}" cy="-44" r="10"/>`).join('') + '</g><g fill="#f0b255">' + [30, 52, 78, 100, 126, 150, 178].map((x, i) => `<circle cx="${x}" cy="${-48 + (i % 2) * 6}" r="4"/>`).join('') + '</g><path d="M306 2l-10-96" stroke="#b98a4a" stroke-width="5"/><path d="M294 4l24-2-6-26h-12z" fill="#d2a567"/></g>';
  $('#build').innerHTML = R.single({ id: 'build', trade: 'food', name: tr('Open soon'), paint: 'blue', letter: 'poster', wall: '#d6d3d2', roof: '#36436c', shutter: '#5f79a8', windows: [1, 1, 1], attic: [1, 1], pots: false, cls: 'on', alt: 'A small shop being planned, built and opened', before: plot, after: plan + scaffold + flowers }, '-44 -490 388 540');
  const build = $('#build'), steps = $$('#steps li');
  function step(k) {
    build.dataset.stage = k; steps.forEach((s) => s.classList.toggle('now', +s.dataset.step === k));
    $('.shop', build).classList.toggle('on', k >= 5);
    const t = $('.sign-text', build); t.textContent = state.name.trim() || tr('Your Shop'); fit(build);
  }
  const pickStep = () => { const mid = innerHeight * (small() ? .68 : .5); let best = 1, d = 1e9; steps.forEach((s) => { const r = s.getBoundingClientRect(), x = Math.abs(r.top + 50 - mid); if (x < d) { d = x; best = +s.dataset.step; } }); if (+build.dataset.stage !== best) step(best); };
  step(1);
  let tick = false;
  addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; pickStep(); const past = scrollY > innerHeight * .75; $('.top').classList.toggle('solid', past); document.body.classList.toggle('past', past); }); }, { passive: true });

  /* ================= Care ================= */
  const wear = '<g class="wear"><g class="w3"><path d="M30 -132l26 22-6 14 20 18" fill="none" stroke="#1b2645" stroke-width="2"/><rect x="118" y="-112" width="44" height="54" fill="#f2f2ee" transform="rotate(5 140 -85)"/><path d="M126 -98h26M126 -88h26M126 -78h18" stroke="#8a93a8" stroke-width="3" transform="rotate(5 140 -85)"/></g><g class="w2" stroke="#4d7a4f" stroke-width="4" fill="none" stroke-linecap="round"><path d="M10 0q-2-18-12-24M14 0q0-22 6-30M20 0q4-14 14-18M288 0q-2-20-12-26M294 0q2-22 8-30M198 0q-4-12-10-14M203 0q2-16 8-20"/></g><g class="w4"><path d="M18 -146h174v114H18z" fill="#8b6b45"/><path d="M18 -118h174M18 -90h174M18 -62h174" stroke="#64492b" stroke-width="3"/><path d="M26 -132h3M26 -104h3M26 -76h3M182 -132h3M182 -104h3M182 -76h3" stroke="#2d2113" stroke-width="4"/></g></g>';
  $('#care-shop').innerHTML = R.single({ id: 'care', trade: 'pro', name: tr('Your Shop'), oldName: tr('Your Shop'), paint: 'green', letter: 'poster', wall: '#c9c6cc', roof: '#465379', shutter: '#71859f', windows: [1, 1, 0], attic: [0, 1], pots: false, alt: 'A shop that wears down when nobody looks after it', after: wear });
  const NOTES = { off: { 0: 'Opening day. Everything works.', 3: 'Plugins fall behind on updates.', 6: 'The contact form stops sending. Nobody notices.', 9: 'Pages load slowly on phones, and some visitors leave.', 12: 'The browser warns people before they enter.' }, on: { 0: 'Opening day. Everything works.', 3: 'Updates and backups are done. You get a health check each month.', 6: 'A form problem shows up in the monthly check and gets fixed.', 9: 'Text and photos have been refreshed with small edits.', 12: 'A year in, the site is current, backed up and still open for business.' } };
  let care = 'off';
  function drawCare() {
    const m = +$('#months').value, box = $('#care-shop'), w = care === 'on' ? 0 : m;
    box.dataset.wear = w; $('.shop', box).classList.toggle('on', w < 9);
    $('#month-out').textContent = m; $('#care-note').textContent = NOTES[care][m];
    $('#months').style.setProperty('--v', m / 12);
    $$('[data-care]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.care === care));
  }
  $$('[data-care]').forEach((b) => (b.onclick = () => { care = b.dataset.care; drawCare(); }));
  $('#months').addEventListener('input', drawCare); drawCare();

  /* ================= Packages ================= */
  const P = window.RuePackages, tabs = $('#pack-tabs'), pp = $('#pack-panel');
  tabs.innerHTML = P.map((g) => `<button type="button" role="tab" id="pt-${g.id}" aria-controls="pack-panel">${g.tab}</button>`).join('');
  function pack(i, focus) {
    $$('button', tabs).forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (i === j && focus) b.focus(); });
    const g = P[i]; pp.setAttribute('aria-labelledby', 'pt-' + g.id);
    pp.innerHTML = `<p class="pack-intro">${g.intro}</p><div class="packs n${g.items.length}">${g.items.map((k, j) => { const c = R.PAINT[k.paint]; return `<article class="pack" style="--f:${c.front};--i:${c.ink};--d:${c.deep};--n:${j}"><h3>${k.name}</h3><div class="pack-awn" aria-hidden="true"></div><div class="pack-in"><p>${k.who}</p>${k.price ? `<p class="pack-price">${k.price}</p>` : ''}<ul>${k.list.map((x) => `<li>${x}</li>`).join('')}</ul><button type="button" class="btn" data-pack="${k.name}" aria-label="${tr('Ask about {n}', { n: tr(k.name) })}">Ask about this</button></div></article>`; }).join('')}</div>`;
  }
  $$('button', tabs).forEach((b, i) => { b.onclick = () => pack(i); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pack((i + d + P.length) % P.length, 1); } }; });
  pack(0);
  pp.addEventListener('click', (e) => { const b = e.target.closest('[data-pack]'); if (b) contactWith(b.dataset.pack, tr('I am interested in the {n} package.', { n: tr(b.dataset.pack) })); });

  $('#mix-groups').innerHTML = window.RueServices.map(([h, l]) => `<fieldset><legend>${h}</legend>${l.map((x) => `<label><input type="checkbox" value="${x}"><span>${x}</span></label>`).join('')}</fieldset>`).join('');
  const picked = () => $$('#mix input:checked').map((x) => x.value);
  $('#mix').addEventListener('change', () => { const n = picked().length; $('#mix-count').textContent = n ? tr(n === 1 ? '{n} service picked' : '{n} services picked', { n }) : 'Nothing picked yet'; });
  $('#mix').addEventListener('submit', (e) => { e.preventDefault(); const l = picked(); if (!l.length) { $('#mix-count').textContent = 'Tick at least one service first'; return $('#mix input').focus(); } contactWith('My own package', `${tr('I would like a package with:')}\n${l.map((x) => '- ' + tr(x)).join('\n')}`); });

  $('#c-need').innerHTML = '<option value="Not sure yet">Not sure yet</option><option value="My own package">My own package</option>' + P.map((g) => `<optgroup label="${g.tab}">${g.items.map((k) => `<option value="${k.name}">${k.name}</option>`).join('')}</optgroup>`).join('');
  let auto = '';
  function contactWith(need, text) {
    const m = $('#c-msg'); $('#c-need').value = need;
    if (text) { m.value = auto && m.value.includes(auto) ? m.value.replace(auto, () => text) : m.value.trim() ? `${text}\n\n${m.value}` : text; auto = text; }
    $('#contact').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    $('#c-name').focus({ preventScroll: true });
  }

  /* ================= Contact ================= */
  $('#postbox').innerHTML = `<svg viewBox="0 0 260 250" role="img" aria-label="A yellow street post box"><g class="envelope"><rect x="84" y="6" width="92" height="58" fill="#fffaf0"/><path d="M84 6l46 34 46-34" fill="none" stroke="#b9a988" stroke-width="3"/><rect x="154" y="42" width="14" height="14" fill="#a93f35"/></g><path d="M114 178h32v72h-32z" fill="#141d3a"/><path d="M56 84a18 18 0 0 1 18-18h112a18 18 0 0 1 18 18v104H56z" fill="#e2a02c"/><path d="M182 66h4a18 18 0 0 1 18 18v104h-22z" fill="#a96f10"/><path d="M50 78h160l-10-18H60z" fill="#c4861d"/><rect x="78" y="92" width="92" height="12" rx="3" fill="#3a2706"/><rect x="82" y="120" width="84" height="46" rx="3" fill="#1f4a99"/><rect x="85" y="123" width="78" height="40" rx="2" fill="none" stroke="#fff" stroke-width="1.5"/><text x="124" y="141" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="'Bricolage Grotesque',Arial">Rue’s</text><text x="124" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="'Bricolage Grotesque',Arial">Digitals</text></svg>`;

  function drawNight() {
    const list = R.SHOPS.map((s, i) => R.shop({ ...s, x: i * 300, cls: 'on', ...(s.id === 'yours' ? { name: shown(), trade: state.trade, paint: state.paint, letter: state.letter } : {}) })).join('');
    $('#night').innerHTML = `<svg viewBox="0 -570 1500 612" preserveAspectRatio="xMidYMax slice"><rect x="-1500" y="0" width="4500" height="60" fill="#5b6991"/>${list}</svg>`;
    fit($('#night')); 
    const b = $('.sign-text', build); if (b) { b.textContent = shown(); fit(build); }
  }

  const form = $('#letter'), status = $('#status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const rules = [['c-name', 'e-name', (v) => v.trim() ? '' : 'Add your name.'], ['c-email', 'e-email', (v) => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Add an email address we can reply to.'], ['c-msg', 'e-msg', (v) => v.trim() ? '' : 'Write a short message about what you need.']];
    let first = null;
    rules.forEach(([id, er, f]) => { const el = $('#' + id), m = f(el.value); $('#' + er).textContent = m; el.toggleAttribute('aria-invalid', !!m); if (m) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', er); first = first || el; } });
    if (first) { status.textContent = ''; return first.focus(); }
    const d = Object.fromEntries(new FormData(form));
    const body = `Name: ${d.name}\nEmail: ${d.email}\nBusiness: ${d.business || '-'}\nWebsite: ${d.website || '-'}\nPackage: ${d.service}\n\n${d.message}`;
    const box = $('#postbox'); box.classList.remove('sent'); void box.offsetWidth; box.classList.add('sent');
    status.innerHTML = `Your email app should open with the message filled in. Press send there to finish. Nothing opened? <button type="button" class="link" id="copy">Copy the message</button> ${tr('and email it to {m}.', { m: CONTACT_EMAIL })}`;
    $('#copy').onclick = async (ev) => { try { await navigator.clipboard.writeText(body); ev.target.textContent = 'Message copied'; } catch { ev.target.textContent = 'Copy did not work. Please select your text above'; } };
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${d.service}: ${d.business || d.name}`)}&body=${encodeURIComponent(body)}`;
  });
  $('#mail').href = 'mailto:' + CONTACT_EMAIL; $('#mail').textContent = CONTACT_EMAIL;

  /* ================= Menu ================= */
  const mb = $('.menu-btn'), top = $('.top');
  const menu = (o) => { top.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); };
  mb.onclick = () => menu(!top.classList.contains('open'));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); mb.focus(); } });

  /* ================= Sky, synced to the visitor's clock ================= */
  // hour, top, middle, low, horizon, lamps, stars, building brightness
  const SKY = [
    [0, '0b1433', '16244f', '26376b', '3a4a7c', 1, 1, .9], [4.5, '101b42', '1d2c5c', '34457a', '56629a', 1, .9, .92],
    [6, '25336a', '55599a', 'c98a9c', 'f3b78f', .7, .25, .96], [7.5, '2a5c9e', '3f6eaa', 'a9c6e2', 'fbe3bd', 0, 0, 1.02],
    [12, '1f62ae', '3270b6', '8dbbe0', 'd8ebf7', 0, 0, 1.05], [16, '2460a8', '3871b0', '9fc2e0', 'f3e6cf', 0, 0, 1.04],
    [18, '283a78', '57549a', 'd8807c', 'f9b66b', .75, 0, 1], [19.5, '1a2a55', '37447f', '8d7fae', 'e0ab98', 1, .5, .94], [21, '0b1433', '16244f', '26376b', '3a4a7c', 1, 1, .9], [24, '0b1433', '16244f', '26376b', '3a4a7c', 1, 1, .9]];
  const mix = (a, b, t) => 'rgb(' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t)).join(',') + ')';
  const partOf = (h) => (h < 5 || h >= 20.5 ? 'night' : h < 7.5 ? 'sunrise' : h < 16.5 ? 'day' : h < 19 ? 'sunset' : 'dusk');
  function paintSky(h) {
    const j = Math.max(1, SKY.findIndex((k) => k[0] > h)), a = SKY[j - 1], b = SKY[j], t = (h - a[0]) / (b[0] - a[0]), set = (k, v) => hero.style.setProperty(k, v);
    ['--s1', '--s2', '--s3', '--s4'].forEach((k, i) => set(k, mix(a[i + 1], b[i + 1], t)));
    ['--lamps', '--stars', '--bright'].forEach((k, i) => set(k, (a[i + 5] * (1 - t) + b[i + 5] * t).toFixed(3)));
    // the sun climbs on the left until noon and sinks on the right after it, clear of the headline
    const up = h > 5.5 && h < 19.2, am = h < 12, k = am ? (h - 5.5) / 6.5 : (19.2 - h) / 7.2;
    set('--sun-on', up ? 1 : 0); set('--sx', (am ? 6 + k * 5 : 94 - k * 5) + '%'); set('--sy', 44 - Math.max(0, k) * 30 + '%');
    set('--sun', h < 7.5 || h > 16.5 ? '#ffd08a' : '#fff3c9'); set('--moon-on', h < 5 || h > 20 ? 1 : 0); set('--cloud', (1 - Math.min(1, (a[5] * (1 - t) + b[5] * t) * 1.2)) * .75 + .08);
  }
  const sky = $('#sky'), PREVIEW = [6.2, 12, 17.9, 23]; let peekAt = -1;
  function clock() {
    const n = new Date(), h = peekAt < 0 ? n.getHours() + n.getMinutes() / 60 : PREVIEW[peekAt];
    paintSky(h);
    sky.textContent = peekAt < 0 ? tr(innerWidth < 380 ? 'Your local time: {t}, {p}' : 'Sky synced to your local time: {t}, {p}', { t: n.toLocaleTimeString(R.lang === 'ar' ? 'ar-u-nu-latn' : [], { hour: 'numeric', minute: '2-digit' }), p: tr(partOf(h)) }) : tr('Showing {p}. Click for {q}', { p: tr(partOf(h)), q: tr(peekAt < 3 ? partOf(PREVIEW[peekAt + 1]) : 'your local time') });
  }
  sky.title = 'Click to see the street at other times of day';
  sky.onclick = () => { peekAt = peekAt === 3 ? -1 : peekAt + 1; clock(); };
  clock(); setInterval(clock, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) clock(); });

  /* ================= Sections rise and fade in while scrolling ================= */
  if (!still.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -9% 0px' });
    ['.yours-head>*', '.controls>*', '.table', '.services h2', '.house', '.floor-panel', '.auto-head>*', '.string', '.steps h2', '.care-copy', '.care-shop', '.care-list', '.packages h2', '.packages .lead', '.pack-tabs', '#pack-panel', '.mix', '.faq-head', '.faq details', '.contact-copy', '.letter', '.night', '.foot .wrap'].forEach((q) => $$(q).forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--rd', Math.min(i, 5) * 90 + 'ms'); io.observe(el); }));
  }

  /* ================= Kept when the visitor switches language ================= */
  R.contact = contactWith;
  const fields = () => $$('#letter input,#letter select,#letter textarea');
  R.keep = () => ({ state, form: fields().map((x) => x.value), mix: picked(), chat: R.chatLog ? R.chatLog() : [] });
  const K = R.kept;
  if (K && K.state) {
    Object.assign(state, K.state); fields().forEach((x, i) => (x.value = K.form[i]));
    $$('#mix input').forEach((x) => (x.checked = K.mix.includes(x.value))); if (K.mix.length) $('#mix').dispatchEvent(new Event('change'));
  }

  sync(); place(true); fit(document);
  if (K && K.sec >= 0) { const s = $$('main>section')[K.sec], r = s.getBoundingClientRect(); history.scrollRestoration = 'manual'; scrollTo({ top: r.top + scrollY + r.height * K.at, behavior: 'instant' }); }
  document.documentElement.classList.add('ready');
  Promise.all(['Abril Fatface', 'Oleo Script', 'Archivo Black', 'Bricolage Grotesque'].map((f) => document.fonts.load(`20px "${f}"`))).then(() => fit(document), () => {});
  document.fonts.addEventListener('loadingdone', () => fit(document));
})();
