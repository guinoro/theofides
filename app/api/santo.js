// Imagem real do santo do dia: a imagem principal do artigo na Wikipédia em português (arquivo do Wikimedia Commons).
// GET /api/santo?nome=Santa%20Teresinha%20do%20Menino%20Jesus  →  { image:{src,width,height,file,page,article,title}|null }
const UA = 'TheofidesApp/1.0 (https://theofides.vercel.app; app catolico sem fins lucrativos)';
const STOP = new Set(['sao', 'santa', 'santo', 'santos', 'santas', 'beato', 'beata', 'beatos', 'bem', 'aventurado', 'aventurada', 'de', 'da', 'do', 'dos', 'das', 'e', 'solenidade', 'festa', 'memoria', 'martir', 'martires', 'papa', 'bispo', 'virgem', 'companheiros', 'apostolo', 'apostolos', 'nossa', 'senhora']);
const plain = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const RELIGIOUS = /sant|beat|papa|bispo|martir|religios|padre|sacerdote|freira|monja|apostol|virgem|igreja|catolic|doutor|monge|frade|franciscan|dominican|jesuit|carmel|eremita|abade|abadessa|evangelista|profeta|arcanjo|maria|jesus|cristo|senhora|solenidade|festa/;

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
  const data = await wiki({ action: 'query', redirects: '1', generator: 'search', gsrlimit: '5', gsrsearch: query, prop: 'pageimages|description', piprop: 'thumbnail|name', pithumbsize: '900' });
  const pages = (data.query?.pages || []).sort((a, b) => a.index - b.index);
  for (const p of pages) {
    if (!p.thumbnail?.source || !p.pageimage || /\.svg$/i.test(p.pageimage)) continue;
    const title = plain(p.title), desc = plain(p.description);
    const hits = words.filter(w => title.includes(w)).length;
    if (words.length && hits < Math.min(2, words.length)) continue;
    if (!RELIGIOUS.test(title + ' ' + desc)) continue;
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
  if (name) { try { image = await find(name); } catch { ok = false; } }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, s-maxage=2592000, stale-while-revalidate=604800' : 'public, s-maxage=600');
  res.status(200).send(JSON.stringify({ nome: name, image }));
};
