/* Destaques e notas em versículos. Ficam só neste aparelho e entram na cópia de dados (chave theofides.marks).
   Formato: { "JHN/3/16": {c:cor, n:nota, t:texto, b:nome do livro, w:quando} } */
import {readStore, writeStore} from './shared.js';

const store = 'theofides.marks';
export const colors = [['ouro','Ouro'],['rosa','Rosa'],['verde','Verde'],['azul','Azul']];
const known = new Set(colors.map(c => c[0]));

export function readMarks() {
  const all = readStore(store, {});
  return all && typeof all === 'object' && !Array.isArray(all) ? all : {};
}
export const markId = (book, chapter, label) => `${book}/${chapter}/${label}`;

/* verses: [{id, text, bookName}]. patch: {c} ou {n}. Marca sem cor e sem nota deixa de existir. */
export function updateMarks(verses, patch) {
  const all = readMarks();
  const now = Date.now();
  for (const v of verses) {
    const next = {...all[v.id], ...patch, t:v.text, b:v.bookName, w:now};
    if (!known.has(next.c)) delete next.c;
    if (!next.n) delete next.n;
    if (next.c || next.n) all[v.id] = next;
    else delete all[v.id];
  }
  return writeStore(store, all);
}
export function removeMarks(ids) {
  const all = readMarks();
  ids.forEach(id => delete all[id]);
  return writeStore(store, all);
}

/* O texto da edição traz espaços antes da pontuação em alguns versículos. */
export const tidy = text => String(text).replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').trim();

/* Texto pronto para citar: uma só dupla de aspas por fora e aspas simples por dentro. */
export function quote(text) {
  const chars = [...tidy(text)];
  const open = [], pairs = new Map();
  chars.forEach((c, i) => {
    if (c === '“') open.push(i);
    if (c === '”' && open.length) pairs.set(open.pop(), i);
  });
  const closing = new Set(pairs.values());
  const wraps = pairs.get(0) === chars.length - 1;
  const inner = chars.map((c, i) => {
    if (wraps && (i === 0 || i === chars.length - 1)) return '';
    if (c === '“') return pairs.has(i) ? '‘' : '';
    if (c === '”') return closing.has(i) ? '’' : '';
    return c;
  }).join('').trim().replace(/[,;:]$/, '');
  return `“${inner}”`;
}

export function reference(book, bookName, chapter, labels) {
  const first = labels[0].split('-')[0], last = labels.at(-1).split('-').at(-1);
  return `${book === 'PSA' ? 'Salmo' : bookName} ${chapter},${first === last ? first : first + '-' + last}`;
}
export const passageHref = (book, chapter, label) => book === 'PSA' ? `#salmos/${chapter}/${label}` : `#biblia/${book}/${chapter}/${label}`;

/* Junta versículos vizinhos da mesma cor em um só destaque, do mais recente ao mais antigo. */
export function groupedMarks() {
  const start = label => Number(label.split('-')[0]), end = label => Number(label.split('-').at(-1));
  const rows = Object.entries(readMarks()).map(([id, m]) => {
    const [book, chapter, label] = id.split('/');
    return {id, book, chapter:Number(chapter), label, ...m};
  }).filter(r => r.label && typeof r.t === 'string' && /^[\w-]+$/.test(r.book + r.label));
  rows.sort((a, b) => a.book.localeCompare(b.book) || a.chapter - b.chapter || start(a.label) - start(b.label));
  const groups = [];
  for (const r of rows) {
    const g = groups.at(-1), prev = g?.rows.at(-1);
    if (prev && prev.book === r.book && prev.chapter === r.chapter && prev.c === r.c && start(r.label) === end(prev.label) + 1 && !r.n) g.rows.push(r);
    else groups.push({rows:[r]});
  }
  return groups.map(({rows}) => {
    const f = rows[0];
    return {
      ids:rows.map(r => r.id), color:known.has(f.c) ? f.c : '', note:f.n || '', when:Math.max(...rows.map(r => r.w || 0)),
      text:rows.map(r => r.t).join(' '), ref:reference(f.book, f.b, f.chapter, rows.map(r => r.label)), href:passageHref(f.book, f.chapter, f.label)
    };
  }).sort((a, b) => b.when - a.when);
}
