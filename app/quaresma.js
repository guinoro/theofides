/* Caminho da Quaresma: um dia por tela (#quaresma abre o de hoje, #quaresma/3 abre o terceiro). */
import {icon, esc, writeStore, speak, stopSpeech, haptic, markPrayed} from './shared.js';
import {quote} from './marks.js';
import {days, total, dateOf, dayNumber, prayed, prayedRecord, storeKey} from './quaresma-dias.js';

const longDate = new Intl.DateTimeFormat('pt-BR', {weekday:'long', day:'numeric', month:'long'});
const shortDate = new Intl.DateTimeFormat('pt-BR', {day:'numeric', month:'long'});

export function renderQuaresma(root, slug) {
  const now = dayNumber(), asked = /^\d+$/.test(slug) ? Number(slug) : 0;
  const n = asked >= 1 && asked <= days.length ? asked : Math.min(days.length, Math.max(1, now));
  const d = days[n - 1], date = longDate.format(dateOf(n));
  let speaking = false;
  root.innerHTML = `<article class="qz"><header class="qz-head"><img src="./art/verso-deserto.jpg" alt="Cristo no deserto, de Ivan Kramskoi"><div><p>${n > now ? 'Para ' : ''}${esc(date)}</p><p class="qz-count">Dia ${n} de ${total}</p><h1 tabindex="-1">${esc(d.title)}</h1></div></header>
  <div class="qz-body">${d.rule ? `<p class="qz-rule">${esc(d.rule)}</p>` : ''}
  <blockquote>${esc(quote(d.text.replace(/,$/, '.')))}<a href="${d.href}">${esc(d.ref)}</a></blockquote>
  <section><h2>Para entender</h2>${d.body.map(p => `<p>${esc(p)}</p>`).join('')}<a class="qz-link" href="${esc(d.cic[1])}" target="_blank" rel="noopener">Catecismo, ${esc(d.cic[0])} ${icon('external', 14)}</a></section>
  <section class="qz-prayer"><h2>Reze</h2><p>${esc(d.prayer)}</p></section>
  <section><h2>Para viver hoje</h2><p>${esc(d.act)}</p>${d.more ? `<a class="qz-link" href="${d.more[1]}">${esc(d.more[0])} ${icon('chevron', 14)}</a>` : ''}</section>
  <p class="review-note">Texto da Theofides, aguardando revisão de um padre ou catequista.</p></div>
  <div class="qz-actions"><button type="button" class="qz-listen" aria-label="Ouvir" aria-pressed="false">${icon('play', 19)}</button><button type="button" class="qz-done"></button></div>
  <nav class="qz-days" aria-label="Dias do caminho"><h2>Os dias</h2><ol></ol></nav></article>`;
  const done = root.querySelector('.qz-done'), listen = root.querySelector('.qz-listen'), list = root.querySelector('.qz-days ol');
  function paint() {
    const set = prayed(), on = set.has(n);
    done.disabled = n > now;
    done.setAttribute('aria-pressed', String(on));
    done.innerHTML = n > now ? `Começa em ${esc(shortDate.format(dateOf(n)))}` : on ? `${icon('check', 19)} Dia ${n} rezado` : n === now ? 'Rezei hoje' : 'Rezei este dia';
    list.innerHTML = days.map((x, i) => `<li><a href="#quaresma/${i + 1}" ${i + 1 === n ? 'aria-current="page"' : ''} class="${set.has(i + 1) ? 'on' : ''}"><b>${set.has(i + 1) ? icon('check', 16) : i + 1}</b><span><strong>${esc(x.title)}</strong><small>${esc(shortDate.format(dateOf(i + 1)))}${set.has(i + 1) ? ', rezado' : ''}</small></span></a></li>`).join('');
  }
  done.onclick = () => {
    const set = prayed(), add = !set.has(n);
    if (add) set.add(n); else set.delete(n);
    if (!writeStore(storeKey, prayedRecord(set))) return;
    if (add) { markPrayed(); haptic([20, 60, 20]); }
    paint();
  };
  const off = () => { speaking = false; if (listen.isConnected) { listen.innerHTML = icon('play', 19); listen.setAttribute('aria-pressed', 'false'); listen.setAttribute('aria-label', 'Ouvir'); } };
  listen.onclick = () => {
    if (speaking) { stopSpeech(); off(); return; }
    speaking = true;
    listen.innerHTML = icon('pause', 19);
    listen.setAttribute('aria-pressed', 'true');
    listen.setAttribute('aria-label', 'Parar');
    speak([d.title + '.', d.rule, d.text, ...d.body, d.prayer, 'Para viver hoje.', d.act].filter(Boolean).join(' '), off, off);
  };
  paint();
}
