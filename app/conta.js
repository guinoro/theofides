/* Conta opcional: entrada por Google ou por código no e-mail, e sincronização com o Supabase por HTTP (sem biblioteca).
   As chaves daqui não começam com "theofides.", então ficam fora da cópia de dados. */
import {config, consentVersion} from './conta-config.js';
import {merge, equal, readLocal, writeLocal, storeKeys} from './sincroniza.js';

const sessionKey = 'privado-theofides.conta', baseKey = 'privado-theofides.conta.base', flowKey = 'privado-theofides.conta.entrada';
export const enabled = Boolean(config.url && config.key && config.contact && (config.google || config.email));
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k);
export const account = () => { const s = enabled ? read(sessionKey) : null; return s?.refresh ? {email:s.email, id:s.id} : null; };
export const status = {state:'', at:0}; /* '', 'indo', 'ok', 'sem-rede', 'erro' */
const tell = (state, changed = false) => { status.state = state; if (state === 'ok') status.at = Date.now(); window.dispatchEvent(new CustomEvent('theofides:conta', {detail:{changed}})); };

class Refused extends Error { constructor(code, name) { super(name || 'recusado'); this.code = code; this.name = name || ''; } }
async function call(path, {method = 'POST', body, token, headers = {}} = {}) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(config.url + path, {method, signal:ctrl.signal, headers:{apikey:config.key, ...(body ? {'Content-Type':'application/json'} : {}), ...(token ? {Authorization:'Bearer ' + token} : {}), ...headers}, body:body ? JSON.stringify(body) : undefined});
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Refused(res.status, data?.error_code || data?.code);
    return data;
  } finally { clearTimeout(timer); }
}
function keep(d) {
  if (!d?.access_token || !d.refresh_token || !d.user?.id) throw new Refused(500);
  write(sessionKey, {access:d.access_token, refresh:d.refresh_token, until:Date.now() + (Number(d.expires_in) || 3600) * 1000, id:d.user.id, email:d.user.email || ''});
}
/* Um aparelho pode ter duas abas abertas: só uma renova ou sincroniza por vez. */
const alone = (name, job) => navigator.locks ? navigator.locks.request('theofides-' + name, job) : job();
function token() {
  return alone('token', async () => {
    const s = read(sessionKey);
    if (!s) throw new Refused(401);
    if (s.until - Date.now() > 60000) return s.access;
    try { keep(await call('/auth/v1/token?grant_type=refresh_token', {body:{refresh_token:s.refresh}})); }
    catch (e) { if (e instanceof Refused && e.code >= 400 && e.code < 500 && e.code !== 429) { write(sessionKey, null); tell(''); } throw e; }
    return read(sessionKey).access;
  });
}

/* ---- entrar */
const letters = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function enterWithGoogle() {
  const verifier = letters(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = letters(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  write(flowKey, {verifier, at:Date.now()});
  location.assign(config.url + '/auth/v1/authorize?' + new URLSearchParams({provider:'google', redirect_to:location.origin + location.pathname, code_challenge:challenge, code_challenge_method:'s256'}));
}
/* Volta do Google: troca o código por uma sessão. Só vale para uma entrada iniciada neste aparelho há menos de 15 minutos. */
export async function finishGoogle() {
  const q = new URLSearchParams(location.search), code = q.get('code');
  if (!enabled || (!code && !q.get('error'))) return '';
  const flow = read(flowKey);
  write(flowKey, null);
  history.replaceState(null, '', location.pathname + '#conta');
  if (!code || !flow || Date.now() - flow.at > 9e5) return 'falhou';
  try { keep(await call('/auth/v1/token?grant_type=pkce', {body:{auth_code:code, code_verifier:flow.verifier}})); sync(); return 'entrou'; }
  catch { return 'falhou'; }
}
export const sendCode = email => call('/auth/v1/otp', {body:{email, create_user:true}});
export async function enterWithCode(email, code) { keep(await call('/auth/v1/verify', {body:{type:'email', email, token:code}})); sync(); }

/* ---- sincronizar */
let running = null, again = false;
async function once() {
  const me = read(sessionKey);
  if (!me) return;
  tell('indo');
  for (let turn = 0; turn < 4; turn++) {
    const access = await token();
    const [row] = await call('/rest/v1/contas?select=rev,data', {method:'GET', token:access});
    /* Daqui até gravar no aparelho não há espera: nada que a pessoa marque agora se perde. */
    if (read(sessionKey)?.id !== me.id) return;
    const last = read(baseKey), base = last?.id === me.id ? last.data : null, local = readLocal(localStorage);
    const next = merge(base, local, row?.data), changed = !equal(next, local);
    if (changed) writeLocal(localStorage, next);
    if (!row || !equal(next, row.data)) {
      const prefer = {Prefer:'return=representation'};
      let saved;
      if (row) saved = await call('/rest/v1/contas?rev=eq.' + row.rev, {method:'PATCH', token:access, headers:prefer, body:{rev:row.rev + 1, data:next}});
      else try { saved = await call('/rest/v1/contas', {token:access, headers:prefer, body:{data:next, consent_version:consentVersion}}); }
      catch (e) { if (e.code !== 409) throw e; }
      if (!saved?.length) { if (changed) tell('indo', true); continue; } /* outro aparelho gravou antes: lê de novo e junta */
    }
    if (read(sessionKey)?.id !== me.id) return;
    write(baseKey, {id:me.id, data:next});
    tell('ok', changed);
    return;
  }
  throw new Refused(409);
}
export function sync() {
  if (!account()) return Promise.resolve();
  if (running) { again = true; return running; }
  running = alone('sync', once).catch(e => { if (account()) tell(e instanceof Refused ? 'erro' : 'sem-rede'); }).finally(() => { running = null; if (again) { again = false; sync(); } });
  return running;
}
let timer = 0;
export function startAccount() {
  if (!enabled) return;
  window.addEventListener('theofides:store', e => { if (!account() || !storeKeys.includes(e.detail)) return; clearTimeout(timer); timer = setTimeout(sync, 2500); });
  document.addEventListener('visibilitychange', () => { if (document.hidden ? timer : Date.now() - status.at > 60000) { clearTimeout(timer); timer = 0; sync(); } });
  window.addEventListener('online', () => sync());
  sync();
}

/* ---- sair e apagar */
export async function leave(erase) {
  clearTimeout(timer); timer = 0;
  if (erase) { /* só apaga do aparelho depois de conferir que tudo daqui está na conta */
    again = false; await running; await sync();
    if (status.state !== 'ok' || !equal(readLocal(localStorage), read(baseKey)?.data)) return false;
  }
  const s = read(sessionKey);
  write(sessionKey, null); write(baseKey, null);
  if (erase) storeKeys.forEach(k => localStorage.removeItem(k));
  if (s) call('/auth/v1/logout?scope=local', {token:s.access}).catch(() => {});
  tell('', true);
  return true;
}
export async function eraseAccount() {
  clearTimeout(timer); timer = 0; again = false;
  await running;
  await call('/rest/v1/rpc/apagar_conta', {token:await token(), body:{}});
  write(sessionKey, null); write(baseKey, null);
  tell('');
}
