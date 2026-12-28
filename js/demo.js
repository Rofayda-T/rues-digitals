/* Rue's Digitals: the demo websites. One real, scrollable page per kind of business.
   Rue.demo(trade, name, paint, letter) returns HTML. Rue.wireDemo(root) makes it react. */
(function () {
  const R = window.Rue, esc = R.esc;
  const svg = (box, body, cls) => `<svg class="${cls || ''}" viewBox="${box}" aria-hidden="true">${body}</svg>`;

  /* Single products, drawn on a 120 x 150 box */
  const ITEM = {
    dress: (p) => `<path d="M44 12l-14 20 16 12-26 98h80L74 44l16-12-14-20-10 9H54z" fill="${p.front}"/><path d="M62 44l-4 98h42L74 44z" fill="${p.deep}"/>`,
    shirt: (p) => `<path d="M42 22L12 48l12 16 10-7v75h52V57l10 7 12-16-30-26-10 12H52z" fill="#e6d8bd"/><path d="M60 36v96M42 70h12M66 70h12" stroke="#8f7f60" stroke-width="4"/>`,
    coat: (p) => `<path d="M42 12L16 34 8 100h16l8-42v84h56V58l8 42h16l-8-66-26-22-12 14H54z" fill="${p.accent}"/><path d="M60 28v114M46 86h-8M82 86h-8" stroke="${p.deep}" stroke-width="4"/>`,
    bag: (p) => `<path d="M38 66V48a22 22 0 0 1 44 0v18" fill="none" stroke="${p.deep}" stroke-width="7"/><path d="M20 62h80l8 78H12z" fill="${p.front}"/><circle cx="60" cy="84" r="6" fill="${p.accent}"/>`,
    lipstick: () => `<path d="M46 72V32c0-10 20-22 28-20v60z" fill="var(--shade)"/><rect x="42" y="70" width="36" height="20" fill="#e8c987"/><rect x="38" y="88" width="44" height="54" rx="3" fill="#20222f"/>`,
    compact: () => `<circle cx="60" cy="46" r="36" fill="#20222f"/><circle cx="60" cy="46" r="29" fill="#d6e2ee"/><path d="M40 52a22 22 0 0 1 20-28" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="60" cy="112" rx="44" ry="26" fill="#20222f"/><ellipse cx="60" cy="108" rx="36" ry="18" fill="var(--shade)"/>`,
    polish: () => `<rect x="46" y="10" width="28" height="60" rx="5" fill="#20222f"/><path d="M34 70h52l8 22v42a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V92z" fill="var(--shade)"/><path d="M36 96v34" stroke="#fff" stroke-width="5" opacity=".5"/>`,
    brush: () => `<path d="M40 50C34 24 52 8 60 8s26 16 20 42z" fill="var(--shade)"/><rect x="44" y="48" width="32" height="24" fill="#e8c987"/><path d="M48 72h24l-6 70H54z" fill="#20222f"/>`
  };
  const item = (k, p) => svg('0 0 120 150', ITEM[k](p));

  const house = (p, k) => [
    `<path d="M20 170V92l80-56 80 56v78z" fill="#efe6d6"/><path d="M8 98l92-66 92 66-10 12-82-58-82 58z" fill="${p.deep}"/><rect x="84" y="118" width="34" height="52" fill="${p.front}"/><path d="M40 108h28v28H40zM134 108h28v28h-28z" fill="#8fb0d0"/>`,
    `<rect x="24" y="56" width="152" height="114" fill="${p.accent}"/><path d="M24 56h152v12H24z" fill="${p.deep}"/><path d="M38 84h36v36H38zM84 84h36v36H84zM130 84h32v36h-32z" fill="#2a3350"/><path d="M38 132h124v38H38z" fill="#efe6d6"/>`,
    `<path d="M14 170V84h80v86z" fill="#efe6d6"/><path d="M6 86l48-34 48 34z" fill="${p.deep}"/><path d="M94 110h92v60H94z" fill="${p.front}"/><path d="M94 104h96v9H94z" fill="#2a3350"/><path d="M106 124h66v46h-66z" fill="#8fb0d0"/><path d="M139 124v46" stroke="#efe6d6" stroke-width="4"/><path d="M32 104h24v24H32z" fill="#8fb0d0"/>`
  ][k];

  /* ----- Building blocks ----- */
  const head = (h, t) => `<div class="dh"><h4>${h}</h4>${t ? `<p>${t}</p>` : ''}</div>`;
  const products = (id, h, list, cta) => `<section class="ds" data-id="${id}">${head(h)}<div class="d-prods">${list.map(([s, n]) => `<div>${s}<b>${n}</b><button type="button" data-add="${n}">${cta || 'Add to bag'}</button></div>`).join('')}</div></section>`;
  const rows = (id, h, list, cls) => `<section class="ds ${cls || ''}" data-id="${id}">${head(h)}<dl class="d-rows">${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;
  const gallery = (id, h, list) => `<section class="ds" data-id="${id}">${head(h)}<div class="d-gal">${list.map(([s, n]) => `<figure>${s}<figcaption>${n}</figcaption></figure>`).join('')}</div></section>`;
  const slots = (id, h, t, days, times, cta, cls) => `<section class="ds d-slots ${cls || ''}" data-id="${id}">${head(h, t)}<div class="d-pick"><div data-group="day">${days.map((d, i) => `<button type="button" aria-pressed="${i === 1}">${d}</button>`).join('')}</div><div data-group="time">${times.map((d, i) => `<button type="button" aria-pressed="${i === 0}">${d}</button>`).join('')}</div><button type="button" class="d-btn" data-book>${cta}</button><p class="d-say" role="status"></p></div></section>`;
  const quote = (id, h, t, kinds, cta) => `<section class="ds d-slots d-band" data-id="${id}">${head(h, t)}<div class="d-pick"><div data-group="job">${kinds.map((d, i) => `<button type="button" aria-pressed="${i === 0}">${d}</button>`).join('')}</div><button type="button" class="d-btn" data-quote>${cta}</button><p class="d-say" role="status"></p></div></section>`;

  const SITES = {
    build: (p, c) => ({ nav: [['Services', 'a'], ['Projects', 'b']], go: ['Get a quote', 'c'],
      hero: `<div class="d-hero h-build"><div><h3>Built right, from the ground up.</h3><p>New homes, extensions and renovations, with one team from first drawing to final key.</p><button type="button" class="d-btn" data-go="c">Get a quote</button></div>${svg('0 0 400 260', R.art('build', p))}</div>`,
      body: rows('a', 'What we build', [['New homes', 'From foundations to front door.'], ['Extensions', 'More room without moving.'], ['Renovations', 'Kitchens, bathrooms and whole floors.'], ['Shops and offices', 'Fit-outs planned around your opening day.']]) +
        gallery('b', 'Recent projects', [0, 1, 2].map((k) => [svg('0 20 200 150', house(p, k)), ['Family home', 'Corner office', 'Garden extension'][k]])) +
        quote('c', 'Tell us about your project', 'Choose the closest match to start.', ['New home', 'Extension', 'Renovation', 'Commercial'], 'Request a quote') }),
    home: (p) => ({ nav: [['Services', 'a'], ['Book', 'b']], go: ['Request a visit', 'b'],
      hero: `<div class="d-hero h-home"><div><h3>Home repairs, done properly.</h3><p>Tell us the problem and choose a time that suits you.</p><button type="button" class="d-btn" data-go="b">Request a visit</button></div>${svg('0 80 400 180', R.art('home', p))}</div>`,
      body: rows('a', 'What we fix', [['Leaks and taps', 'Dripping, burst or blocked.'], ['Heating', 'Boilers, radiators and hot water.'], ['Bathrooms', 'Repairs and full replacements.'], ['Drains', 'Cleared and checked.']]) +
        slots('b', 'Book a visit', 'Pick a day and a time.', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['Morning', 'Midday', 'Afternoon'], 'Request a visit', 'd-band') }),
    shop: (p) => ({ nav: [['New in', 'a'], ['Visit', 'b']], bag: true,
      hero: `<div class="d-hero h-shop"><h3>The new season is in.</h3><div class="h-rail">${['dress', 'shirt', 'coat', 'bag'].map((k) => item(k, p)).join('')}</div><button type="button" class="d-btn" data-go="a">Shop the collection</button></div>`,
      body: products('a', 'New in this week', [[item('dress', p), 'Linen dress'], [item('coat', p), 'Everyday coat'], [item('shirt', p), 'Work shirt'], [item('bag', p), 'Day bag']]) +
        rows('b', 'Come and try it on', [['Fittings', 'Bring a friend. We will bring the sizes.'], ['Repairs', 'Hems, buttons and small fixes in store.'], ['Gift wrapping', 'Ask at the till.']], 'd-band') }),
    makeup: (p) => ({ nav: [['Shades', 'a'], ['Routine', 'b']], bag: true,
      hero: `<div class="d-hero h-makeup"><div><h3>Find your shade.</h3><p>Soft colour that lasts through lunch. Try one on the page.</p><div class="d-shades" role="group" aria-label="Lipstick shade">${[['Cherry', '#b3202f'], ['Rosewood', '#a5525a'], ['Coral', '#e2654c'], ['Berry', '#7a1f3f'], ['Nude', '#bf7f68']].map(([n, c], i) => `<button type="button" data-shade="${c}" aria-pressed="${!i}" style="--s:${c}"><i></i>${n}</button>`).join('')}</div></div>${item('lipstick', p)}</div>`,
      body: products('a', 'Made to match', [[item('lipstick', p), 'Velvet lipstick'], [item('compact', p), 'Cream blush'], [item('polish', p), 'Nail colour'], [item('brush', p), 'Soft brush']]) +
        rows('b', 'A five-minute routine', [['Prep', 'Moisturise and let it settle.'], ['Colour', 'One shade for lips and cheeks.'], ['Finish', 'Blend with the soft brush.']], 'd-band') }),
    food: (p) => ({ nav: [['Menu', 'a'], ['Book', 'b']], go: ['Book a table', 'b'],
      hero: `<div class="d-hero h-food"><div class="h-plate">${svg('10 30 380 232', R.art('food', p))}</div><div><h3>Good coffee, warm kitchen.</h3><p>Breakfast until noon, cake until it runs out.</p><button type="button" class="d-btn" data-go="b">Book a table</button></div></div>`,
      body: `<section class="ds" data-id="a">${head('The menu')}<div class="d-tabs"><div data-group="menu">${['Breakfast', 'Lunch', 'Cake'].map((x, i) => `<button type="button" data-menu="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>${[[['Eggs on toast', 'Sourdough, herbs, butter'], ['Porridge', 'Pear, honey, toasted seeds'], ['Croissant', 'Plain or almond']], [['Soup of the day', 'With warm bread'], ['Roast vegetable sandwich', 'Peppers, soft cheese, basil'], ['Green salad', 'Beans, lemon, pumpkin seeds']], [['Lemon cake', 'Sharp icing'], ['Chocolate torte', 'No flour'], ['Apple slice', 'Warm, with cream']]].map((m, i) => `<dl class="d-rows" data-panel="${i}" ${i ? 'hidden' : ''}>${m.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`).join('')}</div></section>` +
        slots('b', 'Save me a table', 'Pick a day and a time.', ['Thu', 'Fri', 'Sat', 'Sun'], ['9:00', '11:30', '13:00', '15:30'], 'Book a table', 'd-band') }),
    pro: (p) => ({ nav: [['Services', 'a'], ['Book a call', 'b']], go: ['Book a call', 'b'],
      hero: `<div class="d-hero h-pro"><div><h3>Clear advice for growing businesses.</h3><p>Plain answers, good records and no surprises at the end of the year.</p><button type="button" class="d-btn" data-go="b">Book a first call</button></div>${svg('10 70 390 190', R.art('pro', p))}</div>`,
      body: rows('a', 'How we help', [['Accounts', 'Monthly books you can read.'], ['Tax', 'Prepared early and explained.'], ['Planning', 'Know what you can afford before you spend it.'], ['Starting up', 'The right structure from day one.']]) +
        slots('b', 'Book a first call', 'Choose a day and we will call you.', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ['9:30', '11:00', '14:00', '16:00'], 'Book a first call', 'd-band') }),
    beauty: (p) => ({ nav: [['Treatments', 'a'], ['Book', 'b']], go: ['Book', 'b'],
      hero: `<div class="d-hero h-beauty"><div class="h-arch">${svg('20 40 380 220', R.art('beauty', p))}</div><div><h3>An hour that’s all yours.</h3><p>Hair, skin and quiet, in a small studio.</p><button type="button" class="d-btn" data-go="b">Book a treatment</button></div></div>`,
      body: rows('a', 'Treatments', [['Cut and finish', '45 minutes'], ['Colour', '2 hours'], ['Facial', '60 minutes'], ['Massage', '60 or 90 minutes']]) +
        slots('b', 'Find a quiet hour', 'Pick a day and a time.', ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ['10:00', '11:30', '14:00', '17:00'], 'Book a treatment', 'd-band') }),
    fit: (p) => ({ nav: [['Classes', 'a'], ['Start', 'b']], go: ['Join a class', 'a'],
      hero: `<div class="d-hero h-fit"><div><h3>Stronger, one class at a time.</h3><p>Small groups, patient coaches and a plan you can keep.</p><button type="button" class="d-btn" data-go="a">See the timetable</button></div>${svg('10 60 385 200', R.art('fit', p))}</div>`,
      body: `<section class="ds" data-id="a">${head('This week’s classes')}<div class="d-table">${[['Mon', '7:00', 'Strength basics'], ['Tue', '18:30', 'Mobility'], ['Wed', '7:00', 'Kettlebells'], ['Thu', '18:30', 'Strength basics'], ['Sat', '9:00', 'Open gym']].map((r) => `<div><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span><button type="button" data-join aria-pressed="false">Join</button></div>`).join('')}</div></section>` +
        rows('b', 'Your first month', [['Meet a coach', 'Talk about goals and old injuries.'], ['Try three classes', 'See which ones you enjoy.'], ['Set a plan', 'Two or three sessions a week.']], 'd-band') })
  };

  R.demo = function (trade, name, paint, letter) {
    const p = R.PAINT[paint], l = R.LETTERS[letter], s = SITES[trade](p), n = esc(name);
    const logo = `${R.mark(trade, name, p, l, false)}<b>${n}</b>`;
    return `<div class="dm dm-${trade}" style="${R.vars(p, l, name)};--shade:#b3202f">
      <div class="d-nav"><span class="d-logo">${logo}</span><span class="d-links">${s.nav.filter(([, g]) => !s.go || g !== s.go[1]).map(([t, g]) => `<button type="button" data-go="${g}">${t}</button>`).join('')}</span>${s.bag ? '<span class="d-bag" role="status">Bag (<b>0</b>)</span>' : `<button type="button" class="d-btn" data-go="${s.go[1]}">${s.go[0]}</button>`}</div>
      ${s.hero}${s.body}
      <div class="d-foot"><span class="d-logo"><b>${n}</b></span><span>Your address, opening hours and social links go here.</span></div></div>`;
  };

  R.wireDemo = function (scroller) {
    scroller.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const dm = b.closest('.dm'), D = b.dataset;
      if (D.go) { const t = dm.querySelector(`[data-id="${D.go}"]`); scroller.scrollTo({ top: t.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 66, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      if (D.add) { const c = dm.querySelector('.d-bag b'); c.textContent = +c.textContent + 1; b.textContent = 'Added'; setTimeout(() => (b.textContent = 'Add to bag'), 1200); }
      if (D.shade) { dm.style.setProperty('--shade', D.shade); b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
      if ('join' in D) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Joined' : 'Join'; }
      const g = b.closest('[data-group]');
      if (g) { g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); const say = b.closest('.d-pick')?.querySelector('.d-say'); if (say) say.textContent = ''; if (D.menu) dm.querySelectorAll('[data-panel]').forEach((x) => (x.hidden = x.dataset.panel !== D.menu)); }
      if ('book' in D || 'quote' in D) { const picks = [...b.closest('.d-pick').querySelectorAll('[aria-pressed=true]')].map((x) => x.textContent).join(R.lang === 'ar' ? '، ' : ', '); b.closest('.d-pick').querySelector('.d-say').textContent = R.tr('book' in D ? 'Demo: “{p}” would now arrive in your inbox and calendar.' : 'Demo: “{p}” would now arrive in your inbox.', { p: picks }); }
    });
  };
})();
