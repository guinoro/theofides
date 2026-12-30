const paths = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16.3 7.7-2.5 6.1-6.1 2.5 2.5-6.1z"/>',
  bookmark:'<path d="M6 4.5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  book:'<path d="M3 5c3.3-1.2 6.2-.6 9 1.1 2.8-1.7 5.7-2.3 9-1.1v14c-3.3-1.1-6.3-.6-9 1.2-2.7-1.8-5.7-2.3-9-1.2zM12 6v14"/>',
  bible:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 17.5h11M12 6v7m-3-4.5h6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  headphones:'<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12" width="4.5" height="8" rx="2"/><rect x="16.5" y="12" width="4.5" height="8" rx="2"/>',
  rosary:'<g fill="currentColor" stroke="none"><circle cx="8.6" cy="3.2" r="1.35"/><circle cx="13" cy="3" r="1.35"/><circle cx="16.3" cy="5.8" r="1.35"/><circle cx="17" cy="10" r="1.35"/><circle cx="15" cy="13.5" r="1.35"/><circle cx="11.2" cy="15.2" r="1.35"/><circle cx="7.6" cy="12.9" r="1.35"/><circle cx="5.6" cy="9.5" r="1.35"/><circle cx="5.9" cy="5.8" r="1.35"/></g><path d="m11.5 16 1.6 6m-3.1-3 5.2-1.3"/>',
  candle:'<path d="M9 13h7v8H9zM7 21h11M12.5 13v-2"/><path d="M13.7 2c.6 3.3 3.7 4.7 1.6 7.5-1.6 2.1-5 1.5-5.7-.8-.7-2.2 1.8-4.4 4.1-6.7Z"/>',
  hands:'<path d="m2 18 3-3.5 2.3-6.3c.3-1.1 1.7-.9 1.7.3l-.7 5.2m-3.6 5.8 4.7-2.7a3 3 0 0 0 1.6-2.6l.3-9.1c0-1.4-1.6-1.6-2-.2l-1.3 5M22 18l-3-3.5-2.3-6.3c-.3-1.1-1.7-.9-1.7.3l.7 5.2m3.6 5.8-4.7-2.7a3 3 0 0 1-1.6-2.6l-.3-9.1c0-1.4 1.6-1.6 2-.2l1.3 5"/>',
  saint:'<ellipse cx="12" cy="4.7" rx="6.5" ry="2"/><path d="M8.6 10a3.4 3.4 0 0 0 6.8 0m-10 11v-2a6.6 6.6 0 0 1 13.2 0v2z"/>',
  music:'<path d="M9 17V6l11-2v11M9 9l11-2"/><ellipse cx="6.4" cy="17.8" rx="2.7" ry="2.2"/><ellipse cx="17.3" cy="15.7" rx="2.7" ry="2.2"/>',
  video:'<rect x="2.8" y="4.3" width="18.4" height="15.4" rx="3"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
  scroll:'<path d="M6 4h12a3 3 0 0 1 3 3v2h-5V7a3 3 0 1 1 3 3M4 4a3 3 0 0 1 3 3v10a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3H10"/><path d="M4 4a2 2 0 0 0-2 2v2h5"/>',
  journal:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M8.5 3v18m3-11h5m-5 4h4"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>', left:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>', play:'<path d="m7 4 13 8-13 8z"/>',pause:'<path d="M8 4v16m8-16v16"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
  volume:'<path d="m12 4-6 5H3v6h3l6 5zm4 4a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  check:'<path d="m4 12 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',plus:'<path d="M12 4v16M4 12h16"/>',
  cross:'<path d="M12 2v20M5 9h14"/>', sparkle:'<path d="M12 2c1.2 6.8 3.2 8.8 10 10-6.8 1.2-8.8 3.2-10 10-1.2-6.8-3.2-8.8-10-10 6.8-1.2 8.8-3.2 10-10Z"/>',
  leaf:'<path d="M3 18C1 7 12 7 21 3c0 11-4.5 18-14.5 15M3 21 16 9"/>',settings:'<path d="M3 7h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  pen:'<path d="m4 15 11-11a3 3 0 0 1 4 4L8 19l-5 2zM13 6l4 4"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 9v8m4-8v8"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.2"/>',external:'<path d="M14 3h7v7m0-7L10 14m0-9H4v15h15v-6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5.500-5 3.500 3 3-2.500 4.500 4"/>',download:'<path d="M12 4v11m-4.500-4 4.500 4 4.500-4M5 20h14"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v12h14V9"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  moon:'<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/>',auto:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none"/>',
  type:'<path d="M4 7V5h11v2M9.5 5v14M7 19h5M14 12v-1.5h7V12M17.5 10.5V19M16 19h3"/>',bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>',
  repeat:'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',heart:'<path d="M20.5 4.8a5.4 5.4 0 0 0-8.5 1 5.4 5.4 0 0 0-8.5-1c-3.8 4 0 8.5 8.5 15.5 8.5-7 12.3-11.5 8.5-15.5z"/>'
};
const aliases={'book-open':'book','book-marked':'bible','book-heart':'bible','calendar-days':'calendar','circle-play':'play','circle-pause':'pause','circle-stop':'stop','volume-2':'volume','chevron-left':'left','chevron-right':'chevron','chevron-down':'down','arrow-left':'left','arrow-right':'chevron','arrow-up-right':'external','external-link':'external','bookmark-plus':'bookmark','bookmark-check':'bookmark','notebook-pen':'journal','notebook':'journal','hand-heart':'hands','hand':'hands','flame':'candle','church':'cross','user-round':'saint','x':'close','rotate-ccw':'repeat','rotate-cw':'repeat','refresh-cw':'repeat','list-music':'music','music-2':'music','film':'video','headset':'headphones','sparkles':'sparkle','circle-check':'check','check-circle':'check','menu':'grid','circle-help':'info'};
export const icon=(name,size=20)=>`<svg class="icon" aria-hidden="true" width="${Number(size)||20}" height="${Number(size)||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[aliases[name]||name]||paths.sparkle}</svg>`;
export const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function readStore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
export function writeStore(key,data){try{localStorage.setItem(key,JSON.stringify(data));window.dispatchEvent(new CustomEvent('theofides:store',{detail:key}));return true}catch{toast('O armazenamento deste navegador está indisponível.');return false}}
export function savedItems(){let a=readStore('theofides.saved',[]);return Array.isArray(a)?a:[]}
export function isSaved(id){return savedItems().some(v=>v.id===id)}
export function toggleSaved(id,title,href){
 const items=savedItems(),present=items.some(v=>v.id===id);
 if(!writeStore('theofides.saved',present?items.filter(v=>v.id!==id):[{id,title,href,when:Date.now()},...items]))return present;
 toast(present?'Removido dos guardados.':'Guardado.');return !present;
}
let toastTimer;
export function toast(msg){const box=document.getElementById('toast');if(!box)return;box.textContent=msg;box.hidden=false;clearTimeout(toastTimer);requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('show')));toastTimer=setTimeout(()=>{box.classList.remove('show');toastTimer=setTimeout(()=>box.hidden=true,450)},3200)}
export const haptic=(ms=8)=>{try{if(readStore('theofides.haptics',true))navigator.vibrate?.(ms)}catch{}};
/* Registro leve de presença: dias em que a pessoa rezou ou leu algo. */
export const dayStamp=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function markPrayed(){const days=readStore('theofides.days',[]);const list=Array.isArray(days)?days:[];const today=dayStamp();if(!list.includes(today)){list.unshift(today);writeStore('theofides.days',list.slice(0,400))}}
export function prayedDays(){const d=readStore('theofides.days',[]);return new Set(Array.isArray(d)?d:[])}
/* O que já foi feito hoje, para os itens da tela inicial. */
export function doneToday(){const d=readStore('theofides.done',{});return new Set(d&&d.day===dayStamp()&&Array.isArray(d.list)?d.list:[])}
export function markDone(key){const list=doneToday();if(list.has(key))return;list.add(key);writeStore('theofides.done',{day:dayStamp(),list:[...list]})}
let speechTicket=0, activeUtterance, activeAudio, player;
/* Narração: primeiro a voz gravada (ElevenLabs, pt-BR); se não houver gravação para o texto, a melhor voz do aparelho. */
export const textKey=s=>{let h=5381;s=String(s).replace(/\s+/g,' ').trim();for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)};
let recorded=null;const recordedReady=import('./audio/manifest.js').then(m=>{recorded=m.recorded;return recorded}).catch(()=>recorded={});
export const recordedFiles=async()=>Object.values(await recordedReady).map(f=>'./audio/'+f);
export const hasRecording=text=>Boolean(recorded&&recorded[textKey(text)]);
const rate=()=>Math.max(0.65,Math.min(1.6,Number(readStore('theofides.voiceRate',1))||1));
function setSession(text){try{if(!('mediaSession'in navigator))return;const title=String(text).split(/[.!?]/)[0].slice(0,60);navigator.mediaSession.metadata=new MediaMetadata({title,artist:'Theofides',album:'Sua capela diária',artwork:[{src:'./icons/512.png',sizes:'512x512',type:'image/png'}]});navigator.mediaSession.setActionHandler?.('pause',()=>stopSpeech())}catch{}}
export function stopSpeech(){speechTicket++;if('speechSynthesis'in window)window.speechSynthesis.cancel();activeUtterance=null;if(activeAudio){activeAudio.onended=activeAudio.onerror=null;activeAudio.pause();activeAudio=null}}
let voiceCache=null;
function bestVoice(){
 if(!('speechSynthesis'in window))return null;const all=window.speechSynthesis.getVoices();if(!all.length)return null;if(voiceCache&&all.includes(voiceCache))return voiceCache;
 const score=v=>{const lang=v.lang.replace('_','-').toLowerCase(),n=v.name.toLowerCase();let s=0;if(lang==='pt-br')s+=100;else if(lang.startsWith('pt'))s+=40;else return -1;
  if(/natural|neural|online|premium|enhanced|aprimorad/.test(n))s+=30;if(/google/.test(n))s+=22;if(/luciana|francisca|thalita|antonio|antônio|felipe|fernanda|maria|daniel/.test(n))s+=12;if(/compact|eloquence|espeak/.test(n))s-=40;if(v.localService)s+=4;return s};
 voiceCache=all.map(v=>[score(v),v]).filter(x=>x[0]>=0).sort((a,b)=>b[0]-a[0])[0]?.[1]||null;return voiceCache;
}
if('speechSynthesis'in window)window.speechSynthesis.addEventListener?.('voiceschanged',()=>{voiceCache=null});
function speakDevice(text,onEnd,onError,t){
 if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){const msg='A narração está indisponível neste navegador.';toast(msg);onError?.(msg);return false}
 const words=String(text).trim().split(/\s+/),chunks=[];let part='';
 for(const word of words){if(part.length+word.length>170){chunks.push(part);part=''}part+=(part?' ':'')+word;if(part.length>70&&/[.!?;:]$/.test(word)){chunks.push(part);part=''}}
 if(part)chunks.push(part);let pos=0;
 function next(){if(t!==speechTicket)return;if(pos>=chunks.length){activeUtterance=null;onEnd?.();return}const u=new SpeechSynthesisUtterance(chunks[pos++]);activeUtterance=u;u.lang='pt-BR';
  const voice=bestVoice();if(voice)u.voice=voice;u.rate=rate()*.95;u.pitch=.98;u.onend=next;u.onerror=e=>{if(t!==speechTicket)return;activeUtterance=null;toast('A voz do aparelho não conseguiu iniciar a leitura.');onError?.(e)};window.speechSynthesis.speak(u)}
 next();return true;
}
export function speak(text,onEnd,onError,deviceText){
 stopSpeech();const t=speechTicket;setSession(text);
 const useRecorded=readStore('theofides.voiceMode','gravada')!=='aparelho';
 const go=()=>{
  if(t!==speechTicket)return;
  const file=useRecorded&&recorded&&recorded[textKey(text)];
  if(!file)return speakDevice(deviceText||text,onEnd,onError,t);
  const audio=player||(player=new Audio());audio.preload='auto';audio.src='./audio/'+file;activeAudio=audio;audio.preservesPitch=true;audio.playbackRate=rate();
  audio.onended=()=>{if(t!==speechTicket)return;activeAudio=null;onEnd?.()};
  audio.onerror=()=>{if(t!==speechTicket)return;activeAudio=null;speakDevice(deviceText||text,onEnd,onError,t)};
  audio.play().catch(err=>{if(t!==speechTicket)return;if(err?.name==='NotAllowedError'){activeAudio=null;onError?.(err);return}activeAudio=null;speakDevice(deviceText||text,onEnd,onError,t)});
 };
 if(recorded)go();else recordedReady.then(go);
 return true;
}
