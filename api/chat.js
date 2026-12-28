/* Rue's Digitals: answers questions typed into the assistant.
   Runs on Vercel, never in the visitor's browser, so the key stays private.
   Vercel settings it reads:
     ANTHROPIC_API_KEY  required. Without it the chat box offers the FAQ answers only.
     CHAT_MODEL         optional. Which Claude model answers. */
import { readFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.CHAT_MODEL || 'claude-opus-5-6';
const MAX_TURNS = 11, MAX_CHARS = 600, PER_IP = 15, WINDOW = 10 * 60 * 1000;

/* The assistant learns the packages and FAQ from the website's own files, so they never disagree */
const file = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
function knowledge() {
  const w = {}; new Function('window', file('js/packages.js'))(w);
  const packs = w.RuePackages.map((g) => `${g.tab}: ${g.intro}\n` + g.items.map((k) => `- ${k.name}${k.price ? ` (${k.price})` : ''}. ${k.who} Includes: ${k.list.join('; ')}.`).join('\n')).join('\n\n');
  const services = w.RueServices.map(([h, l]) => `${h}: ${l.join(', ')}`).join('\n');
  const faq = [...file('index.html').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/g)].map((m) => `Q: ${m[1]}\nA: ${m[2]}`).join('\n');
  return `<packages>\n${packs}\n</packages>\n\n<single_services>\n${services}\n</single_services>\n\n<faq>\n${faq}\n</faq>`;
}

const SYSTEM = `You are the assistant on the website of Rue’s Digitals, a small studio that makes websites, software, branding and creative work for small businesses. You talk with visitors who may become customers.

Your job is to answer questions about the studio and to help visitors work out which package or services suit them. When someone describes their business, suggest the closest package and say briefly why. Ask one short question if you need to know more.

Reply in the language the visitor writes in. In Arabic, use clear Modern Standard Arabic. Keep replies to about 60 words in everyday language, as plain text without Markdown, headings or links, because the chat box shows text exactly as you write it.

What you know about the studio is below. Visitors rely on what you say, so when something is not covered there, such as a price, a delivery date, a discount, a refund or a past client, say that you don’t have it and that the team will answer by email. The visitor can press “Send us a message” under this chat, or write to ruesdigitals@gmail.com. You cannot send messages, take bookings or payments, or agree to anything for the studio.

If a question has nothing to do with the studio, its services or getting a small business online, say kindly that you can only help with those. Do not ask for personal details, passwords or card numbers.

${knowledge()}`;

/* Slows down anyone sending many questions. Each server copy counts on its own,
   so the monthly spend limit in the Claude Console is the real safety net. */
const seen = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (seen.get(ip) || []).filter((t) => now - t < WINDOW);
  if (seen.size > 5000) seen.clear();
  if (list.length >= PER_IP) { seen.set(ip, list); return true; }
  list.push(now); seen.set(ip, list); return false;
}

function clean(body) {
  const m = body && body.messages;
  if (!Array.isArray(m) || !m.length || m.length > MAX_TURNS) return null;
  for (let i = 0; i < m.length; i++) {
    const t = m[i];
    if (!t || typeof t.content !== 'string' || !t.content.trim()) return null;
    if (t.role !== (i % 2 ? 'assistant' : 'user')) return null;
    if (t.content.length > (t.role === 'user' ? MAX_CHARS : 4000)) return null;
  }
  return m.length % 2 ? m.map(({ role, content }) => ({ role, content })) : null;
}

export default async function handler(req, res) {
  const say = (code, body) => { res.setHeader('Cache-Control', 'no-store'); res.status(code).json(body); };
  if (req.method !== 'POST') return say(405, { error: 'post_only' });
  let from = ''; try { from = new URL(req.headers.origin).host; } catch {}
  if (from !== req.headers.host) return say(403, { error: 'wrong_site' });
  if (!process.env.ANTHROPIC_API_KEY) return say(503, { error: 'not_set_up' });
  let messages = null; try { messages = clean(req.body); } catch {}
  if (!messages) return say(400, { error: 'bad_message' });
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown')) return say(429, { error: 'slow_down' });

  try {
    const client = new Anthropic({ timeout: 25000, maxRetries: 0 });
    const r = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages,
      // if the model declines a harmless question, another Claude model answers it
      ...(MODEL.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    });
    const reply = r.stop_reason === 'refusal' ? '' : r.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    return reply ? say(200, { reply }) : say(502, { error: 'no_answer' });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.error('Chat: the ANTHROPIC_API_KEY was not accepted.');
    else if (e instanceof Anthropic.RateLimitError) { console.error('Chat: rate or spend limit reached.'); return say(503, { error: 'busy' }); }
    else if (e instanceof Anthropic.APIError) console.error('Chat: API error', e.status, e.message);
    else console.error('Chat:', e);
    return say(502, { error: 'no_answer' });
  }
}
