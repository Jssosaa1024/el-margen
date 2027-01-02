/* El margen — motor de novela visual. */
(function(){
const $=s=>document.querySelector(s);
const st=$('#stage');
const NOMBRES={dani:'Dani',ramiro:'Ramiro',rosa:'Mamá',valeria:'Valeria',tavo:'Tavo',lucia:'Lucía',elkin:'Don Elkin',crupier:'Crupier',gladys:'Tía Gladys',fabiola:'Doña Fabiola',madretavo:'Mamá de Tavo',julian:'Muchacho',portero:'Portero',voz:'Voz',locutor:'Radio',cliente:'Cliente',vecina:'Vecina',vecino:'Vecino',senora:'Señora',nino:'Niño',sobrino:'Sobrino',cajera:'Cajera',mesero:'Mesero'};
const COLOR={ramiro:'#ff5cb8',rosa:'#fff1d6',valeria:'#5ce9ff',tavo:'#ffd65a',lucia:'#5cff9c',elkin:'#e8c35a',crupier:'#ff6a5e',dani:'#ffc478',portero:'#b49aff',madretavo:'#ffa878',julian:'#7aaaff',gladys:'#ff9a7a',fabiola:'#d2b0ff'};
const POS={l:16,cl:32,c:50,cr:68,r:84,fl:-20,fr:120};
const CAPS=[];
const HOOKS={}, GAMES={}, NAPS={};
const G={vars:{margen:0,tavo:0,verdad:0,curiosidad:0},flags:{},naps:{},data:{},cap:0,pc:0,log:[],auto:false,voz:true,scene:{bg:null,arg:null,chars:{}}};
window.EM={LINEAS:[],CAPS,HOOKS,GAMES,NAPS,G,NOMBRES,$,sfx:null,wait:null,say:null,toast:null,choose:null};

/* ---------- utilidades ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
EM.wait=wait;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36).slice(-5).padStart(5,'0')}
const fmt=n=>'$'+Math.round(n).toLocaleString('es-CO').replace(/,/g,'.');
EM.fmt=fmt;

/* ---------- escala y orientación ---------- */
/* El escenario llena la ventana: alto lógico 720 en pantallas anchas (ancho variable),
   ancho lógico 1280 en pantallas más cuadradas (alto variable). Sin franjas a los lados. */
function fit(){
  const W=innerWidth,H=innerHeight,a=Math.min(2.45,Math.max(1.2,W/H));
  let sw=1280,sh=720;if(a>=16/9){sw=Math.round(720*a)}else{sh=Math.round(1280/a)}
  const s=Math.min(W/sw,H/sh);
  st.style.width=sw+'px';st.style.height=sh+'px';st.style.setProperty('--sw',sw+'px');st.style.setProperty('--sh',sh+'px');
  EM.SW=sw;EM.SH=sh;
  st.style.transform=`translate(${-sw/2*s}px,${-sh/2*s}px) scale(${s})`;
  const coarse=matchMedia('(pointer:coarse)').matches;
  $('#rotate').hidden=!(coarse&&H>W);
}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));if(window.visualViewport)visualViewport.addEventListener('resize',fit);fit();
/* iPhone no deja pedir pantalla completa desde la página: se ofrece agregarlo a la pantalla de inicio */
const sinFull=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
const enInicio=matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches||navigator.standalone;
EM.sinFull=sinFull&&!enInicio;
if(EM.sinFull){$('#rFull').hidden=true;$('#rIos').hidden=false}
EM.full=function(){
  const d=document.documentElement;
  try{const p=(d.requestFullscreen||d.webkitRequestFullscreen||(()=>Promise.reject())).call(d);
    if(p&&p.then)p.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});
  }catch(e){}
};
$('#rFull').onclick=()=>{EM.full();setTimeout(fit,400)};

/* ---------- sonido sintetizado ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.15,t0=0,slide=0){const a=ac();if(!a)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v=.2,t0=0,f=800){const a=ac();if(!a)return;const t=a.currentTime+t0,len=Math.floor(a.sampleRate*d),b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1)*(1-i/len);const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();fl.type='lowpass';fl.frequency.value=f;s.buffer=b;g.gain.value=v;s.connect(fl).connect(g).connect(a.destination);s.start(t)}
const SFX={
  ficha:()=>{tone(1800,.05,'square',.05);tone(1200,.06,'square',.04,.03)},
  tic:()=>tone(2600,.02,'square',.03),
  bola:()=>{for(let i=0;i<5;i++)tone(2400-i*200,.03,'square',.04,i*.07)},
  moneda:()=>{tone(1900,.3,'triangle',.08);tone(2850,.25,'sine',.05,.02)},
  motor:()=>{noise(.35,.35,0,220);noise(.3,.35,.5,200);noise(.7,.2,1.0,160)},
  timbre:()=>{for(let i=0;i<4;i++){tone(880,.12,'sine',.08,i*.3);tone(660,.12,'sine',.08,i*.3+.14)}},
  dados:()=>{for(let i=0;i<6;i++)noise(.04,.25,i*.06,3000)},
  gana:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.07,i*.08))},
  pierde:()=>tone(220,.5,'sawtooth',.05,0,-120),
  luces:()=>{[880,988,1175,1318,1568].forEach((f,i)=>tone(f,.1,'square',.04,i*.05))},
  papel:()=>noise(.25,.12,0,4000),
  msg:()=>{tone(1320,.08,'sine',.06);tone(1760,.08,'sine',.05,.08)},
  golpe:()=>noise(.2,.5,0,180),
  zumbido:()=>{tone(118,.16,'sawtooth',.018);tone(236,.12,'square',.008,.02);noise(.03,.05,0,5000)}
};
EM.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};

/* ---------- voces ---------- */
let vozAudio=null;
function playVoz(id){
  if(vozAudio){vozAudio.pause();vozAudio=null}
  const url=(window.VOCES||{})[id];
  if(!G.voz||!url)return null;
  try{vozAudio=new Audio(url);vozAudio.play().catch(()=>{})}catch(e){vozAudio=null}
  return vozAudio;
}

/* ---------- análisis del guion ---------- */
function parse(src,pre){
  const out=[],labels={},seen={};
  const lines=src.split('\n');
  for(let i=0;i<lines.length;i++){
    let l=lines[i].replace(/\s+$/,'');const t=l.trim();
    if(!t||t.startsWith('//'))continue;
    if(t.startsWith('# ')){labels[t.slice(2).trim()]=out.length;continue}
    if(t.startsWith('@')){
      const sp=t.indexOf(' ');const cmd=sp<0?t.slice(1):t.slice(1,sp);const arg=sp<0?'':t.slice(sp+1).trim();
      if(cmd==='choice'){const opts=[];while(i+1<lines.length&&lines[i+1].trim().startsWith('- ')){i++;const s=lines[i].trim().slice(2);const m=s.split('->');const txt=m[0].trim();let lab=null,set=null,cond=null;if(m[1]){const r=m[1].split('|');lab=r[0].trim()||null;set=r[1]?r[1].trim():null}const cm=txt.match(/^\[([^\]]+)\]\s*(.*)$/);opts.push(cm?{text:cm[2],cond:cm[1],label:lab,set}:{text:txt,label:lab,set})}out.push({t:'choice',opts});continue}
      if(cmd==='wa'||cmd==='notas'){const msgs=[];while(i+1<lines.length&&!lines[i+1].trim().startsWith('@/')){i++;const s=lines[i].trim();if(!s)continue;msgs.push(s)}i++;out.push({t:cmd,arg,msgs});continue}
      out.push({t:cmd,arg});continue;
    }
    const m=t.match(/^([a-z~]+)(?:\/([a-z]+))?:\s?(.*)$/);
    if(m){const who=m[1],text=m[3];let id=pre+'-'+hash(who+'|'+text);while(seen[id])id+='x';seen[id]=1;out.push({t:'say',who,ex:m[2]||null,text,id});continue}
    console.warn('línea sin sentido',pre,t);
  }
  return {cmds:out,labels};
}
EM.parse=parse;
EM.cap=function(n,o){o.n=n;o.p=parse(o.guion,'c'+n);CAPS[n]=o};

/* ---------- escena ---------- */
let bgFlip=false;
function setBg(name,arg,inst){
  if(!name)return;
  const fn=ARTE.F[name];if(!fn){console.warn('fondo',name);return}
  G.scene.bg=name;G.scene.arg=arg||null;
  const a=$('#bgA'),b=$('#bgB');const top=bgFlip?a:b,bot=bgFlip?b:a;bgFlip=!bgFlip;
  top.innerHTML=fn(arg);top.style.transition=inst?'none':'';top.style.opacity=0;top.style.zIndex=1;bot.style.zIndex=0;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{top.style.opacity=1;setTimeout(()=>{if(bot.style.zIndex==='0')bot.style.opacity=0},900)}));
}
EM.setBg=setBg;
const EXP={n:{},s:{smile:1},l:{look:-1},r:{look:1},d:{down:1},f:{brow:-1,smile:-1},u:{brow:1},ls:{look:-1,smile:1},ld:{look:-1,down:1},sd:{smile:-1,down:1},cara:{cara:1}};
function showChar(key,pos,ex,inst){
  let el=$('#chars').querySelector(`[data-k="${key}"]`);
  const x=POS[pos||'c']??50;
  if(!el){el=document.createElement('div');el.className='ch in';el.dataset.k=key;el.style.left=x+'%';$('#chars').appendChild(el);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('in')));if(inst)el.classList.remove('in')}
  el.style.left=x+'%';
  if(ex!==undefined&&ex!==el.dataset.ex||!el.innerHTML){el.dataset.ex=ex||'n';el.innerHTML=ARTE.persona(key,EXP[ex||'n']||{})}
  G.scene.chars[key]={pos:pos||'c',ex:el.dataset.ex};
}
function hideChar(key){
  const els=key?[...$('#chars').querySelectorAll(`[data-k="${key}"]`)]:[...$('#chars').children];
  els.forEach(el=>{el.classList.add('in');setTimeout(()=>el.remove(),500);delete G.scene.chars[el.dataset.k]});
}
EM.showChar=showChar;EM.hideChar=hideChar;
function focus(who){[...$('#chars').children].forEach(el=>el.classList.toggle('dim',!!who&&el.dataset.k!==who&&NOMBRES[who]!==undefined&&who!=='dani'))}
function setImg(name){const c=$('#cut');if(!name){c.innerHTML='';return}const fn=ARTE.I[name];c.innerHTML=fn?`<div class="ins">${fn()}</div>`:''}
EM.setImg=setImg;

/* ---------- clic y avance ---------- */
let clickRes=null;
function nextClick(){return new Promise(r=>{clickRes=r})}
EM.nextClick=nextClick;
function fireClick(){if(clickRes){const r=clickRes;clickRes=null;r()}}
let typing=null;
st.addEventListener('pointerup',e=>{
  if(!$('#panel').hidden||!$('#title').hidden)return;
  if(e.target.closest('button,input,select,textarea,a,label,#hud,#choices'))return;
  if(e.target.closest('#game')&&$('#box').hidden&&$('#phone').hidden)return;
  if(typing){typing();return}
  fireClick();
});
addEventListener('keydown',e=>{
  {const ch=$('#choices');if(ch&&!ch.hidden&&/^[1-9]$/.test(e.key)){const b=ch.querySelectorAll('button')[+e.key-1];if(b&&!b.disabled){e.preventDefault();b.click()}return}}
  if(!$('#panel').hidden){if(e.key==='Escape')closePanel();return}
  if(!$('#title').hidden)return;
  if(e.target.closest&&e.target.closest('input,textarea'))return;
  if(e.key===' '||e.key==='Enter'){if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&e.key==='Enter')return;e.preventDefault();if(typing){typing();return}fireClick()}
});

async function say(who,text,id,ex){
  const box=$('#box');box.hidden=false;
  const narr=who==='n',song=who==='~';
  box.className=narr?'narr':song?'song':'';
  const w=$('#who');w.textContent=narr||song?'':(NOMBRES[who]||who);w.style.color=COLOR[who]||'';const hab=narr||song?'transparent':(COLOR[who]||'#8a86a0');if(box.dataset.hab!==hab){box.dataset.hab=hab;box.classList.remove('prende');void box.offsetWidth;box.classList.add('prende');if(hab!=='transparent')EM.sfx('zumbido')}box.style.setProperty('--hab',hab);
  if(ex&&$('#chars').querySelector(`[data-k="${who}"]`))showChar(who,G.scene.chars[who].pos,ex);
  focus(narr||song?null:who);
  G.log.push({who:narr?'':song?'♪':(NOMBRES[who]||who),text});if(G.log.length>300)G.log.shift();
  const el=$('#say');const v=playVoz(id);
  let i=0,done=false;
  box.classList.remove('done');
  await new Promise(res=>{
    const sp=G.fast?4:26;
    const step=()=>{if(done)return;i+=2;el.textContent=text.slice(0,i);if(i>=text.length){fin()}else setTimeout(step,sp)};
    const fin=()=>{done=true;typing=null;el.textContent=text;res()};
    typing=fin;el.textContent='';step();
  });
  box.classList.add('done');
  if(G.auto){
    const ms=Math.max(1500,text.length*55);
    await Promise.race([nextClick(),new Promise(r=>{const t=setTimeout(r,ms);if(v){v.onended=()=>{clearTimeout(t);setTimeout(r,600)}}})]);
    clickRes=null;
  }else await nextClick();
  if(vozAudio&&!G.auto){vozAudio.pause()}
}
EM.say=(who,text,id)=>say(who,text,id||('x-'+hash(who+text)));
function hideBox(){$('#box').hidden=true}
EM.hideBox=hideBox;

function choose(opts){
  return new Promise(res=>{
    const c=$('#choices');c.innerHTML='';c.hidden=false;
    opts.forEach((o,k)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span class="talon" aria-hidden="true"><small>Nº</small>${k+1}</span><span class="tx">${esc(o.text)}</span>`;b.onclick=e=>{e.stopPropagation();if(c.dataset.ya)return;c.dataset.ya=1;b.classList.add('elegida');c.classList.add('cerrando');EM.sfx('ficha');setTimeout(()=>{c.hidden=true;c.innerHTML='';c.classList.remove('cerrando');delete c.dataset.ya;res(k)},260)};c.appendChild(b)});EM.sfx('zumbido');
    c.querySelector('button').focus({preventScroll:true});
  });
}
EM.choose=choose;

function toast(t,ms=2200){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,ms)}
EM.toast=toast;

/* ---------- condiciones y variables ---------- */
function val(n){n=n.trim();if(/^-?\d+(\.\d+)?$/.test(n))return +n;if(n in G.vars)return G.vars[n];return G.flags[n]||0}
function cond(c){
  return c.split('&').every(part=>part.split('/').some(p=>{p=p.trim();if(p.startsWith('!'))return !val(p.slice(1));const m=p.match(/^([\w.]+)\s*(>=|<=|==|!=|>|<)\s*(-?[\w.]+)$/);if(!m)return !!val(p);const a=val(m[1]),b=val(m[3]);return m[2]==='>='?a>=b:m[2]==='<='?a<=b:m[2]==='=='?a==b:m[2]==='!='?a!=b:m[2]==='>'?a>b:a<b}));
}
EM.cond=cond;
function setv(expr){
  expr.split(',').forEach(e=>{e=e.trim();if(!e)return;let m=e.match(/^(\w+)\s*([+-])\s*(\d+)$/);if(m){const k=m[1];const cur=val(k);const nv=cur+(m[2]==='+'?1:-1)*(+m[3]);if(k in G.vars)G.vars[k]=nv;else G.flags[k]=nv;return}m=e.match(/^(\w+)\s*=\s*(-?\d+)$/);if(m){if(m[1] in G.vars)G.vars[m[1]]=+m[2];else G.flags[m[1]]=+m[2];return}G.flags[e]=1});
}
EM.setv=setv;

/* ---------- teléfono ---------- */
async function phone(contact,msgs,kind){
  const ph=$('#phone');ph.hidden=false;ph.className=kind==='notas'?'note':'';
  const ini=(contact||'?').trim()[0]||'?';
  let min=37+Math.floor(Math.random()*12);const hora=()=>`11:${String(min%60).padStart(2,'0')} p. m.`;
  const barra=`<div class="sb"><span>${hora().replace(' p. m.','')}</span><span class="sbi"><i class="sen"></i><i class="wifi"></i><i class="bat"></i></span></div>`;
  ph.innerHTML=kind==='notas'?`${barra}<div class="top"><span class="atras">‹ Notas</span><b>${esc(contact)}</b></div><div class="msgs"></div>`:
    `${barra}<div class="top"><span class="atras">‹</span>${(()=>{const f={tavo:'av-tavo',vale:'av-vale',valeria:'av-vale',mamá:'av-mama',mama:'av-mama',socio:'av-ramiro',ramiro:'av-ramiro',padrino:'av-ramiro',lucía:'av-lucia',lucia:'av-lucia','la jugada':'av-jugada'}[String(contact).toLowerCase()];return f&&ARTE.hay&&ARTE.hay(f)?`<span class="av" style="background:center/cover url(${ARTE.l2(f)})"></span>`:`<span class="av">${esc(ini)}</span>`})()}<span class="who"><b>${esc(contact)}</b><small class="est">en línea</small></span><span class="ico"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z" fill="currentColor"/></svg></span></div><div class="msgs"><div class="m sys fecha">Hoy</div></div><div class="bar"><span class="emo"><svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="1.3" fill="currentColor"/><circle cx="15" cy="10" r="1.3" fill="currentColor"/><path d="M8 14.5q4 3.5 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span><div class="field"></div><span class="mic"><svg viewBox="0 0 24 24" width="22" height="22"><rect x="9" y="3" width="6" height="11" rx="3" fill="#fff"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></span></div>`;
  const box=ph.querySelector('.msgs'),field=ph.querySelector('.field'),est=ph.querySelector('.est');
  hideBox();focus(null);
  const add=(cls,t)=>{const d=document.createElement('div');d.className='m '+cls;d.textContent=t;
    if(cls==='in'||cls==='out'){min++;const h=document.createElement('span');h.className='hr';h.textContent=hora()+(cls==='out'?' ✓✓':'');d.appendChild(h)}
    box.appendChild(d);while(box.children.length>9)box.firstChild.remove();return d};
  const escribe=async ms=>{const ty=document.createElement('div');ty.className='typing';ty.innerHTML='<i></i><i></i><i></i>';box.appendChild(ty);if(est)est.textContent='escribiendo…';await wait(ms);ty.remove();if(est)est.textContent='en línea'};
  for(const m of msgs){
    if(kind==='notas'){add('',m.replace(/^\|\s?/,''));EM.sfx('papel');await nextClick();continue}
    if(m.startsWith('..')){await escribe(900);continue}
    if(m.startsWith('= ')){add('sys',m.slice(2));await wait(300);continue}
    if(m.startsWith('< ')){await escribe(650);add('in',m.slice(2));EM.sfx('msg');G.log.push({who:contact,text:m.slice(2)});await nextClick();continue}
    if(m.startsWith('>~ ')){const t=m.slice(3);for(let i=1;i<=t.length;i++){field.textContent=t.slice(0,i);await wait(90)}await wait(700);for(let i=t.length;i>=0;i--){field.textContent=t.slice(0,i);await wait(45)}await nextClick();continue}
    if(m.startsWith('> ')){const t=m.slice(2);for(let i=1;i<=t.length;i+=2){field.textContent=t.slice(0,i);await wait(35)}field.textContent='';add('out',t);G.log.push({who:'Dani',text:t});await nextClick();continue}
  }
  ph.hidden=true;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
EM.esc=esc;EM.phone=phone;

/* ---------- servilletas ---------- */
function napHTML(id,open){
  const n=NAPS[id];if(!n)return '';
  return `<div class="nap"><h4>${esc(n.t)}</h4><div class="dib">${n.dib(G)}<div class="fr">${n.fr}</div></div>
  <div class="why" ${open?'':'hidden'}>${n.why(G)}</div>
  <div class="row"><button type="button" class="pq" ${open?'hidden':''}>¿Y por qué?</button><button type="button" class="cl">Guardarla</button></div></div>`;
}
function showNap(id,fromOffer){
  return new Promise(res=>{
    const p=$('#panel');p.hidden=false;p.innerHTML=napHTML(id,false);
    p.querySelector('.pq').onclick=()=>{p.querySelector('.why').hidden=false;p.querySelector('.pq').hidden=true;G.naps[id]='porque';const n=NAPS[id];if(n.init)n.init(p.querySelector('.why'),G);EM.sfx('papel');save()};
    p.querySelector('.cl').onclick=()=>{p.hidden=true;p.innerHTML='';res()};
    EM.sfx('papel');
  });
}
EM.showNap=showNap;
async function offerNap(id){
  hideBox();
  const k=await choose([{text:'Abrir la servilleta'},{text:'Guardarla'}]);
  if(k===0){if(!G.naps[id]){G.vars.curiosidad++}G.naps[id]=G.naps[id]||'abierta';await showNap(id,true)}
  else{G.naps[id]=G.naps[id]||'guardada'}
  save();
}
EM.offerNap=offerNap;

/* ---------- ejecución ---------- */
let running=false,runToken=0;
async function run(n,from=0){
  const my=++runToken;running=true;
  G.cap=n;const cap=CAPS[n];if(!cap){console.error('cap',n);return}
  G.pc=from;
  const {cmds,labels}=cap.p;
  while(G.pc<cmds.length&&my===runToken){
    const c=cmds[G.pc++];
    try{
      switch(c.t){
        case 'say':save(G.pc-1);await say(c.who,c.text.replace(/\{(\w+)\}/g,(m,k)=>G.data.txt&&G.data.txt[k]!=null?G.data.txt[k]:({vueltas:'varias',giros:'muchos'}[k]??m)),c.id,c.ex);break;
        case 'bg':{const [nm,ar]=c.arg.split(/\s+/);setBg(nm,ar);await wait(350);break}
        case 'show':c.arg.split(/\s+/).forEach(s=>{const [k,p,e]=s.split(':');showChar(k,p||'c',e||'n')});await wait(250);break;
        case 'hide':hideChar(c.arg||null);await wait(300);break;
        case 'move':c.arg.split(/\s+/).forEach(s=>{const [k,p]=s.split(':');showChar(k,p)});await wait(500);break;
        case 'pause':hideBox();await wait((+c.arg||1)*1000);break;
        case 'beat':await wait((+c.arg||1)*1000);break;
        case 'sfx':EM.sfx(c.arg);break;
        case 'img':if(c.arg)EM.sfx('papel');setImg(c.arg);break;
        case 'fx':fx(c.arg);break;
        case 'wa':save(G.pc-1);await phone(c.arg,c.msgs,'wa');break;
        case 'notas':await phone(c.arg,c.msgs,'notas');break;
        case 'choice':{save(G.pc-1);hideBox();const ok=c.opts.filter(o=>!o.cond||cond(o.cond));const k=await choose(ok);const o=ok[k];G.log.push({who:'›',text:o.text});if(o.set)setv(o.set);if(o.label)jump(cap,o.label);break}
        case 'if':{const [cd,lab]=c.arg.split('->').map(s=>s.trim());if(cond(cd))jump(cap,lab);break}
        case 'goto':jump(cap,c.arg);break;
        case 'set':setv(c.arg);break;
        case 'nap':save(G.pc-1);await offerNap(c.arg);break;
        case 'card':{hideBox();const [a,b]=c.arg.split('|');await card(a.trim(),(b||'').trim());break}
        case 'game':{save(G.pc-1);hideBox();focus(null);const [nm,...rest]=c.arg.split(/\s+/);await game(nm,rest);break}
        case 'call':{const [nm,...rest]=c.arg.split(/\s+/);hideBox();if(HOOKS[nm])await HOOKS[nm](rest);break}
        case 'hidebox':hideBox();break;
        case 'cap':{hideBox();await goCap(+c.arg);return}
        case 'fin':{hideBox();if(HOOKS.fin)await HOOKS.fin(c.arg);return}
        default:console.warn('cmd',c.t);
      }
    }catch(err){console.error(err)}
  }
}
function jump(cap,lab){if(!(lab in cap.p.labels)){console.error('etiqueta',lab);return}G.pc=cap.p.labels[lab]}
EM.run=run;
function fx(k){
  if(k==='shake'){st.animate([{transform:st.style.transform},{transform:st.style.transform+' translate(8px,0)'},{transform:st.style.transform+' translate(-8px,0)'},{transform:st.style.transform}],{duration:300})}
  if(k==='negro')$('#fade').classList.add('on');
  if(k==='luz')$('#fade').classList.remove('on');
}
EM.fx=fx;
async function card(a,b){
  const c=$('#card');c.hidden=false;const capN=['Prólogo','Capítulo uno','Capítulo dos','Capítulo tres','Capítulo cuatro','Capítulo cinco','Capítulo seis','Capítulo siete'][G.cap];const esCap=CAPS[G.cap]&&CAPS[G.cap].titulo===a;
  c.innerHTML=`<div>${esCap&&capN?`<small class="cKick">${capN}</small>`:''}<h2>${esc(a)}</h2>${b?`<p>${esc(b)}</p>`:''}${esCap?'<i class="cRaya"></i>':''}</div>`;EM.sfx('zumbido');setTimeout(()=>EM.sfx('zumbido'),380);
  await wait(600);await Promise.race([nextClick(),wait(3200)]);clickRes=null;
  c.hidden=true;
}
EM.card=card;
async function game(nm,args){
  const g=$('#game');g.hidden=false;g.innerHTML='';
  $('#hud').hidden=false;
  try{if(GAMES[nm])await GAMES[nm](g,args);else console.error('juego',nm)}catch(e){console.error(e)}
  g.hidden=true;g.innerHTML='';
}
EM.game=game;
async function goCap(n){
  $('#fade').classList.add('on');await wait(800);
  hideChar();setImg(null);$('#phone').hidden=true;
  G.cap=n;G.pc=0;markMax(n);save(0);
  const c=CAPS[n];$('#fade').classList.remove('on');
  await card(c.titulo,c.fecha);
  run(n,0);
}
EM.goCap=goCap;

/* ---------- guardado ---------- */
const KEY='elmargen-v1';
function save(pc){
  if(pc!==undefined)G.savePc=pc;
  const pc0=G.savePc??G.pc,cm=CAPS[G.cap]&&CAPS[G.cap].p.cmds[pc0];
  const d={ver:2,cap:G.cap,pc:pc0,ref:cm?huella(cm):'',vars:G.vars,flags:G.flags,naps:G.naps,data:G.data,scene:G.scene,voz:G.voz};
  try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}
  G.snap=d;
}
EM.save=save;
function huella(x){return x.t+'|'+(x.who||'')+'|'+(x.text||x.arg||'')}
/* partidas guardadas antes del 27-dic: cómo se corrieron las líneas de cada capítulo */
const CORRE={"0": [[0, 0], [20, 1], [27, 3], [34, 4], [35, 5], [45, 6]], "2": [[0, 0], [83, 1], [85, 2]]};
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d)ubica(d);return d}catch(e){return null}}
function ubica(d){const c=CAPS[d.cap];if(!c){d.cap=0;d.pc=0;d.aviso='Tu partida guardada era de una versión anterior. Retomas desde el prólogo.';return}
  const cmds=c.p.cmds;let pc=d.pc||0;
  if(!d.ver&&CORRE[d.cap]){let dl=0;for(const [k,v] of CORRE[d.cap])if(pc>=k)dl=v;pc+=dl}
  if(d.ref){if(!cmds[pc]||huella(cmds[pc])!==d.ref){let hit=-1;for(let r=1;r<cmds.length&&hit<0;r++){for(const q of [pc-r,pc+r])if(cmds[q]&&huella(cmds[q])===d.ref){hit=q;break}}
    if(hit>=0)pc=hit;else{pc=0;d.aviso='El juego se actualizó y cambió esta parte. Retomas desde el inicio del capítulo.'}}}
  if(pc>=cmds.length){pc=0;d.aviso='El juego se actualizó. Retomas desde el inicio del capítulo.'}
  d.pc=pc;d.ver=2}
EM.load=load;
function markMax(n){try{const m=+localStorage.getItem(KEY+'-max')||0;if(n>m)localStorage.setItem(KEY+'-max',n)}catch(e){}}
EM.maxCap=()=>{try{return +localStorage.getItem(KEY+'-max')||0}catch(e){return 0}};
try{window.claude?.hot?.snapshot?.(()=>G.snap||{})}catch(e){}
function restore(d){
  Object.assign(G.vars,d.vars||{});G.flags=d.flags||{};G.naps=d.naps||{};G.data=d.data||{};G.voz=d.voz!==false;
  const sc=d.scene||{};hideChar();if(sc.bg)setBg(sc.bg,sc.arg,true);
  for(const k in sc.chars||{})showChar(k,sc.chars[k].pos,sc.chars[k].ex,true);
}
EM.reset=function(){G.vars={margen:0,tavo:0,verdad:0,curiosidad:0};G.flags={};G.naps={};G.data={};G.log=[];G.scene={bg:null,arg:null,chars:{}};hideChar();setImg(null)};
EM.start=async function(n,from,d){
  $('#title').hidden=true;$('#hud').hidden=false;$('#panel').hidden=true;$('#phone').hidden=true;$('#choices').hidden=true;$('#game').hidden=true;$('#card').hidden=true;
  runToken++;clickRes=null;typing=null;
  {const t=$('#capTag');if(t&&CAPS[n])t.textContent=(n?'Cap. '+n:'Prólogo')+' · '+CAPS[n].titulo;}
  if(d){restore(d);run(n,from)}else{markMax(n);G.cap=n;save(0);await card(CAPS[n].titulo,CAPS[n].fecha);run(n,0)}
};

/* ---------- paneles ---------- */
function openPanel(html){const p=$('#panel');p.hidden=false;p.innerHTML=`<button type="button" class="x">Cerrar</button>`+html;p.querySelector('.x').onclick=closePanel;return p}
function closePanel(){const p=$('#panel');p.hidden=true;p.innerHTML=''}
EM.openPanel=openPanel;EM.closePanel=closePanel;
$('#bLog').onclick=e=>{e.stopPropagation();openPanel(`<h3>Historial</h3><div class="log">${G.log.slice(-80).map(l=>`<p>${l.who?`<b>${esc(l.who)}</b>`:''}${l.who===''?`<i>${esc(l.text)}</i>`:esc(l.text)}</p>`).join('')}</div>`);const p=$('#panel');p.scrollTop=p.scrollHeight};
function napList(){
  const ids=Object.keys(NAPS).filter(k=>G.naps[k]);
  const p=openPanel(`<h3>Cuaderno de servilletas</h3><p class="small">Las servilletas que Ramiro te ha dado. Ábrelas cuando quieras.</p>${ids.length?`<div class="naplist">${ids.map(k=>`<button type="button" data-k="${k}">${esc(NAPS[k].t)}</button>`).join('')}</div>`:'<p class="small">Todavía no tienes servilletas.</p>'}`);
  p.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const k=b.dataset.k;if(G.naps[k]==='guardada'){G.naps[k]='abierta';G.vars.curiosidad++;save()}await showNap(k);napList()});
}
EM.napList=napList;
$('#bNap').onclick=e=>{e.stopPropagation();napList()};
$('#bAuto').onclick=e=>{e.stopPropagation();G.auto=!G.auto;$('#bAuto').setAttribute('aria-pressed',G.auto);if(G.auto)fireClick()};
$('#bMenu').onclick=e=>{e.stopPropagation();
  const c=CAPS[G.cap],donde=c?(G.cap?'Capítulo '+G.cap:'Prólogo')+' · '+c.titulo:'';
  const nNaps=Object.keys(G.naps).length,hayVoz=Object.keys(window.VOCES||{}).length>0;
  const sw=(id,t,on,sub)=>`<label class="sw"><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" role="switch" id="${id}" ${on?'checked':''}><i aria-hidden="true"></i></label>`;
  const p=openPanel(`<h3>Menú</h3><div class="menu">
   <div class="mCol">
    <div class="mDonde"><small>Vas en</small><b>${esc(donde)}</b><span>La partida se guarda sola en este navegador.</span></div>
    <button type="button" class="pri grande" id="mSeguir">Seguir jugando</button>
    <div class="mPar"><button type="button" id="mLog">Historial</button><button type="button" id="mNaps">Servilletas${nNaps?` · ${nNaps}`:''}</button></div>
    <button type="button" id="mTit">Volver al título</button>
   </div>
   <div class="mCol mAjustes">
    <div class="mLbl">Ajustes</div>
    ${sw('mFast','Texto rápido',G.fast,'El texto aparece de una vez.')}
    ${hayVoz?sw('mVoz','Voces',G.voz,'Lee los diálogos en voz alta.'):''}
    ${EM.musicaHTML?EM.musicaHTML():''}
    <button type="button" id="mFull">Pantalla completa</button>
   </div></div>`);
  if(EM.musicaUI)EM.musicaUI(p);
  p.querySelector('#mSeguir').onclick=closePanel;
  p.querySelector('#mLog').onclick=()=>$('#bLog').click();
  p.querySelector('#mNaps').onclick=()=>napList();
  p.querySelector('#mFast').onchange=ev=>{G.fast=ev.target.checked};
  const v=p.querySelector('#mVoz');if(v)v.onchange=ev=>{G.voz=ev.target.checked;save()};
  p.querySelector('#mFull').onclick=()=>{if(EM.sinFull){EM.toast('En iPhone: Compartir y luego «Agregar a inicio».',4200);return}EM.full();setTimeout(fit,400)};
  p.querySelector('#mTit').onclick=()=>{closePanel();runToken++;clickRes=null;typing=null;hideBox();$('#choices').hidden=true;$('#game').hidden=true;$('#game').innerHTML='';$('#phone').hidden=true;$('#hud').hidden=true;EM.titulo()};
};
})();
