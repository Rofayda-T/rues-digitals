/* Rue's Digitals: everything that gets drawn.
   Each function returns SVG or HTML text. No state lives here. */
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Paint colours a visitor can choose. front = shopfront, ink = lettering on it,
     tint = pale background, accent = small highlights */
  const PAINT = {
    blue:  { label: 'Enamel blue',  front: '#1f4a99', ink: '#ffffff', tint: '#e4edf8', accent: '#ffc55c', deep: '#16356f' },
    brick: { label: 'Brick red',    front: '#a93f35', ink: '#fff6ec', tint: '#f8e9e3', accent: '#f0b255', deep: '#7c2b24' },
    green: { label: 'Bottle green', front: '#1f5a49', ink: '#f6f5e6', tint: '#e3efe8', accent: '#f2b84b', deep: '#143f33' },
    ochre: { label: 'Ochre',        front: '#e2a02c', ink: '#1b2440', tint: '#fbf0d9', accent: '#8fc1ea', deep: '#a96f10' },
    slate: { label: 'Slate',        front: '#26304a', ink: '#f3f6fb', tint: '#e8ebf1', accent: '#e98a5b', deep: '#161d30' }
  };

  const LETTERS = {
    poster: { label: 'Poster',  css: "'Abril Fatface', Rakkas, Georgia, serif", weight: 400 },
    script: { label: 'Script',  css: "'Oleo Script', 'Aref Ruqaa', cursive", weight: 400 },
    block:  { label: 'Block',   css: "'Archivo Black', Lalezar, Arial Black, sans-serif", weight: 400 },
    modern: { label: 'Modern',  css: "'Bricolage Grotesque', 'IBM Plex Sans Arabic', Arial, sans-serif", weight: 700 }
  };

  const TRADES = {
    build:  { label: 'Construction', post: 'Built to last.', enquiry: 'Can you quote for an extension?', event: 'Site visit' },
    home:   { label: 'Home services', post: 'Need a hand at home?', enquiry: 'Kitchen tap is dripping', event: 'Home visit' },
    shop:   { label: 'Clothing brand', post: 'New in. Come and see.', enquiry: 'Is the linen dress in stock?', event: 'Item held in store' },
    makeup: { label: 'Makeup brand', post: 'Find your shade.', enquiry: 'Which shade suits warm skin?', event: 'Shade consultation' },
    food:   { label: 'Café or restaurant', post: 'The oven is on.', enquiry: 'Table for four on Friday?', event: 'Table for four' },
    beauty: { label: 'Salon or spa', post: 'Take the hour.', enquiry: 'Any space on Thursday?', event: 'Treatment' },
    fit:    { label: 'Gym or fitness', post: 'Start this week.', enquiry: 'Can beginners join?', event: 'First class' },
    pro:    { label: 'Professional services', post: 'Let’s talk it through.', enquiry: 'Can you help with our accounts?', event: 'First call' }
  };

  /* ---------- Trade still lifes. Box 400 x 260, everything stands on y=260 ---------- */
  function art(trade, p) {
    const a = p.front, d = p.deep, t = '#fdf7ea', c = p.accent, k = '#2a3350', m = '#9fb0c6', ml = '#cfd9e6';
    const items = {
      build: `
        <path d="M44 260V22M66 260V22" stroke="${c}" stroke-width="6"/><path d="M44 250l22-26-22-26 22-26-22-26 22-26-22-26 22-26-22-26" fill="none" stroke="${c}" stroke-width="4"/>
        <path d="M8 34h250M8 20h250M55 2L8 20M55 2l203 18M55 2v20" fill="none" stroke="${c}" stroke-width="5"/><rect x="4" y="34" width="34" height="24" fill="${k}"/><path d="M214 34v44" stroke="${k}" stroke-width="3"/><path d="M186 78h56v14h-56z" fill="${m}"/>
        <path d="M120 260V126h180v134" fill="${a}"/><path d="M120 126h180v10H120zM120 190h180v9H120z" fill="${d}"/><path d="M134 146h36v36h-36zM192 146h36v36h-36zM250 146h36v36h-36zM134 208h36v52h-36z" fill="${ml}"/><path d="M192 208h94v36h-94z" fill="${ml}"/>
        <path d="M126 126V98M180 126V98M236 126V98M294 126V98" stroke="${k}" stroke-width="6"/>
        <path d="M318 250a34 34 0 0 1 68 0z" fill="${c}"/><path d="M345 217h14v33h-14z" fill="${t}"/><rect x="308" y="248" width="88" height="12" rx="6" fill="${c}"/>`,
      makeup: `
        <path d="M44 150V78c0-16 34-36 48-32v104z" fill="${a}"/><rect x="38" y="146" width="60" height="32" fill="#e8c987"/><rect x="32" y="174" width="72" height="86" rx="4" fill="${k}"/>
        <circle cx="196" cy="142" r="58" fill="${k}"/><circle cx="196" cy="142" r="48" fill="${ml}"/><path d="M164 152a36 36 0 0 1 32-44" fill="none" stroke="#fff" stroke-width="8"/><ellipse cx="196" cy="232" rx="70" ry="28" fill="${k}"/><ellipse cx="196" cy="227" rx="58" ry="19" fill="${a}"/>
        <path d="M296 100c-10-40 14-66 28-66s38 26 28 66z" fill="${c}"/><rect x="302" y="98" width="44" height="34" fill="#e8c987"/><path d="M308 132h32l-8 128h-16z" fill="${k}"/>`,
      fit: `
        <path d="M58 170c-14-60 8-84 38-84s52 24 38 84" fill="none" stroke="${k}" stroke-width="16"/><circle cx="96" cy="204" r="56" fill="${a}"/><path d="M96 148a56 56 0 0 1 0 112z" fill="${d}"/><circle cx="96" cy="206" r="22" fill="${t}"/>
        <path d="M196 222h140" stroke="${m}" stroke-width="14"/><rect x="180" y="186" width="24" height="74" rx="5" fill="${k}"/><rect x="208" y="196" width="16" height="54" rx="4" fill="${c}"/><rect x="330" y="186" width="24" height="74" rx="5" fill="${k}"/><rect x="310" y="196" width="16" height="54" rx="4" fill="${c}"/>
        <rect x="246" y="96" width="44" height="106" rx="9" fill="${a}"/><rect x="252" y="76" width="32" height="24" rx="4" fill="${k}"/><path d="M246 130h44v30h-44z" fill="${t}"/>`,
      home: `
        <rect x="20" y="176" width="140" height="84" rx="8" fill="${a}"/><rect x="20" y="176" width="140" height="22" rx="8" fill="${d}"/>
        <path d="M62 176v-18a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v18" fill="none" stroke="${k}" stroke-width="9"/>
        <rect x="80" y="190" width="20" height="16" rx="3" fill="${c}"/>
        <path d="M196 260v-92a44 44 0 0 1 88 0v14h-28v-12a16 16 0 0 0-32 0v90z" fill="${ml}"/><path d="M212 260v-92a28 28 0 0 1 28-30 44 44 0 0 0-44 30v92z" fill="${m}"/>
        <rect x="184" y="246" width="56" height="14" rx="4" fill="${m}"/><rect x="222" y="108" width="36" height="12" rx="6" fill="${m}"/><rect x="235" y="112" width="10" height="16" fill="${m}"/>
        <path d="M270 194c8 12 12 17 12 23a12 12 0 0 1-24 0c0-6 4-11 12-23z" fill="#6fb0e0"/>
        <path d="M322 260l22-108a27 27 0 1 1 27 5l-22 103z" fill="${c}"/><path d="M344 110l12 26 18-4 4-28z" fill="${t}"/>`,
      shop: `
        <path d="M24 260V52h250v208" fill="none" stroke="${k}" stroke-width="7"/>
        <path d="M66 58l-14 22 18 12-26 110h84l-26-110 18-12-14-22-12 10h-16z" fill="${a}"/><path d="M86 92l-6 110h48l-26-110z" fill="${d}"/>
        <path d="M150 58l-22 24 6 82h64l6-82-22-24-10 12h-12z" fill="${t}"/><path d="M166 70v94M150 100h12M170 100h14" stroke="${m}" stroke-width="4"/>
        <path d="M222 58l-14 20 8 96h44l8-96-14-20-10 9h-12z" fill="${c}"/>
        <path d="M312 190v-24a26 26 0 0 1 52 0v24" fill="none" stroke="${d}" stroke-width="8"/><path d="M290 186h96l8 74H282z" fill="${a}"/><circle cx="338" cy="210" r="8" fill="${c}"/>
        <path d="M44 260v-14h60l14 14z" fill="${d}"/><path d="M128 260v-14h46l14 14z" fill="${d}"/>`,
      food: `
        <ellipse cx="116" cy="154" rx="94" ry="12" fill="${ml}"/><path d="M108 162h16l8 86h-32z" fill="${m}"/><ellipse cx="116" cy="252" rx="46" ry="8" fill="${m}"/>
        <path d="M48 150V98a68 22 0 0 1 136 0v52a68 14 0 0 1-136 0z" fill="${t}"/><path d="M48 98a68 22 0 0 1 136 0c0 26-14 8-22 22s-18-4-28 6-22-8-34 2-22-12-30-6-22 0-22-24z" fill="${a}"/>
        <circle cx="116" cy="72" r="12" fill="${c}"/>
        <path d="M238 176h104v36a48 48 0 0 1-104 0z" fill="${a}"/><path d="M340 184h12a19 19 0 0 1 0 38h-14" fill="none" stroke="${a}" stroke-width="10"/><ellipse cx="290" cy="176" rx="52" ry="10" fill="${d}"/><ellipse cx="290" cy="254" rx="72" ry="7" fill="${ml}"/>
        <g class="steam" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".75"><path d="M274 154c-10-14 10-20 0-38"/><path d="M304 154c-10-14 10-20 0-38"/></g>`,
      pro: `
        <rect x="30" y="236" width="116" height="24" rx="3" fill="${a}"/><rect x="40" y="212" width="98" height="24" rx="3" fill="${c}"/><rect x="34" y="190" width="108" height="22" rx="3" fill="${d}"/>
        <rect x="172" y="84" width="112" height="150" rx="4" fill="${t}"/><path d="M192 112h52M192 128h72" stroke="${m}" stroke-width="6"/><rect x="192" y="186" width="16" height="30" fill="${a}"/><rect x="216" y="168" width="16" height="48" fill="${a}"/><rect x="240" y="148" width="16" height="68" fill="${c}"/><path d="M196 260l32-26 32 26z" fill="${k}"/>
        <path d="M356 254l-34-82 34-62" fill="none" stroke="${k}" stroke-width="7" stroke-linejoin="round"/><path d="M344 80l44 26-34 40-46-28z" fill="${a}"/><rect x="326" y="250" width="60" height="10" rx="5" fill="${k}"/>`,
      beauty: `
        <circle cx="116" cy="134" r="82" fill="${a}"/><circle cx="116" cy="134" r="68" fill="${ml}"/><path d="M70 172a68 68 0 0 1 58-104" fill="none" stroke="#ffffff" stroke-width="8" opacity=".7"/><path d="M84 260l14-46h36l14 46z" fill="${d}"/>
        <rect x="222" y="146" width="48" height="114" rx="8" fill="${t}"/><rect x="236" y="120" width="20" height="28" fill="${k}"/><rect x="222" y="180" width="48" height="42" fill="${a}"/>
        <rect x="282" y="186" width="42" height="74" rx="8" fill="${c}"/><rect x="292" y="170" width="22" height="18" rx="3" fill="${k}"/>
        <path d="M360 214c-30-36-22-74-14-92 14 26 20 56 14 92zm0 0c4-44 20-62 36-72 2 34-10 58-36 72z" fill="#3d7d63"/><path d="M336 212h50l-7 48h-36z" fill="${d}"/>`
    };
    return items[trade] || items.shop;
  }

  /* ---------- One building. Origin: left edge, pavement level. 300 wide ---------- */
  const WARM = '#ffd48a';

  function frenchWindow(x, y, w, h, lit, shutter) {
    const s = shutter ? `<rect x="${x - 15}" y="${y}" width="13" height="${h}" fill="${shutter}"/><rect x="${x + w + 2}" y="${y}" width="13" height="${h}" fill="${shutter}"/>
      <path d="M${x - 13} ${y + 10}h9m-9 10h9m-9 10h9m-9 10h9m-9 10h9m-9 10h9M${x + w + 4} ${y + 10}h9m-9 10h9m-9 10h9m-9 10h9m-9 10h9m-9 10h9" stroke="#1c284733" stroke-width="2"/>` : '';
    return `${s}<rect x="${x - 3}" y="${y - 4}" width="${w + 6}" height="${h + 4}" fill="#dfe3ee"/><rect class="${lit ? 'pane-lit' : 'pane'}" x="${x}" y="${y}" width="${w}" height="${h}"/>
      ${lit ? `<path d="M${x} ${y}h11c0 30-3 48-11 60zM${x + w} ${y}h-11c0 30 3 48 11 60z" fill="#fff1cf" opacity=".85"/>` : `<path d="M${x} ${y + h * .55}L${x + w} ${y + h * .1}v14L${x} ${y + h * .8}z" fill="#ffffff" opacity=".07"/>`}
      <path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * .34}h${w}M${x} ${y + h * .67}h${w}" stroke="#dfe3ee" stroke-width="2.5"/>`;
  }

  function railing(x, y, w) {
    let bars = '';
    for (let i = x + 5; i < x + w; i += 7) bars += `M${i} ${y}v18`;
    return `<path d="${bars}" stroke="#1b2645" stroke-width="1.6"/><path d="M${x} ${y}h${w}M${x} ${y + 18}h${w}" stroke="#1b2645" stroke-width="3"/><rect x="${x - 3}" y="${y + 19}" width="${w + 6}" height="5" fill="#c3cade"/>`;
  }

  function upper(o) {
    const floors = o.floors || 1, top = -190 - floors * 140;
    let g = `<rect x="0" y="${top}" width="300" height="${-top}" fill="${o.wall}"/>`;
    g += `<path d="M0 ${top}h16v${-top}H0z" fill="#ffffff" opacity=".12"/><path d="M286 ${top}h14v${-top}h-14z" fill="#16224a" opacity=".16"/>`;
    const lit = o.windows || [1, 0, 1, 0, 1, 0];
    for (let f = 0; f < floors; f++) {
      const y = -190 - (f + 1) * 140 + 26;
      [40, 128, 216].forEach((x, i) => { g += frenchWindow(x, y, 44, 90, lit[f * 3 + i], o.shutter); });
      if (o.balcony && f === 0) g += railing(22, y + 72, 256);
      else [40, 128, 216].forEach((x) => { g += railing(x - 5, y + 74, 54); });
      if (f) g += `<rect x="0" y="${-190 - f * 140 - 6}" width="300" height="7" fill="#e4e7f0" opacity=".55"/>`;
    }
    // mansard roof
    const r = top;
    g += `<rect x="20" y="${r - 122}" width="38" height="60" fill="${o.wall}"/><rect x="16" y="${r - 126}" width="46" height="7" fill="#55607f"/><path d="M24 ${r - 126}v-13h10v13zM42 ${r - 126}v-13h10v13z" fill="#a4553f"/>
      <path d="M-3 ${r}L14 ${r - 84}H286L303 ${r}z" fill="${o.roof}"/><path d="M240 ${r - 84}h46L303 ${r}h-46z" fill="#101a38" opacity=".18"/>
      <path d="M30 ${r - 84}L18 ${r}M150 ${r - 84}V${r}M270 ${r - 84}L282 ${r}" stroke="#ffffff" stroke-opacity=".1" stroke-width="2"/>
      <rect x="10" y="${r - 90}" width="280" height="7" fill="#26325a"/>`;
    [62, 192].forEach((x, i) => {
      g += `<path d="M${x - 6} ${r - 50}a29 20 0 0 1 58 0z" fill="#dfe3ee"/><rect x="${x - 3}" y="${r - 52}" width="52" height="46" fill="#dfe3ee"/><rect class="${o.attic && o.attic[i] ? 'pane-lit' : 'pane'}" x="${x + 3}" y="${r - 47}" width="40" height="41"/><path d="M${x + 23} ${r - 47}v41M${x + 3} ${r - 27}h40" stroke="#dfe3ee" stroke-width="2.5"/>`;
    });
    g += `<rect x="-5" y="${r - 5}" width="310" height="9" fill="#e4e7f0"/><rect x="-1" y="${r + 4}" width="302" height="5" fill="#16224a" opacity=".22"/>`;
    return g;
  }

  function scallops(x, y, w, n) {
    const s = w / n; let d = `M${x} ${y}h${w}`;
    for (let i = n; i > 0; i--) d += `a${s / 2} ${s / 2 + 1} 0 0 1 ${-s} 0`;
    return d + 'z';
  }

  function awning(x, w) {
    const n = 8, s = w / n; let g = `<path d="M${x} -146h${w}l8 34h${-(w + 16)}z" fill="var(--f)"/>`;
    for (let i = 1; i < n; i += 2) {
      const l = x + i * s, k = (i / n) * 16 - 8, k2 = ((i + 1) / n) * 16 - 8;
      g += `<path d="M${l} -146h${s}L${l + s + k2} -112H${l + k}z" fill="#fff8ea"/>`;
    }
    const sw = (w + 16) / n;
    for (let i = 0; i < n; i++) g += `<path d="M${x - 8 + i * sw} -113h${sw}v7a${sw / 2} ${sw / 2} 0 0 1 ${-sw} 0z" fill="${i % 2 ? '#fff8ea' : 'var(--f)'}"/>`;
    return g;
  }

  /* o: id, trade, paint, letter, name, oldName, wall, roof, shutter, floors, windows */
  function shop(o) {
    const p = PAINT[o.paint], l = LETTERS[o.letter];
    return `<g class="shop ${o.cls || ''}" data-shop="${o.id}" transform="translate(${o.x || 0} 0)" style="--fnew:${p.front};--inew:${p.ink};--dnew:${p.deep}">
      <g class="part-upper">${upper(o)}</g>
      <g class="part-front">
        <path class="pool" d="M14 0h272l46 34H-32z" fill="url(#pool)"/>
        <rect class="paint" x="4" y="-190" width="292" height="190"/>
        <rect x="4" y="-190" width="292" height="190" fill="url(#frontshade)"/>
        <rect class="paint-deep" x="16" y="-30" width="178" height="22"/><rect class="paint-deep" x="4" y="-8" width="292" height="8"/>
        <rect x="20" y="-142" width="170" height="108" fill="#e9edf5"/><rect class="pane" x="25" y="-138" width="160" height="100"/>
        <g class="inside"><rect x="25" y="-138" width="160" height="100" fill="url(#warm)"/>
          <path d="M66 -138v22M144 -138v22" stroke="#6b4a1f" stroke-width="2"/><path d="M56 -108l10-10 10 10zM134 -108l10-10 10 10z" fill="#7a4d16"/>
          <g class="display" transform="translate(37 -127) scale(.34)">${art(o.trade, p)}</g></g>
        <path class="glare" d="M25 -70L104 -138h26L25 -46zM60 -38L176 -138h9v12L84 -38z" fill="#ffffff" opacity=".12"/>
        <path d="M105 -138v100" stroke="#e9edf5" stroke-width="3"/>
        <rect x="210" y="-142" width="70" height="142" fill="#e9edf5"/><rect class="paint-deep" x="215" y="-137" width="60" height="137"/>
        <rect class="pane" x="223" y="-129" width="44" height="80"/><rect class="inside" x="223" y="-129" width="44" height="80" fill="url(#warm)"/>
        <circle cx="265" cy="-38" r="3.4" fill="#f3d490"/>
        <g class="closed"><rect x="229" y="-106" width="32" height="15" fill="#f2f2ee"/><text x="245" y="-95" text-anchor="middle" font-size="8.5" font-family="Arial" fill="#444c62">Closed</text></g>
        <g class="open"><path d="M236 -112l9-9 9 9" stroke="#5e4518" fill="none"/><rect x="227" y="-112" width="36" height="17" rx="2" fill="#fffaf0"/><text x="245" y="-100" text-anchor="middle" font-size="10" font-weight="700" fill="#1f4a99" font-family="'Bricolage Grotesque',Arial">Open</text></g>
        <g class="awn">${awning(16, 178)}</g>
        <rect class="paint-deep" x="0" y="-194" width="300" height="48"/><rect class="paint" x="4" y="-190" width="292" height="40"/>
        <g class="sign-old"><rect x="40" y="-186" width="220" height="31" fill="#d7d9da" transform="rotate(${o.tilt || -1.6} 150 -170)"/><text class="fit" data-w="200" data-size="19" x="150" y="-164" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" fill="#747a85" transform="rotate(${o.tilt || -1.6} 150 -170)">${esc(o.oldName || o.name)}</text></g>
        <g class="sign-new"><text class="fit sign-text" data-w="266" data-size="29" x="150" y="-160" text-anchor="middle" style="font-family:${l.css};font-weight:${l.weight}">${esc(o.name)}</text></g>
        ${o.pots === false ? '' : `<g class="pots"><path d="M194 0l-3-20h20l-3 20z" fill="#b2624a"/><circle cx="201" cy="-31" r="14" fill="#2f6b52"/><circle cx="196" cy="-36" r="3.6" fill="#f3d490"/><circle cx="206" cy="-29" r="3.6" fill="#f3d490"/></g>`}
      </g></g>`;
  }

  function neighbour(x, wall, roof, shutter, floors, windows) {
    return `<g transform="translate(${x} 0)">${upper({ floors, wall, roof, shutter, windows, attic: [0, 1] })}
      <rect x="0" y="-190" width="300" height="190" fill="#16224a" opacity=".1"/><rect x="0" y="-196" width="300" height="7" fill="#e4e7f0" opacity=".6"/>
      ${frenchWindow(40, -136, 44, 100, 0, shutter)}${frenchWindow(216, -136, 44, 100, 1, shutter)}
      <path d="M118 0v-112a32 30 0 0 1 64 0V0z" fill="#dfe3ee"/><path d="M124 0v-110a26 25 0 0 1 52 0V0z" fill="#2c3b69"/><path d="M150 0v-134M124 -104h52" stroke="#1b2645" stroke-width="2"/><circle cx="156" cy="-54" r="3" fill="#f3d490"/></g>`;
  }

  function lamp(x) {
    return `<g transform="translate(${x} 18)"><circle class="halo" cx="0" cy="-206" r="86" fill="url(#halo)"/><path d="M-10 0h20l-4-20h-12z" fill="#141d3a"/><path d="M0 -14v-160" stroke="#141d3a" stroke-width="6"/><path d="M-16 -160h32" stroke="#141d3a" stroke-width="4"/>
      <path d="M-13 -216h26l-6 40H-7z" fill="#ffe3a8"/><path d="M-13 -216h26l-6 40H-7zM0 -216v40" fill="none" stroke="#141d3a" stroke-width="3"/><path d="M-17 -216h34L0 -234z" fill="#141d3a"/></g>`;
  }

  const DEFS = `<defs>
    <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffc165"/></linearGradient>
    <linearGradient id="frontshade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1431" stop-opacity=".2"/></linearGradient>
    <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd48a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffdf9e" stop-opacity=".6"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></radialGradient></defs>`;

  function ground(w) {
    let slabs = '', stones = '';
    for (let x = 0; x < w; x += 75) slabs += `M${x} 0l-14 34`;
    for (let r = 0; r < 5; r++) for (let x = (r % 2) * 22; x < w; x += 44) stones += `M${x + 4} ${52 + r * 17}h34`;
    return `<rect x="0" y="0" width="${w}" height="36" fill="#7583a8"/><path d="${slabs}" stroke="#5f6d94" stroke-width="2"/><rect x="0" y="34" width="${w}" height="9" fill="#a9b4cf"/><rect x="0" y="43" width="${w}" height="140" fill="#27345c"/><path d="${stones}" stroke="#36446f" stroke-width="7" stroke-linecap="round"/>`;
  }

  /* The four sample customers, plus the visitor's own shop in the middle */
  const SHOPS = [
    { id: 'home', trade: 'home', name: 'Dale & Sons', oldName: 'DALE PLUMBING', paint: 'ochre', letter: 'block', floors: 2, wall: '#aeb5ca', roof: '#3d4a72', shutter: '#6b7b9f', windows: [1, 0, 0, 0, 1, 1], attic: [1, 0], tilt: 2 },
    { id: 'boutique', trade: 'shop', name: 'Maison Odette', oldName: 'Odettes Clothing', paint: 'brick', letter: 'poster', floors: 1, wall: '#c9bfc4', roof: '#465379', shutter: '#8a7f92', windows: [0, 1, 1], balcony: true, attic: [0, 0] },
    { id: 'yours', trade: 'shop', name: 'Your name here', paint: 'blue', letter: 'modern', floors: 1, wall: '#d6d3d2', roof: '#36436c', shutter: '#5f79a8', windows: [1, 0, 1], attic: [0, 1] },
    { id: 'cafe', trade: 'food', name: 'Café Miro', oldName: 'MIRO COFFEE + FOOD', paint: 'green', letter: 'script', floors: 1, wall: '#b9c1d2', roof: '#465379', shutter: '#71859f', windows: [1, 1, 0], balcony: true, attic: [1, 0], tilt: 1.4 },
    { id: 'advice', trade: 'pro', name: 'Hart & Lowe', oldName: 'H. LOWE ACCOUNTS', paint: 'slate', letter: 'poster', floors: 2, wall: '#c4bdc3', roof: '#3d4a72', shutter: '#7f8096', windows: [0, 1, 0, 1, 0, 0], attic: [0, 0], tilt: -2 }
  ];

  function street() {
    const w = 2700;
    let g = neighbour(0, '#a7afc6', '#3d4a72', '#66769b', 2, [0, 1, 0, 1, 0, 0]) + neighbour(300, '#bdb6c0', '#465379', '#847d92', 1, [1, 0, 0]);
    SHOPS.forEach((s, i) => { g += shop({ ...s, x: 600 + i * 300, cls: s.id === 'yours' ? 'on' : '' }); });
    g += neighbour(2100, '#b3bacd', '#465379', '#6b7b9f', 1, [0, 0, 1]) + neighbour(2400, '#bfb8c1', '#3d4a72', '#847d92', 2, [1, 0, 0, 0, 1, 0]);
    return `<svg width="${w}" height="860" viewBox="0 -700 ${w} 860" aria-hidden="true" focusable="false">${DEFS}${ground(w)}${g}
      ${[300, 900, 1200, 1500, 1800, 2400].map(lamp).join('')}
      <g class="cat" transform="translate(1530 0)"><path d="M2 14c-2-16 4-27 13-30l-1-9 6 5h6l6-5v10c1 7-3 11-7 12 5 6 6 12 5 17z" fill="#141d3a"/><path class="tail" d="M4 13c-14 2-18-8-14-16" fill="none" stroke="#141d3a" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="-14" r="1.4" fill="#ffd48a"/><circle cx="26" cy="-14" r="1.4" fill="#ffd48a"/></g>
      </svg>`;
  }

  /* A single building on its own, for later sections */
  function single(o, box) {
    return `<svg viewBox="${box || '-40 -470 380 530'}" role="img" aria-label="${esc(o.alt || 'Drawing of a small shop')}">${o.before || ''}${shop({ x: 0, ...o })}${o.after || ''}</svg>`;
  }

  /* ---------- Sample websites (HTML, scaled with container units) ---------- */
  function vars(p, l, n) {
    return `--f:${p.front};--i:${p.ink};--t:${p.tint};--a:${p.accent};--d:${p.deep};--lf:${l.css.replace(/"/g, "'")};--lw:${l.weight};--n:${Math.max(8, n.length)}`;
  }
  const pic = (t, p, box) => `<svg viewBox="${box || '0 0 400 262'}" aria-hidden="true">${art(t, p)}</svg>`;

  function oldSite(name) {
    const n = esc(name);
    return `<div class="ms ms-old" role="img" aria-label="${Rue.tr('Dated sample website for {n}', { n })}"><div class="old-top">${Rue.tr('Welcome to {n}!!', { n })}</div><div class="old-row"><div class="old-nav"><u>Home</u><u>About Us</u><u>Links</u><u>Guestbook</u></div><div class="old-main"><b>*** SITE UNDER CONSTRUCTION ***</b><p>We are a business serving the local area. Please call during office hours for information about our services and prices.</p><div class="old-img">image not found</div><p>Best viewed on a desktop computer</p></div></div></div>`;
  }

  function initials(name) {
    const w = name.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    if (/^[\u0600-\u06ff]/.test(w[0] || '')) return w[0].replace(/^ال(?=..)/, '')[0]; // Arabic letters join, so one is enough
    return ((w[0] || 'R')[0] + (w[1] ? w[1][0] : '')).toUpperCase();
  }

  function mark(trade, name, p, l, inverse) {
    const bg = inverse ? p.ink : p.front, fg = inverse ? p.front : p.ink;
    const shape = { build: '<path d="M50 4l42 24v46L50 98 8 74V28z"/>', makeup: '<circle cx="50" cy="50" r="46"/>', fit: '<path d="M24 8h70L76 92H6z"/>', home: '<path d="M50 6l42 34v54H8V40z"/>', shop: '<path d="M14 30h72l8 64H6zM32 30a18 18 0 0 1 36 0" />', food: '<circle cx="50" cy="50" r="45"/>', pro: '<path d="M10 8h80v50c0 22-20 32-40 38C30 90 10 80 10 58z"/>', beauty: '<path d="M50 4c30 0 40 26 40 50v40H10V54C10 30 20 4 50 4z"/>' }[trade];
    return `<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><g fill="${bg}">${shape}</g><text x="50" y="${trade === 'home' || trade === 'shop' ? 77 : 65}" text-anchor="middle" font-size="40" fill="${fg}" style="font-family:${l.css};font-weight:${l.weight}">${esc(initials(name))}</text></svg>`;
  }

  window.Rue = { esc, PAINT, LETTERS, TRADES, SHOPS, WARM, DEFS, art, pic, shop, street, single, oldSite, mark, vars, initials };
})();
