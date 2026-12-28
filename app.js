const audio = document.getElementById('audio');
const fileInput = document.getElementById('fileInput');
const state = { tracks: [], current: -1, playing: false, objectUrls: new Map(), installPrompt: null };
const $ = id => document.getElementById(id);
const fmt = n => { if (!Number.isFinite(n)) return '0:00'; const m=Math.floor(n/60),s=Math.floor(n%60); return `${m}:${String(s).padStart(2,'0')}`; };
const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2400);}
function trackTitle(file){return file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()||'Без названия';}
function addFiles(files){const audioFiles=[...files].filter(f=>f.type.startsWith('audio/')||/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name));if(!audioFiles.length){toast('Не найдено аудиофайлов.');return;}for(const file of audioFiles){const url=URL.createObjectURL(file);state.tracks.push({id:crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`,title:trackTitle(file),artist:'Локальный файл',url,source:'local',fileName:file.name,liked:false});}render();toast(`Добавлено треков: ${audioFiles.length}`);}
function render(){const tracks=state.tracks;const card=t=>`<article class="track-card"><div class="cover">♫</div><b>${escapeHtml(t.title)}</b><small>${escapeHtml(t.artist)}</small><button data-play="${t.id}" aria-label="Воспроизвести">▶</button></article>`;
$('recentGrid').innerHTML=tracks.length?tracks.slice(-6).reverse().map(card).join(''):`<div class="empty-card"><div class="empty-icon">♫</div><b>Здесь появится твоя музыка</b><span>Добавь аудиофайлы со своего устройства.</span></div>`;
$('libraryList').innerHTML=tracks.map(t=>row(t)).join('');$('libraryEmpty').hidden=!!tracks.length;$('trackCount').textContent=`${tracks.length} ${tracks.length===1?'трек':tracks.length<5?'трека':'треков'}`;$('queueCount').textContent=`${tracks.length} в очереди`;renderSearch();updatePlayer();}
function row(t){return `<div class="track-row"><div class="row-cover">♫</div><div class="row-info"><b>${escapeHtml(t.title)}</b><small>${escapeHtml(t.artist)}</small></div><button class="row-like" data-like="${t.id}" aria-label="Избранное">${t.liked?'♥':'♡'}</button><button class="row-play" data-play="${t.id}" aria-label="Воспроизвести">▶</button></div>`;}
function renderSearch(){const q=($('searchInput')?.value||'').trim().toLowerCase();const found=state.tracks.filter(t=>`${t.title} ${t.artist}`.toLowerCase().includes(q));$('searchResults').innerHTML=found.map(row).join('')||`<p class="hint">${q?'Ничего не найдено.':'Добавь музыку, чтобы искать по коллекции.'}</p>`;}
function updatePlayer(){const t=state.tracks[state.current];$('nowTitle').textContent=t?.title||'Ничего не играет';$('nowArtist').textContent=t?.artist||(state.tracks.length?'Выбери трек':'Добавь музыку, чтобы начать');$('playBtn').textContent=state.playing?'Ⅱ':'▶';$('likeBtn').textContent=t?.liked?'♥':'♡';$('miniCover').textContent='♫';}
async function play(id){const index=state.tracks.findIndex(t=>t.id===id);if(index<0)return;state.current=index;const t=state.tracks[index];if(audio.src!==t.url)audio.src=t.url;try{await audio.play();state.playing=true;}catch(e){state.playing=false;toast('Не удалось воспроизвести этот файл.');}updatePlayer();}
function toggle(){if(state.current<0){if(state.tracks[0])play(state.tracks[0].id);else toast('Сначала добавь аудиофайлы.');return;}if(audio.paused){audio.play().then(()=>{state.playing=true;updatePlayer();}).catch(()=>toast('Воспроизведение недоступно.'));}else{audio.pause();state.playing=false;updatePlayer();}}
function step(delta){if(!state.tracks.length)return;const next=(state.current<0?0:(state.current+delta+state.tracks.length)%state.tracks.length);play(state.tracks[next].id);}
function toggleLike(){const t=state.tracks[state.current];if(!t)return;t.liked=!t.liked;render();}
document.addEventListener('click',e=>{const p=e.target.closest('[data-play]');if(p){play(p.dataset.play);return;}const l=e.target.closest('[data-like]');if(l){const t=state.tracks.find(x=>x.id===l.dataset.like);if(t){t.liked=!t.liked;render();}}});
function openImport(){fileInput.click();}
$('importBtn').onclick=openImport;$('heroImport').onclick=openImport;$('libraryImport').onclick=openImport;fileInput.onchange=e=>{addFiles(e.target.files);fileInput.value='';};
$('playBtn').onclick=toggle;$('prevBtn').onclick=()=>step(-1);$('nextBtn').onclick=()=>step(1);$('likeBtn').onclick=toggleLike;$('searchInput').oninput=renderSearch;
audio.ontimeupdate=()=>{if(Number.isFinite(audio.duration)&&audio.duration>0){$('seekBar').value=String(Math.round(audio.currentTime/audio.duration*1000));$('currentTime').textContent=fmt(audio.currentTime);$('duration').textContent=fmt(audio.duration);}};
$('seekBar').oninput=e=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=Number(e.target.value)/1000*audio.duration;};
audio.onended=()=>step(1);audio.onplay=()=>{state.playing=true;updatePlayer();};audio.onpause=()=>{state.playing=false;updatePlayer();};
document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));
function showView(name){document.querySelectorAll('.view').forEach(v=>v.hidden=true);$(`${name}View`).hidden=false;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='search')$('searchInput').focus();}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();state.installPrompt=e;$('installBtn').hidden=false;});
$('installBtn').onclick=async()=>{if(!state.installPrompt)return;state.installPrompt.prompt();await state.installPrompt.userChoice;state.installPrompt=null;$('installBtn').hidden=true;};
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
render();
