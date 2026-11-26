// Imagem real do santo do dia: a imagem principal do artigo na Wikipédia em português (arquivo do Wikimedia Commons).
// GET /api/santo?nome=Santa%20Teresinha%20do%20Menino%20Jesus  →  { image:{src,width,height,file,page,article,title}|null }
const UA = 'TheofidesApp/1.0 (https://theofides.vercel.app; app catolico sem fins lucrativos)';
const STOP = new Set(['sao', 'santa', 'santo', 'santos', 'santas', 'beato', 'beata', 'beatos', 'bem', 'aventurado', 'aventurada', 'de', 'da', 'do', 'dos', 'das', 'e', 'solenidade', 'festa', 'memoria', 'martir', 'martires', 'papa', 'bispo', 'virgem', 'companheiros', 'apostolo', 'apostolos', 'nossa', 'senhora']);
const plain = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const PLACE = /^(paroquia|faculdade|universidade|instituto|igreja|catedral|basilica|capela|santuario|colegio|escola|hospital|mosteiro|convento|abadia|diocese|arquidiocese|ordem|congregacao|irmandade|festa|rua|praca|avenida|bairro|municipio|cidade|rio|ilha|serra|clube|estadio|filme|novela|livro)\b|\b(municipio|bairro|cidade|freguesia|distrito|localidade|clube|filme)\b/;
const RELIGIOUS = /\bsao\b|sant|beat|papa|bispo|martir|religios|padre|sacerdote|freira|monja|apostol|virgem|igreja|catolic|doutor|monge|frade|franciscan|dominican|jesuit|carmel|eremita|abade|abadessa|evangelista|profeta|arcanjo|maria|jesus|cristo|senhora|solenidade|festa/;

async function wiki(params) {
  const url = 'https://pt.wikipedia.org/w/api.php?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error('status ' + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}

async function find(name) {
  const query = name.replace(/^(Solenidade|Festa|Memória)\s+d[eao]s?\s+/i, '');
  const words = plain(name).split(' ').filter(w => w.length > 2 && !STOP.has(w));
  // 1) busca com títulos de redirecionamento ("Santa Teresinha" → "Teresa de Lisieux")
  const found = await wiki({ action: 'query', list: 'search', srsearch: query, srlimit: '8', srprop: 'redirecttitle|sectiontitle' });
  const titles = (found.query?.search || []).filter((r, i) => {
    const names = plain(r.title + ' ' + (r.redirecttitle || ''));
    const hits = words.filter(w => names.includes(w)).length;
    return !words.length || hits >= Math.min(2, words.length) || (i === 0 && hits >= 1);
  }).map(r => r.title);
  if (globalThis.__debug) globalThis.__debug.push({ results: (found.query?.search || []).map(r => [r.title, r.redirecttitle || '']), titles });
  if (!titles.length) return null;
  // 2) imagem e descrição dessas páginas, na ordem da busca
  const data = await wiki({ action: 'query', titles: titles.join('|'), prop: 'pageimages|description', piprop: 'thumbnail|name', pithumbsize: '900' });
  const byTitle = new Map((data.query?.pages || []).map(p => [p.title, p]));
  for (const t of titles) {
    const p = byTitle.get(t);
    if (!p?.thumbnail?.source || !p.pageimage || /\.svg$/i.test(p.pageimage)) continue;
    const title = plain(p.title), desc = plain(p.description);
    if (globalThis.__debug) globalThis.__debug.push([p.title, p.description, !!p.thumbnail]);
    if (!RELIGIOUS.test(title + ' ' + (desc || plain(name)))) continue;
    if (PLACE.test(title) || PLACE.test(desc)) continue;
    return {
      src: p.thumbnail.source, width: p.thumbnail.width, height: p.thumbnail.height, file: p.pageimage,
      page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p.pageimage),
      article: 'https://pt.wikipedia.org/wiki/' + encodeURIComponent(p.title.replace(/ /g, '_')), title: p.title,
    };
  }
  return null;
}

module.exports = async function handler(req, res) {
  const name = String(req.query?.nome || '').slice(0, 120).trim();
  let image = null, ok = true;
  if (req.query?.debug) globalThis.__debug = [];
  if (name) { try { image = await find(name); } catch (e) { ok = false; if (globalThis.__debug) globalThis.__debug.push(String(e)); } }
  const debug = globalThis.__debug; globalThis.__debug = null;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', debug ? 'no-store' : ok ? 'public, s-maxage=2592000, stale-while-revalidate=604800' : 'public, s-maxage=600');
  res.status(200).send(JSON.stringify(debug ? { nome: name, image, debug } : { nome: name, image }));
};
