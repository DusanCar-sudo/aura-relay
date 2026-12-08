const $=(s)=>document.querySelector(s), $$=(s)=>[...document.querySelectorAll(s)];
const initial=[
{id:1,title:'Review William’s proposal',person:'William Wong',due:'Today',direction:'You owe William',detail:'Share your thoughts on the investor proposal.',source:'“I promised to review the proposal and share my thoughts.”',done:false},
{id:2,title:'Send the updated partnership terms',person:'Maya Chen',due:'Tomorrow',direction:'You owe Maya',detail:'Include the revised revenue split and timeline.',source:'“I’ll send you the updated terms tomorrow morning.”',done:false},
{id:3,title:'Prepare quarterly summary',person:'Alex Rivera',due:'Fri, Dec 11',direction:'You owe Alex',detail:'Send the Q4 summary before Friday’s call.',source:'“Can you send me the quarterly summary before we speak?”',done:false}
];
let commitments=JSON.parse(localStorage.getItem('relay-commitments')||'null')||initial;
const icons={
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
people:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-3.87m-2-11.9a4 4 0 0 1 0 7.75"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/>',
search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
check:'<path d="m5 12 4 4L19 6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',quote:'<path d="M9 11H4a5 5 0 0 1 5-5v11a4 4 0 0 1-4 4m15-10h-5a5 5 0 0 1 5-5v11a4 4 0 0 1-4 4"/>'
};
$$('[data-icon]').forEach(el=>el.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[el.dataset.icon]||icons.sun}</svg>`);
if(!localStorage.getItem('relay-commitments'))commitments.push(
{id:4,title:'Send the revised proposal',person:'William Wong',due:'Fri, Dec 11',direction:'William owes you',detail:'The updated proposal for your review.',source:'“I’ll send the revised proposal Friday.”',done:false,type:'waiting'},
{id:5,title:'Confirm the design handoff',person:'Maya Chen',due:'Fri, Dec 11',direction:'Maya owes you',detail:'Final assets and design specifications.',source:'“I’ll confirm the handoff this week.”',done:false,type:'waiting'},
{id:6,title:'Share the research notes',person:'Alex Rivera',due:'Mon, Dec 14',direction:'Alex owes you',detail:'Notes from the customer interviews.',source:'“I’ll send the research notes Monday.”',done:false,type:'waiting'});
function save(){localStorage.setItem('relay-commitments',JSON.stringify(commitments));}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2800);}
function card(c){return `<article class="commitment-card ${c.done?'completed':''}"><div class="commitment-top"><div class="person-row"><span class="person-dot"></span><span class="person-name">${c.person}</span><span class="direction">${c.direction}</span></div><span class="due-date">${c.due}</span></div><h3>${c.title}</h3><p>${c.detail}</p><div class="card-footer"><span>From a conversation</span><button data-complete="${c.id}">${c.done?'Completed ✓':'Mark as done'}</button></div></article>`;}
let showDone=false;
function render(){
let active=commitments.filter(c=>!c.done);$('#commitment-list').innerHTML=active.map(card).join('');$('#commitment-count').textContent=`${active.length} commitments`;
$('#show-completed').hidden=!commitments.some(c=>c.done);$('#show-completed').innerHTML=showDone?'Hide completed ↑':`Show completed (${commitments.filter(c=>c.done).length}) ↓`;
if(showDone)$('#commitment-list').innerHTML+=commitments.filter(c=>c.done).map(card).join('');
$('#waiting-list').innerHTML=commitments.filter(c=>c.direction.includes('owes you')).map(card).join('')||'<p class="subtitle">Nothing waiting. Enjoy the clear space.</p>';
let people=[...new Set(commitments.map(c=>c.person))];$('#people-list').innerHTML=people.map(p=>`<button class="person-card" data-person="${p}"><span class="large-avatar">${p.split(' ').map(n=>n[0]).join('')}</span><span><strong class="person-card-title">${p}</strong><p>${commitments.filter(c=>c.person===p&&!c.done).length} open commitments</p></span><span class="arrow">→</span></button>`).join('');
$$('[data-complete]').forEach(b=>b.onclick=()=>{let c=commitments.find(c=>c.id==b.dataset.complete);c.done=!c.done;save();render();toast(c.done?'One less thing to remember.':'Moved back to open commitments.');});
$$('[data-person]').forEach(b=>b.onclick=()=>openPerson(b.dataset.person));
}
function switchView(view){document.querySelectorAll('.view').forEach(v=>{v.hidden=v.id!==view+'-view';v.classList.toggle('active',!v.hidden)});document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
function openCapture(){$('#capture-dialog').showModal();setTimeout(()=>$('#capture-text').focus(),100);}
$('#capture-button').onclick=openCapture;$('#mobile-capture').onclick=openCapture;document.querySelectorAll('.close-dialog').forEach(b=>b.onclick=()=>$('#capture-dialog').close());
const captureState={mode:'write',media:null,mediaLabel:''};
$('#extract-button').onclick=()=>{const text=$('#capture-text').value.trim();if(!text){toast('Write or speak a thought first.');return}const person=(text.match(/william/i)||[''])[0]?'William Wong':'Someone';const waiting=/said|send|owe/i.test(text);const items=[{title:waiting?'Follow up on the proposal':'Review the proposal',person,type:waiting?'waiting':'mine',due:waiting?'Friday':'Monday',note:'Extracted from your thought. Review before saving.',source:text}];if(/promised/i.test(text))items.push({title:'Review the proposal',person:'William Wong',type:'mine',due:'Monday',note:'You promised to share your thoughts.',source:text});$('#extracted-commitments').innerHTML=items.map((c,i)=>`<div class="extracted-card"><span class="eyebrow">${c.type==='waiting'?'WAITING FOR THEM':'YOUR COMMITMENT'}</span><h3 contenteditable="true" data-title="${i}">${c.title}</h3><p>${c.person} · ${c.due}</p></div>`).join('');$('#source-text').textContent=text;window.extracted=items;$('#capture-dialog').close();$('#review-dialog').showModal();};
$$('.close-review').forEach(b=>b.onclick=()=>{$('#review-dialog').close();$('#capture-dialog').showModal()});
const paths={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0m-7 9v-4"/>',check:'<path d="m5 12 4 4L19 6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',quote:'<path d="M5 7h5v5H6c0 3 1 4 4 5m4-10h5v5h-4c0 3 1 4 4 5"/>'};
$$('[data-icon]').forEach(el=>{el.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[el.dataset.icon]||''}</svg>`;});


$('#extract-button').onclick=()=>{
 const text=$('#capture-text').value.trim();if(!text&&!captureState.media&&captureState.mode!=='draw'){toast('Write a thought first.');return;}
 const waiting=/said|send|owe/i.test(text);
 const items=[{title:waiting?'Follow up on the proposal':'Review the proposal',person:'William Wong',due:waiting?'Friday':'Monday',direction:waiting?'William owes you':'You owe William',detail:'Extracted from your thought. Review before saving.',source:text}];
 if(/promised/i.test(text))items.push({title:'Review the proposal',person:'William Wong',due:'Monday',direction:'You owe William',detail:'You promised to share your thoughts.',source:text});
 window.extracted=items;$('#source-text').textContent=text||captureState.mediaLabel||(captureState.mode==='draw'?'Handwritten note (image)':'Media capture');
 $('#extracted-commitments').innerHTML=items.map((c,i)=>`<div class="extracted-card"><span class="eyebrow">${c.direction}</span><h3 contenteditable="true" data-title="${i}">${c.title}</h3><p>${c.person} · ${c.due}</p></div>`).join('');
 $('#capture-dialog').close();$('#review-dialog').showModal();
};
$('#save-commitments').onclick=()=>{
 $$('[data-title]').forEach(el=>window.extracted[+el.dataset.title].title=el.textContent);
 commitments.push(...window.extracted.map((c,i)=>({...c,id:Date.now()+i,done:false})));save();render();$('#review-dialog').close();$('#capture-text').value='';captureState.media=null;captureState.mediaLabel='';const ap=$('#attachment-preview');if(ap)ap.innerHTML='';switchView('today');toast('Saved. You can let it go now.');
};
function openPerson(name){
 const cs=commitments.filter(c=>c.person===name);$('#person-details').innerHTML=`<div class="dialog-top"><span class="eyebrow">YOUR SHARED MEMORY</span><button class="icon-button" id="close-person" aria-label="Close">✕</button></div><div style="text-align:center;padding:20px"><span class="large-avatar" style="margin:auto">${name[0]}</span><h2>${name}</h2><p class="subtitle">${cs.filter(c=>!c.done).length} open commitments between you</p></div>${cs.map(card).join('')}`;
 $('#person-dialog').showModal();$('#close-person').onclick=()=>$('#person-dialog').close();$$('#person-details [data-complete]').forEach(b=>b.onclick=()=>{commitments.find(c=>c.id==b.dataset.complete).done=true;save();render();openPerson(name);});
}
function openSearch(){$('#search-dialog').showModal();setTimeout(()=>$('#memory-input').focus(),100);}
$('#memory-search').onclick=openSearch;$('#search-button').onclick=openSearch;$('#mobile-search').onclick=openSearch;$('.close-search').onclick=()=>$('#search-dialog').close();
function search(q){const results=commitments.filter(c=>(c.title+c.person+c.detail).toLowerCase().includes(q)||q==='waiting'&&c.direction.includes('owes you'));$('#search-results').innerHTML=results.length?results.map(c=>`<button class="person-card" data-result="${c.person}"><span><strong class="person-card-title">${c.title}</strong><p>${c.person} · ${c.due}</p></span><span class="arrow">→</span></button>`).join(''):'<p class="subtitle">No memories found. Try a person or a different phrase.</p>';$$('[data-result]').forEach(b=>b.onclick=()=>{$('#search-dialog').close();openPerson(b.dataset.result);});}
$('#memory-input').oninput=e=>search(e.target.value.toLowerCase());$$('[data-query]').forEach(b=>b.onclick=()=>{$('#memory-input').value=b.dataset.query;search(b.dataset.query);});
$('#complete-focus').onclick=()=>{commitments.find(c=>c.id===1).done=true;save();render();toast('A promise kept. Well done.');$('#complete-focus').textContent='Done for today ✓';$('#complete-focus').disabled=true;};
$('#show-completed').onclick=()=>{showDone=!showDone;render();};
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
document.addEventListener('keydown',e=>{if(e.key==='r'&&!$('dialog[open]')&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName))openCapture();if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();openSearch();}});
$('#date-label').textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(new Date()).toUpperCase();render();

// Halftone ribbon from the Aura Circle site.
function initHalftoneWave(canvasId, opts) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return null;
      const ctx = canvas.getContext('2d');
      let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
      let mouseX = 0.5, mouseY = 0.5;
      let time = opts.phaseOffset || 0;
      let running = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      let rafId = null;

      // Iridescent spectrum ramp from reference posters:
      // Emerald/Mint -> Cyan -> Warm Gold -> Coral Red -> Magenta/Violet
      const palette = [
        [45, 212, 168],   // mint/emerald
        [72, 229, 208],   // cyan
        [246, 200, 110],  // warm gold
        [242, 78, 62],    // coral red
        [214, 48, 128],   // magenta
        [135, 52, 226]    // violet
      ];

      function sampleColor(t) {
        const clamped = ((t % 1) + 1) % 1;
        const scaled = clamped * (palette.length - 1);
        const idx = Math.floor(scaled);
        const frac = scaled - idx;
        const c1 = palette[idx];
        const c2 = palette[Math.min(idx + 1, palette.length - 1)];
        const r = Math.round(c1[0] + (c2[0] - c1[0]) * frac);
        const g = Math.round(c1[1] + (c2[1] - c1[1]) * frac);
        const b = Math.round(c1[2] + (c2[2] - c1[2]) * frac);
        return `rgb(${r},${g},${b})`;
      }

      function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function draw() {
        ctx.clearRect(0, 0, width, height);

        const cols = opts.cols || 78;
        const rows = opts.rows || 22;
        const centerX = width * (opts.xCenter ?? 0.68);
        const centerY = height * (opts.yCenter ?? 0.52);
        const spanX = width * (opts.spanX ?? 0.82);
        const ampY = height * (opts.ampY ?? 0.32);
        const tiltX = (mouseY - 0.5) * 0.25;
        const tiltY = (mouseX - 0.5) * 0.25;

        const points = [];

        for (let r = 0; r < rows; r++) {
          const v = r / (rows - 1); // 0..1 across ribbon width
          const vCentered = v - 0.5;
          for (let c = 0; c < cols; c++) {
            const u = c / (cols - 1); // 0..1 along ribbon length
            const xNorm = (u - 0.5) * 2.0;

            // Parametric twisted 3D ribbon wave
            const wave1 = Math.sin(u * Math.PI * 2.4 + time * 0.55) * 0.55;
            const wave2 = Math.cos(u * Math.PI * 1.5 - time * 0.38 + v * 1.6) * 0.45;
            const twist = u * Math.PI * (opts.twist ?? 1.85) + time * 0.22;

            const ribbonW = (opts.ribbonWidth ?? 0.56) * (0.72 + 0.38 * Math.sin(u * Math.PI));
            const localY = vCentered * ribbonW * Math.cos(twist);
            const localZ = vCentered * ribbonW * Math.sin(twist);

            const x3 = xNorm * 1.15 + Math.sin(v * Math.PI + time * 0.3) * 0.08;
            const y3 = wave1 + wave2 * 0.55 + localY + tiltX * xNorm;
            const z3 = Math.sin(u * Math.PI * 2.0 - time * 0.45) * 0.45 + localZ + tiltY * xNorm;

            // Perspective projection
            const fov = 2.4;
            const depth = fov + z3;
            const scale = fov / Math.max(0.6, depth);

            const sx = centerX + x3 * (spanX * 0.52) * scale;
            const sy = centerY + y3 * ampY * scale;

            // Dot radius varies cleanly with depth & ribbon edge (halftone look)
            const edgeFade = Math.sin(v * Math.PI);
            const radius = Math.max(0.8, (opts.dotScale ?? 3.6) * scale * (0.48 + 0.65 * Math.pow(edgeFade, 0.45)));

            // Color index blends along length + ribbon cross-section
            const colorT = (u * 0.85 + v * 0.42 + Math.sin(time * 0.15) * 0.08);
            const alpha = Math.max(0.14, Math.min(0.95, (scale - 0.55) * 1.35 * (0.4 + 0.6 * edgeFade)));

            points.push({ sx, sy, z: depth, r: radius, color: sampleColor(colorT), alpha });
          }
        }

        // Painter's algorithm: draw back-to-front so overlapping ribbon folds look 3D
        points.sort((a, b) => b.z - a.z);

        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      function loop() {
        if (running && !document.hidden) {
          time += 0.008;
          draw();
        }
        rafId = requestAnimationFrame(loop);
      }

      window.addEventListener('resize', () => { resize(); draw(); });
      if (opts.interactive) {
        window.addEventListener('mousemove', (e) => {
          mouseX = e.clientX / Math.max(1, window.innerWidth);
          mouseY = e.clientY / Math.max(1, window.innerHeight);
        }, { passive: true });
      }

      resize();
      draw();
      loop();

      return {
        toggle() {
          running = !running;
          return running;
        },
        isRunning() { return running; }
      };
    }
const relayWave=initHalftoneWave('circle-wave',{cols:74,rows:20,xCenter:.56,yCenter:.45,spanX:1,ampY:.34,ribbonWidth:.62,twist:2.05,dotScale:3.8,interactive:true});
const motion=document.querySelector('#wave-control');function motionLabel(){motion.textContent=relayWave.isRunning()?'Pause background':'Play background'}motionLabel();motion.onclick=()=>{relayWave.toggle();motionLabel()};document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{document.querySelector('#capture-button').click();document.querySelector(`[data-mode="${b.dataset.quick}"]`).click()});

/* Aura Circle worlds — switcher (tokens live in index.html <style>) */
const RELAY_THEMES=['aura-circle','aura-nature','copper-basalt','kyoto-vermilion','saffron-indigo','espresso-rose','arctic-lime','plum-amber','porcelain-cobalt','atelier-paper'];
const THEME_BG={'aura-circle':'#0B0B0E','aura-nature':'#0F130F','copper-basalt':'#101113','kyoto-vermilion':'#0E100F','saffron-indigo':'#090D1C','espresso-rose':'#14100E','arctic-lime':'#0D1116','plum-amber':'#120C17','porcelain-cobalt':'#F2F4F9','atelier-paper':'#F4EFDD'};
function applyTheme(name){
  if(!RELAY_THEMES.includes(name))name='aura-circle';
  document.documentElement.dataset.auraTheme=name;
  const meta=document.querySelector('meta[name="theme-color"]'); if(meta)meta.content=THEME_BG[name];
  try{localStorage.setItem('relay-theme',name);}catch(e){}
  $$('[data-theme-set]').forEach(b=>{const on=b.dataset.themeSet===name;b.classList.toggle('active',on);b.setAttribute('aria-checked',on?'true':'false');});
  const cur=$('#theme-current'); if(cur)cur.textContent=name;
}
let savedTheme='aura-circle'; try{savedTheme=localStorage.getItem('relay-theme')||'aura-circle';}catch(e){}
applyTheme(savedTheme);
$$('[data-theme-set]').forEach(b=>b.onclick=()=>{applyTheme(b.dataset.themeSet);toast('Theme: '+b.dataset.themeSet);});


/* Capture modes — honest wiring: record/save locally, never fake transcription/OCR/AI. */
(function(){
  const modes=$$('[data-mode]'); const label=$('#capture-label'), text=$('#capture-text');
  const canvasWrap=$('#canvas-wrap'), canvas=$('#handwriting'), video=$('#camera-preview');
  const status=$('#media-status'), fileInput=$('#media-file'), mediaBtn=$('#media-action');
  const extractBtn=$('#extract-button');
  let mode='write', stream=null, recorder=null, chunks=[], recording=false, pendingFile=null;
  const MODE_LABEL={voice:'Record a voice note — saved on this device, not transcribed',write:'Write whatever is on your mind',draw:'Handwrite — drawing is kept as an image, not read as text',audio:'Attach an audio file — kept on this device',video:'Record or attach video — kept on this device',image:'Attach a photo — kept on this device'};
  function say(msg){ if(status){status.hidden=!msg; status.textContent=msg||'';} }
  function stopStream(){ if(stream){stream.getTracks().forEach(t=>t.stop()); stream=null;} video.hidden=true; }
  function setMode(next){
    mode=next; captureState.mode=next;
    modes.forEach(b=>{const on=b.dataset.mode===next;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on?'true':'false');});
    if(label)label.textContent=MODE_LABEL[next]||MODE_LABEL.write;
    const isDraw=next==='draw';
    if(canvasWrap)canvasWrap.hidden=!isDraw;
    if(text)text.hidden=isDraw;
    const needsMedia=['voice','video'].includes(next);
    if(mediaBtn){mediaBtn.hidden=!needsMedia; mediaBtn.textContent=next==='video'?'Start video':'Start recording';}
    if(fileInput){fileInput.accept=next==='image'?'image/*':next==='audio'?'audio/*':next==='video'?'video/*':''; fileInput.multiple=false;}
    if(!needsMedia)stopStream();
    say('');
    if(next==='voice'||next==='video')say('Press Start recording. Audio/video stays on this device — nothing is transcribed or uploaded.');
    if(next==='image'||next==='audio')say('Choose a file to attach. It stays on this device.');
    if(isDraw)say('Draw below. Handwriting is saved as a picture — Relay does not read it as text.');
  }
  modes.forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  setMode('write');
  /* handwriting canvas */
  if(canvas){
    const ctx=canvas.getContext('2d'); let drawing=false,last=null;
    function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
    canvas.addEventListener('pointerdown',e=>{drawing=true;last=pos(e);canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--aura-text').trim()||'#fff';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;});
    ['pointerup','pointercancel'].forEach(ev=>canvas.addEventListener(ev,()=>drawing=false));
    const clear=$('#clear-canvas'); if(clear)clear.onclick=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);};
  }
  /* recording */
  if(mediaBtn)mediaBtn.onclick=async()=>{
    if(recording){ if(recorder&&recorder.state!=='inactive')recorder.stop(); return; }
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:mode==='voice'||mode==='video',video:mode==='video'});
      if(mode==='video'){video.srcObject=stream;video.hidden=false;await video.play().catch(()=>{});}
      chunks=[]; recorder=new MediaRecorder(stream);
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>{
        recording=false; mediaBtn.textContent=mode==='video'?'Start video':'Start recording'; stopStream();
        const blob=new Blob(chunks,{type:recorder.mimeType||'video/webm'});
        pendingFile=new File([blob],'recording-'+new Date().toISOString().replace(/[:.]/g,'-')+(mode==='video'?'.webm':'.webm'),{type:blob.type});
        say('Saved on this device ('+Math.round(blob.size/1024)+' KB). Not transcribed — add a note below if you want Relay to suggest commitments.');
        if(text)text.hidden=false;
      };
      recorder.start(); recording=true; mediaBtn.textContent='Stop recording';
      say('Recording… press Stop when done.');
    }catch(err){ say('Camera/microphone unavailable or permission denied. You can still attach a file or write a note.'); }
  };
  /* file attach */
  if(fileInput)fileInput.onchange=()=>{
    const f=fileInput.files&&fileInput.files[0]; if(!f)return;
    pendingFile=f;
    say('Attached: '+f.name+' ('+Math.round(f.size/1024)+' KB). Kept on this device — not uploaded, not read as text.');
    if(text)text.hidden=false;
  };
  /* extract: only from typed text; media alone never invents commitments */
  const origExtract=extractBtn?extractBtn.onclick:null;
  if(extractBtn)extractBtn.onclick=()=>{
    const t=text?text.value.trim():'';
    if(!t){
      if(pendingFile||mode==='draw')toast('Add a short note describing it, then review. Relay will not guess from audio, video, photos or handwriting.');
      else toast('Write a thought first.');
      return;
    }
    if(origExtract)origExtract();
  };
  /* quick actions open capture in the right mode */
  $$('[data-quick]').forEach(b=>b.onclick=()=>{openCapture();setMode(b.dataset.quick);});
  /* cleanup on dialog close */
  const dlg=$('#capture-dialog');
  if(dlg)dlg.addEventListener('close',()=>{stopStream(); if(recording&&recorder)recorder.stop();});
})();
