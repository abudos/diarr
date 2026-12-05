require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
app.set('trust proxy', 1);

// Простое ограничение: не более 30 запросов к ИИ в 10 минут с одного адреса
const hits = new Map();
function limiter(req, res, next) {
  const now = Date.now(), ip = req.ip;
  const list = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (list.length >= 30) return res.status(429).json({ error: 'Слишком много запросов. Подождите несколько минут.' });
  list.push(now); hits.set(ip, list); next();
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 600000)) hits.delete(k); }, 600000).unref();
app.use(express.json({ limit: '100kb' }));
const { AsyncLocalStorage } = require('async_hooks');
const langStore = new AsyncLocalStorage();
app.use((req, res, next) => langStore.run(req.get('x-lang'), next));
const LANG_RULES = {
  kk: ' ВАЖНО: все тексты ответа пиши на казахском языке, даже если выше сказано иначе.',
  en: ' ВАЖНО: все тексты ответа пиши на английском языке, даже если выше сказано иначе.'
};
app.use(express.static(path.join(__dirname, 'public')));
app.use(['/api/route', '/api/place', '/api/chat', '/api/tips'], limiter);

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const FALLBACK = 'gemini-flash-latest';
const PORT = process.env.PORT || 3000;

async function askClaude(messages, system, maxTokens = 2500) {
  if (!KEY) throw new Error('На сервере не задан GEMINI_API_KEY.');
  let list = messages;
  while (list.length && list[0].role === 'assistant') list = list.slice(1);
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system + (LANG_RULES[langStore.getStore()] || '') }] },
    contents: list.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    generationConfig: { maxOutputTokens: maxTokens + 6000, ...(system === SYS_JSON ? { responseMimeType: 'application/json' } : {}) }
  });
  const call = model => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body
  });
  let r = await call(MODEL);
  if (r.status === 429 || r.status === 503) {
    await new Promise(ok => setTimeout(ok, 2000));
    r = await call(FALLBACK);
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d.error && d.error.message) || 'Ошибка API: ' + r.status);
  const parts = d.candidates?.[0]?.content?.parts || [];
  const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
  if (!text) throw new Error('ИИ не дал ответа, попробуйте ещё раз.');
  return text;
}
async function askJson(prompt, max) {
  for (let i = 0; i < 2; i++) {
    const t = await askClaude([{ role: 'user', content: prompt }], SYS_JSON, max);
    try { return parseJson(t); } catch (e) { if (i) throw e; }
  }
}
function parseJson(t) {
  const s = t.indexOf('{'), e = t.lastIndexOf('}');
  if (s < 0 || e < 0) throw new Error('ИИ вернул ответ в неверном формате, попробуйте ещё раз.');
  return JSON.parse(t.slice(s, e + 1));
}
const wrap = fn => async (req, res) => {
  try { res.json(await fn(req.body || {}, req.query)); }
  catch (e) { console.error(e.message); res.status(500).json({ error: e.message }); }
};
const str = (v, n = 300) => String(v == null ? '' : v).slice(0, n);

const SYS_JSON = 'Ты эксперт по туризму в Казахстане. Отвечай ТОЛЬКО валидным JSON без пояснений и markdown, на русском языке. Не выдумывай факты: если не уверен, так и пиши. Цены — примерные, в тенге. Ключи JSON не переводи, значения photoQuery пиши по-русски.';

app.post('/api/route', wrap(async b => {
  const budget = str(b.budget, 60), start = str(b.start, 100), time = str(b.time, 60);
  const interests = (Array.isArray(b.interests) ? b.interests : []).slice(0, 8).map(x => str(x, 40));
  if (!budget || !start || !time || !interests.length) throw new Error('Заполните все четыре вопроса.');
  const prompt = `Составь маршрут по Казахстану.
Бюджет: ${budget}. Старт: ${start}. Время: ${time}. Интересы: ${interests.join(', ')}.
Если время указано в часах — это короткая прогулка рядом со стартом (перед выездом/вылетом): только места пешком или на такси в пределах города, с запасом времени на возвращение.
Для 1 дня — один город и окрестности, для 7 дней — маршрут по нескольким регионам.
Учти транспорт, питание, проживание (если нужно), билеты. Стоимости — числа в тенге.
Пиши кратко: не более 4 остановок в день, note — одно предложение, до 3 советов и 2 альтернатив.
Верни JSON: {"title":str,"summary":str,"days":[{"label":str,"stops":[{"name":str,"photoQuery":str,"emoji":str,"note":str,"km":number,"travel":str}]}],"costs":[{"item":str,"amount":number}],"alternatives":[str],"tips":[str]}
"km" — расстояние от предыдущей точки, "travel" — время в пути, "photoQuery" — точное название места для поиска фото.`;
  return askJson(prompt, 4000);
}));

app.post('/api/place', wrap(async b => {
  const q = str(b.query, 120);
  if (!q) throw new Error('Введите название места.');
  const prompt = `Пользователь ищет место в Казахстане: «${q}».
Если такого места в Казахстане нет или это не туристический объект, верни {"found":false,"message":"пояснение и 2-3 похожих места"}.
Иначе верни {"found":true,"name":str,"location":str,"lat":number,"lon":number,"history":str,"facts":[str,str,str],"famous":str,"activities":[str],"howto":str,"cost":str}.
Координаты максимально точные. В "cost" — примерная цена в тенге или «информации нет, уточните на месте».`;
  return askJson(prompt, 2500);
}));

app.post('/api/chat', wrap(async b => {
  const msgs = (Array.isArray(b.messages) ? b.messages : [])
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-12).map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') throw new Error('Пустой вопрос.');
  const system = 'Ты ИИ-помощник по Казахстану: туризм, города, регионы, история, культура, кухня, природа, транспорт, отели, факты. Отвечай по-русски, понятно, грамотно и подробно. Если вопрос не про Казахстан — мягко верни к теме. Если не уверен в цене или расписании, скажи об этом.';
  return { text: await askClaude(msgs, system, 1500) };
}));

app.post('/api/tips', wrap(async b => {
  const prompt = `Гость идёт по плану: ${str(b.plan, 300)}; занято ${Number(b.used) || 0} из ${Number(b.limit) || 0} минут. Дай 2–3 коротких совета: как использовать время и успеть к отъезду. Только обычный текст, каждый совет с новой строки. Без JSON и markdown.`;
  let text = await askClaude([{ role: 'user', content: prompt }], 'Ты помощник туриста в Казахстане. Отвечай кратко, обычным текстом.', 500);
  try {
    const j = parseJson(text);
    if (Array.isArray(j.tips)) text = j.tips.map(t => '• ' + t).join('\n');
  } catch (e) { /* это уже обычный текст */ }
  return { text };
}));

// Фото из Википедии (ключ не нужен), с кэшем
const photoCache = new Map();
app.get('/api/photo', async (req, res) => {
  const q = str(req.query.q, 120);
  if (!q) return res.json({ url: null });
  if (photoCache.has(q)) return res.json({ url: photoCache.get(q) });
  let url = null;
  for (const lang of ['ru', 'en']) {
    try {
      const u = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' Казахстан')}&gsrlimit=3&prop=pageimages&piprop=thumbnail&pithumbsize=900&format=json`;
      const d = await (await fetch(u)).json();
      const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index);
      const hit = pages.find(p => p.thumbnail);
      if (hit) { url = hit.thumbnail.source; break; }
    } catch (e) { /* пробуем следующий язык */ }
  }
  photoCache.set(q, url);
  res.json({ url });
});

app.listen(PORT, '0.0.0.0', () => console.log('Сервер запущен: http://localhost:' + PORT));