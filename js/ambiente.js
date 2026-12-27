/* El margen — ambiente: movimiento de escena (paneo, parallax, luces) y música sintetizada por escenario. Todo con código. */
(function(){
const $=s=>document.querySelector(s);
const TEMA={titulo:'titulo',calle:'calle',calleNoche:'calle',bus:'calle',carro:'calle',tavo:'calle',salon:'casino',mesa:'casino',pasillo:'casino',
  patio:'novena',pesebre:'novena',parroquia:'novena',casa:'casa',cuarto:'casa',oficina:'oficina',feria:'feria',sala:'sala',cabina:'sala',negro:null};
const LUZ={salon:'neon',mesa:'lampara',pasillo:'neon',sala:'neon',cabina:'pantallas',feria:'bombillos',patio:'bombillos',pesebre:'velas',
  calleNoche:'faros',calle:'faros',bus:'postes',carro:'postes',casa:'tarde',cuarto:'pantalla',oficina:'ventilador',parroquia:'velas',tavo:'faros'};
/* ---------- movimiento ---------- */
const css=document.createElement('style');css.textContent=`
#bgA>svg,#bgB>svg{animation:kb 26s ease-in-out infinite alternate;transform-origin:50% 55%}
#bgB>svg{animation-duration:31s;animation-direction:alternate-reverse}
@keyframes kb{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.08) translate(-1.6%,-.8%)}}
#chars{animation:par 26s ease-in-out infinite alternate}
@keyframes par{from{transform:translateX(0)}to{transform:translateX(12px)}}
#luz{position:absolute;inset:0;pointer-events:none;z-index:2;mix-blend-mode:screen;transition:opacity 1.2s}
#luz i{position:absolute;display:block;border-radius:50%;filter:blur(40px)}
#luz.neon i{width:420px;height:300px;animation:neon 7s ease-in-out infinite alternate}
#luz.neon i:nth-child(1){left:-80px;top:40px;background:#ff2a6a55}
#luz.neon i:nth-child(2){right:-60px;top:120px;background:#2ad8ff44;animation-delay:-3s}
#luz.neon i:nth-child(3){left:40%;top:-120px;background:#ffd34e33;animation-delay:-5s}
@keyframes neon{0%{opacity:.35}45%{opacity:1}48%{opacity:.6}52%{opacity:1}100%{opacity:.5;transform:translateX(40px)}}
#luz.lampara i{left:30%;top:-160px;width:520px;height:520px;background:#ffd99a3a;animation:lamp 5s ease-in-out infinite alternate}
@keyframes lamp{to{opacity:.65;transform:translateX(18px)}}
#luz.bombillos i{width:70px;height:70px;filter:blur(18px);animation:bom 2.4s steps(2) infinite}
${Array.from({length:9},(_,k)=>`#luz.bombillos i:nth-child(${k+1}){left:${6+k*11}%;top:${12+(k%3)*4}%;background:${['#ff5a4e','#ffd34e','#4ee38a','#4eb6ff','#ff7ad1'][k%5]}88;animation-delay:${-k*.37}s}`).join('')}
@keyframes bom{50%{opacity:.25}}
#luz.velas i{width:160px;height:200px;bottom:80px;background:#ffb04a44;filter:blur(30px);animation:vela 1.7s ease-in-out infinite alternate}
#luz.velas i:nth-child(1){left:22%}#luz.velas i:nth-child(2){left:58%;animation-delay:-.8s}
@keyframes vela{to{opacity:.55;transform:scale(.92,1.06)}}
#luz.faros i{width:900px;height:160px;top:62%;left:-900px;background:#ffd0a02e;filter:blur(30px);border-radius:40%;animation:faro 11s linear infinite}
#luz.faros i:nth-child(2){animation-delay:-6s;background:#ff505033;top:66%}
@keyframes faro{0%{left:-900px}35%,100%{left:1400px}}
#luz.postes i{width:150px;height:720px;top:0;left:-300px;background:#ffb46a1f;filter:blur(30px);border-radius:0;animation:poste 2.6s linear infinite}
#luz.postes i:nth-child(2){animation-delay:-1.3s}
@keyframes poste{to{left:1400px}}
#luz.pantallas i{width:600px;height:400px;left:30%;top:10%;background:#7ad0ff30;animation:pant .9s steps(3) infinite}
@keyframes pant{33%{opacity:.6}66%{opacity:.85}}
#luz.pantalla i{width:500px;height:400px;left:55%;top:20%;background:#9fd0ff28;animation:lamp 6s ease-in-out infinite alternate}
#luz.tarde i{width:700px;height:500px;left:-100px;top:-100px;background:#ffcf9a14;animation:lamp 12s ease-in-out infinite alternate}
#luz.ventilador i{width:500px;height:500px;left:35%;top:-60px;background:#fff0c822;animation:vent 1.1s linear infinite}
@keyframes vent{50%{opacity:.4}}
#bgA.entra>svg,#bgB.entra>svg{animation:entra 1.4s ease-out,kb 26s ease-in-out 1.4s infinite alternate}
@keyframes entra{from{transform:scale(1.12);filter:blur(3px)}to{transform:scale(1.02);filter:none}}
.musica{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:20px}
.musica input{width:220px}
@media (prefers-reduced-motion:reduce){#bgA>svg,#bgB>svg,#chars,#luz i{animation:none!important}}
`;document.head.appendChild(css);
const luz=document.createElement('div');luz.id='luz';
const stage=$('#stage')||document.body;const bgB=$('#bgB');
if(bgB&&bgB.parentNode)bgB.parentNode.insertBefore(luz,bgB.nextSibling);else stage.appendChild(luz);
let actual=null;
function aplicar(){
  const bg=EM.G.scene.bg;if(bg===actual)return;actual=bg;
  const k=LUZ[bg]||'';luz.className=k;luz.innerHTML=k?'<i></i>'.repeat(k==='bombillos'?9:3):'';
  [$('#bgA'),$('#bgB')].forEach(e=>{if(e&&e.style.zIndex==='1'){e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra')}});
  musica(TEMA[bg]===undefined?'casa':TEMA[bg]);
}
const mo=new MutationObserver(()=>setTimeout(aplicar,30));
['#bgA','#bgB'].forEach(s=>{const e=$(s);if(e)mo.observe(e,{childList:true})});
/* ---------- música ---------- */
let AC=null,master=null,bus=null,tema=null,paso=0,tSig=0,timer=null,vivo=false;
let vol=.5,mudo=false;
try{const v=localStorage.getItem('elmargen-vol');if(v!==null)vol=+v;mudo=localStorage.getItem('elmargen-mudo')==='1'}catch(e){}
function ctx(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=mudo?0:vol*.35;master.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
const hz=m=>440*Math.pow(2,(m-69)/12);
function nota(m,t,d,o={}){const a=AC;if(!a||!bus)return;const os=a.createOscillator(),g=a.createGain();os.type=o.tipo||'triangle';os.frequency.value=typeof m==='number'&&m<200?hz(m):m;if(o.det)os.detune.value=o.det;
  const v=o.v||.12,at=o.at||.01;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let out=g;if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;g.connect(f);out=f}
  os.connect(g);out.connect(bus);os.start(t);os.stop(t+d+.05)}
function ruido(t,d,v,f,tipo='highpass'){const a=AC;if(!a||!bus)return;const len=Math.max(1,Math.floor(a.sampleRate*d)),b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<len;i++)c[i]=(Math.random()*2-1);
  const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=b;fl.type=tipo;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(fl).connect(g).connect(bus);s.start(t)}
const pad=(ms,t,d,v=.05,lp=900)=>ms.forEach((m,i)=>{nota(m,t,d,{tipo:'sawtooth',v,at:d*.35,lp,det:i%2?7:-7})});
/* Cada tema: bpm y una función por semicorchea (paso 0..15 de un compás de cuatro tiempos). */
const TEMAS={
 titulo:{bpm:60,f(p,t,c){if(p===0)pad([[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,55]][c%4],t,4.2,.045,700);if(p%4===0&&Math.random()<.5)nota(84+[0,3,7,10][Math.floor(Math.random()*4)],t,.08,{tipo:'square',v:.02})}},
 casino:{bpm:72,f(p,t,c){if(p===0)pad([[45,52,60],[41,48,57],[43,50,59],[40,47,55]][c%4],t,3.4,.04,600);if(p===0||p===8)nota(33,t,1.4,{tipo:'sine',v:.12});
   if(Math.random()<.07){const b=79+[0,4,7,12,16][Math.floor(Math.random()*5)];for(let k=0;k<4;k++)nota(b+k*2,t+k*.06,.12,{tipo:'square',v:.018})}
   if(p%2===0&&Math.random()<.12)ruido(t,.03,.03,6000)}},
 sala:{bpm:96,f(p,t,c){if(p===0)nota(36,t,2.6,{tipo:'sine',v:.1});if(p%2===0)nota([69,72,76,79,81,84][(p*5+c*3)%6],t,.12,{tipo:'square',v:.02,lp:2400});
   if(p===4||p===12)ruido(t,.05,.04,3000);if(Math.random()<.05)for(let k=0;k<6;k++)nota(88+k,t+k*.04,.06,{tipo:'square',v:.015})}},
 feria:{bpm:100,f(p,t,c){const ch=[[48,52,55],[53,57,60],[55,59,62],[48,52,55]][c%4];
   if(p===0||p===10)nota(ch[0]-12,t,.35,{tipo:'triangle',v:.16});if(p===6||p===14)nota(ch[2]-12,t,.3,{tipo:'triangle',v:.13});
   if(p%4===2)ch.forEach(m=>nota(m+12,t,.12,{tipo:'square',v:.025,lp:2500}));
   if(p%2===0)ruido(t,.05,p%4===0?.05:.03,5000);if(p===12&&c%2)nota(ch[1]+24,t,.25,{tipo:'triangle',v:.05})}},
 novena:{bpm:84,f(p,t,c){const mel=[72,76,79,76,74,77,81,77,72,76,79,84,83,79,74,72];
   if(p%4===0){const i=(c%4)*4+p/4;nota(mel[i],t,.9,{tipo:'sine',v:.06});nota(mel[i]+12,t,.5,{tipo:'sine',v:.015})}
   if(p===0)pad([[48,55,64],[53,60,65],[55,62,67],[48,55,64]][c%4],t,3,.03,1200)}},
 casa:{bpm:66,f(p,t,c){if(p===0)pad([[45,52,60],[41,48,57],[48,55,64],[43,50,59]][c%4],t,3.8,.035,800);
   if((p===6||p===11)&&Math.random()<.6)nota([69,72,76,74][c%4]+(Math.random()<.5?0:-5),t,1.6,{tipo:'sine',v:.045})}},
 oficina:{bpm:60,f(p,t,c){if(p===0)nota(38,t,4,{tipo:'sine',v:.08});if(p%2===0)ruido(t,.25,.012,900,'lowpass');if(p===8&&c%2)nota(62,t,1.8,{tipo:'sine',v:.03})}},
 calle:{bpm:60,f(p,t,c){if(p%4===0)ruido(t,1.2,.03,300,'lowpass');if(p===0&&Math.random()<.25){const b=[64,60][c%2];nota(b,t+.3,.35,{tipo:'sawtooth',v:.012,lp:1200});nota(b-3,t+.7,.45,{tipo:'sawtooth',v:.012,lp:1200})}}}
};
function tick(){if(!AC||!tema)return;const T=TEMAS[tema];if(!T)return;const s=60/T.bpm/4;
  while(tSig<AC.currentTime+.25){try{T.f(paso%16,tSig,Math.floor(paso/16))}catch(e){}paso++;tSig+=s}}
function musica(t){tema=t;if(!vivo||!ctx())return;
  if(bus){const viejo=bus;viejo.gain.setTargetAtTime(0,AC.currentTime,.6);setTimeout(()=>{try{viejo.disconnect()}catch(e){}},3500)}
  bus=null;if(!t||!TEMAS[t])return;
  bus=AC.createGain();bus.gain.value=0;bus.connect(master);bus.gain.setTargetAtTime(1,AC.currentTime,.8);paso=0;tSig=AC.currentTime+.1;
  if(!timer)timer=setInterval(tick,90)}
function arrancar(){if(vivo)return;vivo=true;if(ctx())musica(tema||(EM.G.scene.bg?TEMA[EM.G.scene.bg]:'titulo'))}
addEventListener('pointerdown',arrancar,{capture:true});addEventListener('keydown',arrancar,{capture:true});
function aplicaVol(){if(master)master.gain.setTargetAtTime(mudo?0:vol*.35,AC.currentTime,.1);try{localStorage.setItem('elmargen-vol',vol);localStorage.setItem('elmargen-mudo',mudo?'1':'0')}catch(e){}}
EM.musicaHTML=()=>`<div class="musica">Música <input type="range" id="mMus" min="0" max="1" step="0.05" value="${vol}" aria-label="Volumen de la música"><button type="button" id="mMudo">${mudo?'Activar música':'Silenciar música'}</button></div>`;
EM.musicaUI=p=>{const r=p.querySelector('#mMus'),b=p.querySelector('#mMudo');if(!r||!b)return;
  r.oninput=()=>{vol=+r.value;if(mudo&&vol>0){mudo=false;b.textContent='Silenciar música'}aplicaVol()};
  b.onclick=()=>{mudo=!mudo;b.textContent=mudo?'Activar música':'Silenciar música';aplicaVol()}};
EM.musica=musica;EM.TEMA=TEMA;
/* botón en la pantalla de título */
const tb=$('#tBox');if(tb){const d=document.createElement('div');d.id='tMus';d.innerHTML=EM.musicaHTML();tb.appendChild(d);EM.musicaUI(d)}
tema='titulo';
})();
