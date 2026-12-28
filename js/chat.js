/* Rue's Digitals: the assistant. Suggested questions are answered from the FAQ on this page and
   cost nothing. Typed questions go to api/chat.js, which asks the AI model. */
(function () {
  const R = window.Rue, tr = R.tr, $ = (s) => document.querySelector(s);
  const ask = $('#ask'), box = $('#chat'), log = $('#chat-log'), sug = $('#chat-sug'), form = $('#chat-form'), inp = $('#chat-in'), sendBtn = form.querySelector('button');
  const SUGGEST = [1, 3, 4, 2, 7]; // which FAQ questions to offer, counted from 0
  const HELLO = 'Hello! Ask about our packages, how we work or what your business might need.';
  let turns = [], busy = false;

  function bubble(role, text) {
    const d = document.createElement('div'); d.className = 'msg' + (role === 'user' ? ' me' : ''); d.dataset.raw = ''; d.dir = 'auto';
    const who = document.createElement('span'); who.className = 'vh'; who.textContent = tr(role === 'user' ? 'You said:' : 'Assistant said:') + ' ';
    d.append(who, text); log.append(d);
    // show the start of a long answer rather than its end
    log.scrollTop = role === 'user' ? log.scrollHeight : d.offsetTop - log.offsetTop - 60;
    return d;
  }
  const add = (role, content) => { turns.push({ role, content }); bubble(role, content); };

  function open() { box.hidden = false; ask.setAttribute('aria-expanded', 'true'); inp.focus({ preventScroll: true }); log.scrollTop = log.scrollHeight; }
  function close(back) { box.hidden = true; ask.setAttribute('aria-expanded', 'false'); if (back !== false) ask.focus({ preventScroll: true }); }
  ask.onclick = open; $('#chat-close').onclick = () => close();
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  $('#chat-human').onclick = () => {
    const q = turns.filter((t) => t.role === 'user').map((t) => '- ' + t.content);
    close(false); R.contact('Not sure yet', q.length ? `${tr('I asked the assistant about:')}\n${q.join('\n')}` : '');
  };

  const faq = [...document.querySelectorAll('.faq details')];
  SUGGEST.forEach((i) => {
    const q = faq[i] && faq[i].querySelector('summary').textContent; if (!q) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = q;
    b.onclick = () => { if (busy) return; add('user', q); add('assistant', faq[i].querySelector('p').textContent); };
    sug.append(b);
  });

  async function send(text) {
    busy = true; sendBtn.disabled = true; add('user', text);
    const wait = document.createElement('div'); wait.className = 'msg wait'; wait.innerHTML = `<span class="vh">${tr('Thinking')}</span><i></i><i></i><i></i>`; log.append(wait); log.scrollTop = log.scrollHeight;
    let reply = '', status = 0;
    try {
      // the server takes the last few turns, starting with a question
      let recent = turns.slice(-11); while (recent[0].role !== 'user') recent = recent.slice(1);
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: R.lang, messages: recent }), signal: AbortSignal.timeout(45000) });
      status = r.status; if (r.ok) reply = (await r.json()).reply || '';
    } catch {}
    wait.remove();
    if (reply) add('assistant', reply);
    else { turns.pop(); bubble('assistant', tr(status === 429 ? 'That is a lot of questions in a short time. Please wait a few minutes, or send us a message.' : 'I can’t answer typed questions right now. Pick one of the questions below, or send us a message and we will reply by email.')); }
    busy = false; sendBtn.disabled = false;
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); const t = inp.value.trim(); if (!t || busy) return inp.focus(); inp.value = ''; inp.style.height = ''; send(t); });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  inp.addEventListener('input', () => { inp.style.height = ''; inp.style.height = Math.min(120, inp.scrollHeight + 3) + 'px'; });

  R.chatLog = () => turns;
  bubble('assistant', tr(HELLO));
  if (R.kept && R.kept.chat) R.kept.chat.forEach((t) => add(t.role, t.content));
})();
