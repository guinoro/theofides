/* Junta os dados do aparelho com os da conta, item a item. Sem rede e sem tela, para poder ser testado sozinho.
   Compara três versões: a última sincronizada (base), a do aparelho e a da conta. Assim uma exclusão não volta. */
const prefs = {
  name:v => typeof v === 'string' && v.length <= 32,
  theme:v => ['auto', 'dia', 'noite'].includes(v),
  readScale:v => typeof v === 'number' && v >= .85 && v <= 1.4,
  haptics:v => typeof v === 'boolean',
  voiceMode:v => ['gravada', 'aparelho'].includes(v),
  voiceRate:v => typeof v === 'number' && v >= .5 && v <= 2
};
const isMap = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const day = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
const valid = {
  prefs:(k, v) => Object.hasOwn(prefs, k) && prefs[k](v),
  saved:(k, v) => k.length < 200 && isMap(v) && typeof v.title === 'string' && /^#[\w/-]+$/.test(v.href),
  marks:(k, v) => /^\w+\/\d+\/[\w-]+$/.test(k) && isMap(v) && typeof v.t === 'string' && Boolean(v.c || v.n),
  days:k => day(k),
  quaresma:k => /^\d{4}\/\d{1,2}$/.test(k)
};
export const sections = Object.keys(valid);
export const storeKeys = [...Object.keys(prefs), 'saved', 'marks', 'days', 'quaresma'].map(k => 'theofides.' + k);

/* Descarta o que não tem o formato esperado, venha de onde vier. */
export function clean(data) {
  return Object.fromEntries(sections.map(s => [s, Object.fromEntries(Object.entries(isMap(data?.[s]) ? data[s] : {}).filter(([k, v]) => valid[s](k, v)))]));
}
const text = v => v === undefined ? '' : JSON.stringify(v, isMap(v) ? Object.keys(v).sort() : undefined);
const same = (a, b) => text(a) === text(b);
const when = v => Number(v?.w ?? v?.when) || 0;

export function merge(base, local, remote) {
  const first = !base, b = clean(base), l = clean(local), r = clean(remote), out = clean({});
  for (const s of sections) for (const k of new Set([...Object.keys(l[s]), ...Object.keys(r[s])])) {
    const was = b[s][k], here = l[s][k], there = r[s][k];
    let v;
    if (same(here, there)) v = here;
    else if (same(here, was)) v = there;
    else if (same(there, was)) v = here;
    else if (here === undefined || there === undefined) v = here ?? there; /* um lado apagou e o outro editou: fica a edição */
    else if (s === 'prefs') v = first ? there : here; /* no primeiro acesso valem as preferências da conta */
    else v = when(there) > when(here) ? there : here;
    if (v !== undefined) out[s][k] = v;
  }
  return out;
}
export const equal = (a, b) => { const x = clean(a), y = clean(b); return sections.every(s => { const ks = Object.keys(x[s]); return ks.length === Object.keys(y[s]).length && ks.every(k => same(x[s][k], y[s][k])); }); };

export function readLocal(store) {
  const get = k => { try { return JSON.parse(store.getItem('theofides.' + k)) ?? undefined; } catch { return undefined; } };
  const saved = get('saved'), days = get('days'), lent = get('quaresma');
  return clean({
    prefs:Object.fromEntries(Object.keys(prefs).map(k => [k, get(k)])),
    saved:Object.fromEntries((Array.isArray(saved) ? saved : []).filter(v => v && typeof v.id === 'string').map(({id, title, href, when}) => [id, {title, href, when}])),
    marks:get('marks'),
    days:Object.fromEntries((Array.isArray(days) ? days : []).map(d => [d, 1])),
    quaresma:Object.fromEntries((Array.isArray(lent?.days) ? lent.days : []).map(n => [lent.year + '/' + n, 1]))
  });
}
/* Só grava o que mudou. Preferência que a conta não tem fica como está. */
export function writeLocal(store, data) {
  const now = clean(readLocal(store)), next = clean(data), put = (k, v) => store.setItem('theofides.' + k, JSON.stringify(v));
  for (const [k, v] of Object.entries(next.prefs)) if (!same(now.prefs[k], v)) put(k, v);
  const changed = s => !equal({[s]:now[s]}, {[s]:next[s]});
  if (changed('saved')) put('saved', Object.entries(next.saved).map(([id, v]) => ({id, ...v})).sort((a, b) => when(b) - when(a)));
  if (changed('marks')) put('marks', next.marks);
  if (changed('days')) put('days', Object.keys(next.days).sort().reverse().slice(0, 400));
  if (changed('quaresma')) {
    const all = Object.keys(next.quaresma).map(k => k.split('/').map(Number)), year = Math.max(0, ...all.map(x => x[0]));
    put('quaresma', {year, days:all.filter(x => x[0] === year).map(x => x[1]).sort((a, b) => a - b)});
  }
}
