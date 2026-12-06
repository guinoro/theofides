// Salmo do dia no YouTube: busca o salmo responsorial da data e escolhe o vídeo mais próximo do refrão.
// GET /api/salmo?data=AAAA-MM-DD  →  { data, referencia, refrao, video:{id,title,channel}|null, search }
const LITURGIA = 'https://liturgia.up.railway.app/v2/';

const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9/(). ]+/g, ' ').replace(/\s+/g, ' ').trim();
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza' }).format(new Date());

async function get(url, ms, headers = {}) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers });
    if (!res.ok) throw new Error('status ' + res.status);
    return res;
  } finally { clearTimeout(timer); }
}

async function psalmOf(date) {
  const [y, m, d] = date.split('-');
  const res = await get(`${LITURGIA}?dia=${d}&mes=${m}&ano=${y}`, 8000);
  const data = await res.json();
  const salmo = Array.isArray(data?.leituras?.salmo) ? data.leituras.salmo[0] : null;
  if (!salmo || typeof salmo.referencia !== 'string') throw new Error('sem salmo');
  return { referencia: salmo.referencia, refrao: String(salmo.refrao || '').trim(), liturgia: String(data.liturgia || '') };
}

function videosFrom(html) {
  const hit = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!hit) return [];
  const out = [];
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    const v = o.videoRenderer;
    if (v && v.videoId) {
      const len = String(v.lengthText?.simpleText || '');
      const parts = len.split(':').map(Number);
      const seconds = parts.reduce((a, b) => a * 60 + b, 0);
      out.push({ id: v.videoId, title: (v.title?.runs || []).map(r => r.text).join(''), channel: v.ownerText?.runs?.[0]?.text || '', seconds });
    }
    const l = o.lockupViewModel;
    if (l && l.contentId && l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') {
      const meta = l.metadata?.lockupMetadataViewModel;
      const rows = JSON.stringify(meta?.metadata || {});
      out.push({ id: l.contentId, title: meta?.title?.content || '', channel: (rows.match(/"content":"([^"]+)"/) || [])[1] || '', seconds: 0 });
    }
    Object.values(o).forEach(walk);
  })(JSON.parse(hit[1]));
  return out;
}

function pick(videos, number, refrao, date, liturgia = '') {
  const feast = norm(liturgia).split(' ').filter(w => w.length > 4 && !['domingo', 'semana', 'feira'].includes(w));
  const [, m, d] = date.split('-');
  const words = norm(refrao).split(' ').filter(w => w.length > 3);
  const dayMarks = [`${d}/${m}`, `${d}.${m}`, `${d}-${m}`];
  const scored = videos.map(v => {
    const t = norm(v.title);
    let score = 0;
    if (new RegExp(`(salmo|sl)[: ]*${number}\\b`).test(t) || t.includes(`${number}(`) || t.includes(`${number} (`)) score += 6;
    if (words.length) score += 10 * words.filter(w => t.includes(w)).length / words.length;
    if (dayMarks.some(x => t.includes(x))) score += 3;
    if (feast.length) score += 4 * feast.filter(w => t.includes(w)).length / feast.length;
    if (/evangelho|homilia|liturgia diaria completa|missa de hoje/.test(t)) score -= 8;
    if (!/salmo|sl /.test(t)) score -= 2;
    if (v.seconds > 20 * 60) score -= 6;
    if (/pocket ter[cç]o/i.test(v.channel)) score += 6; // mesmo canal do app Pocket Terço
    return { ...v, score };
  }).sort((a, b) => b.score - a.score);
  const best = scored[0];
  return best && best.score >= 7 ? { id: best.id, title: best.title, channel: best.channel } : null;
}

module.exports = async function handler(req, res) {
  const asked = String(req.query?.data || '');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : today();
  let referencia = '', refrao = '', liturgia = '', video = null;
  try {
    ({ referencia, refrao, liturgia } = await psalmOf(date));
  } catch { /* segue só com a data */ }
  const number = (referencia.match(/\d+/) || [''])[0];
  const query = number ? `salmo ${number} ${refrao}`.slice(0, 140) : `salmo responsorial ${date.split('-').reverse().slice(0, 2).join('/')}`;
  const search = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query);
  try {
    if (number) {
      const headers = { 'Accept-Language': 'pt-BR,pt;q=0.9', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' };
      // 1º: o vídeo do canal Pocket Terço (o mesmo que o app Pocket Terço mostra); 2º: o melhor vídeo geral.
      try {
        const pocketHtml = await (await get('https://www.youtube.com/results?hl=pt-BR&gl=BR&search_query=' + encodeURIComponent('Pocket Terço salmo ' + number + ' ' + refrao).slice(0, 400), 9000, headers)).text();
        const fromPocket = videosFrom(pocketHtml).filter(v => /pocket ter[cç]o/i.test(v.channel));
        video = pick(fromPocket, number, refrao, date, liturgia);
      } catch { /* segue para a busca geral */ }
      if (!video) {
        const html = await (await get(search + '&hl=pt-BR&gl=BR', 9000, headers)).text();
        video = pick(videosFrom(html), number, refrao, date, liturgia);
      }
    }
  } catch { /* sem vídeo: o app mostra o link de busca */ }
  res.setHeader('Cache-Control', video ? 'public, s-maxage=43200, stale-while-revalidate=86400' : 'public, s-maxage=900');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(200).send(JSON.stringify({ data: date, referencia, refrao, video, search }));
};
