/* El margen — minijuegos 0 a 2: la ruleta, la rifa, el puesto de dados. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const L=(id,who,text)=>{EM.LINEAS.push({id,who,text});return ()=>EM.say(who,text,id)};

/* =================== 0. LA RULETA Y EL SISTEMA =================== */
const ORDEN=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const ROJOS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const colorDe=n=>n===0?'verde':ROJOS.has(n)?'rojo':'negro';
EM.ROJOS=ROJOS;EM.ORDEN=ORDEN;
const R0={
  gana1:L('c0-r01','n','El crupier me empuja las fichas con un palo. No me mira.'),
  recupera:L('c0-r02','n','Pierdo, doblo, gano. Quedo veinte mil arriba. Como en el video.'),
  cero:L('c0-r03','n','Verde. En el video no había verde.'),
  r2:L('c0-r04','n','El crupier dice «hagan sus apuestas» con la misma voz de la primera vez.'),
  r4:L('c0-r05','n','Saco el sobre para contar. No necesito contar.'),
  limite:L('c0-r06','crupier','Máximo doscientos mil por casilla, joven.'),
  limite2:L('c0-r07','n','El video no decía qué hacer aquí.'),
  sinPlata:L('c0-r11','n','El sistema dice que doble. El sobre dice otra cosa.'),
  todo:L('c0-r08','n','Pongo lo que queda en el rojo. Todo junto, para no tener que contarlo.'),
  irmeMal1:L('c0-r09','n','Me paro. Miro la puerta. La plata no es mía.'),
  irmeMal2:L('c0-r10','n','Me siento otra vez.'),
  irmeBien:L('c0-r12','n','Me guardo el celular. Me siento otra vez.')
};
EM.R0=R0;
const LIM=200000,MIN=10000;
const FICHAS=[[10000,'#e9e9e9','#333'],[20000,'#c0303a','#fff'],[50000,'#1f7a4f','#fff'],[100000,'#1a1a1a','#fff'],[500000,'#6a3aa0','#fff']];
EM.FICHAS=FICHAS;
const corto=v=>v>=1000000?(v/1000000).toString().replace('.',',')+' M':(v/1000)+' mil';

function rueda(){
  const r1=190,r2=150,r3=108;const P=(r,t)=>`${(r*Math.sin(t)).toFixed(1)} ${(-r*Math.cos(t)).toFixed(1)}`;
  let o='';const a=2*Math.PI/37;
  ORDEN.forEach((n,i)=>{const t0=i*a-a/2,t1=i*a+a/2;const c=n===0?'#1f7a4f':ROJOS.has(n)?'#b8222c':'#141414';
    o+=`<path d="M${P(r1,t0)} A${r1} ${r1} 0 0 1 ${P(r1,t1)} L${P(r3,t1)} A${r3} ${r3} 0 0 0 ${P(r3,t0)}Z" fill="${c}" stroke="#d9b46a" stroke-width="1.5"/>`;
    o+=`<text x="0" y="${-r1+22}" transform="rotate(${(i*360/37).toFixed(2)})" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="19" fill="#fff">${n}</text>`;});
  return `<svg viewBox="-215 -215 430 430" width="430" height="430" style="overflow:visible">
   <circle r="212" fill="#4a2a14"/><circle r="200" fill="#2a160c"/>
   <g id="rw">${o}<circle r="${r3}" fill="#5a3418"/><circle r="70" fill="#7a4a22"/>${[0,1,2,3].map(i=>`<rect x="-5" y="-96" width="10" height="84" rx="4" fill="#d9b46a" transform="rotate(${i*90})"/>`).join('')}<circle r="22" fill="#d9b46a"/></g>
   <g id="rb"><circle id="rbb" cx="0" cy="-200" r="9" fill="#faf6ec"/></g>
  </svg>`;
}

GAMES.ruleta=function(el){return new Promise(async fin=>{
  const D=G.data;
  D.sobre=D.sobre??1800000;D.cambio=D.cambio||(G.flags.prudente?100000:200000);D.fichas=D.fichas??Math.min(D.cambio,D.sobre);D.vueltas=D.vueltas||0;D.giros=D.giros||0;D.racha=D.racha||0;D.noche=D.noche||[1800000];D.marcador=D.marcador||[];D.sis=D.sis||20000;D.ev=D.ev||{};
  let apuestas={},ficha=20000,girando=false,ultimas={};
  el.innerHTML=`<div class="gwrap">
   <div class="ghead"><span>Fichas</span><span class="big" id="rFic"></span><span>En la mesa</span><span class="big" id="rMesa"></span><span>Sobre</span><span class="big" id="rSob"></span><span class="sp"></span><span id="rMarc" style="display:flex;gap:5px;margin-right:330px"></span></div>
   <div style="flex:1;position:relative">
     <div id="rWheel" style="position:absolute;left:24px;top:22px"></div>
     <div id="rRes" style="position:absolute;left:150px;top:470px;width:200px;text-align:center;font:700 40px 'Barlow Condensed'"></div>
     <div id="rBoard" style="position:absolute;left:478px;top:40px;width:780px"></div>
     <div class="hint" style="position:absolute;left:478px;top:400px;width:780px">Toca una ficha y después una casilla, o arrástrala. Mínimo 10.000; máximo 200.000 por casilla. El rojo paga lo mismo que apuestas.</div>
   </div>
   <div class="gfoot r2foot"><div id="rChips" style="display:flex;gap:10px"></div><span class="sp"></span>
     <button type="button" id="rCaja"></button><button type="button" id="rSis"></button><button type="button" id="rQuita">Quitar</button><button type="button" id="rIr">Irme</button><button type="button" id="rAuto" hidden>Seguir con el sistema</button><button type="button" class="pri" id="rGo">Girar</button></div></div>`;
  const $=s=>el.querySelector(s);
  $('#rWheel').innerHTML=rueda();
  // tablero
  const cell=(k,label,x,y,w,h,bg,fs=26)=>`<div class="rc" data-k="${k}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg};border:2px solid #d9e8dc;display:grid;place-items:center;font:700 ${fs}px 'Barlow Condensed';color:#fff;cursor:pointer"><span>${label}</span><i class="st" style="position:absolute;inset:auto 0 2px 0;text-align:center;font:700 16px 'Barlow Condensed';font-style:normal;color:#ffe9a8"></i></div>`;
  let b='';const cw=60,ch=78,x0=56;
  b+=cell('n0','0',0,0,56,ch*3,'#1f7a4f',30);
  for(let c=0;c<12;c++)for(let r=0;r<3;r++){const n=c*3+(3-r);b+=cell('n'+n,n,x0+c*cw,r*ch,cw,ch,ROJOS.has(n)?'#b8222c':'#141414')}
  ['1.ª docena','2.ª docena','3.ª docena'].forEach((t,i)=>b+=cell('d'+(i+1),t,x0+i*cw*4,ch*3,cw*4,58,'#0e4a30',24));
  [['bajo','1 a 18','#0e4a30'],['par','Par','#0e4a30'],['rojo','Rojo','#b8222c'],['negro','Negro','#141414'],['impar','Impar','#0e4a30'],['alto','19 a 36','#0e4a30']].forEach(([k,t,c],i)=>b+=cell(k,t,x0+i*cw*2,ch*3+58,cw*2,62,c,26));
  $('#rBoard').innerHTML=`<div style="position:relative;height:${ch*3+120}px">${b}</div>`;
  $('#rChips').innerHTML=FICHAS.filter(f=>f[0]<=LIM).map(([v,c,t])=>`<button type="button" class="chip" data-v="${v}" style="background:${c};color:${t}">${corto(v)}</button>`).join('');
  const chips=[...el.querySelectorAll('.chip')];
  const selChip=v=>{ficha=v;chips.forEach(c=>c.classList.toggle('sel',+c.dataset.v===v))};selChip(20000);
  const total=()=>Object.values(apuestas).reduce((a,b)=>a+b,0);
  function pinta(){
    $('#rFic').textContent=fmt(D.fichas-total());$('#rMesa').textContent=fmt(total());$('#rSob').textContent=fmt(D.sobre-D.fichas);
    {const l=Math.min(D.cambio,D.sobre-D.fichas);$('#rCaja').textContent=l>=MIN?`Ir a la caja (+${corto(l)})`:'El sobre está vacío';$('#rCaja').disabled=girando||l<MIN||D.forzado;$('#rAuto').hidden=D.giros<12||D.forzado;$('#rAuto').disabled=girando}
    el.querySelectorAll('.rc').forEach(c=>{const v=apuestas[c.dataset.k]||0;c.querySelector('.st').textContent=v?corto(v):'';c.style.boxShadow=v?'inset 0 0 0 4px #e8b04a':'none'});
    $('#rMarc').innerHTML=D.marcador.slice(-12).map(n=>`<span style="width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:700 18px 'Barlow Condensed';background:${n===0?'#1f7a4f':ROJOS.has(n)?'#b8222c':'#141414'};border:2px solid #d9b46a">${n}</span>`).join('');
    const s=D.sis;const nope=s>LIM||s>D.fichas;
    $('#rSis').textContent=nope?'Sistema: no alcanza':`Sistema: rojo ${corto(s)}`;$('#rSis').disabled=girando||nope||D.forzado;
    $('#rGo').disabled=girando||total()<MIN||D.forzado&&!apuestas.rojo&&total()<D.sobre;$('#rQuita').disabled=girando||!total()||D.forzado;
    $('#rIr').disabled=girando||D.irse||D.racha>0;$('#rIr').hidden=!!D.irse||D.racha>0;
    chips.forEach(c=>c.disabled=girando||D.forzado);
  }
  function pon(k,v){
    if(girando||D.forzado)return;
    const disp=D.fichas-total();if(v>disp){v=disp}
    if(v<=0){EM.toast('No queda más en el sobre.');return}
    if((apuestas[k]||0)+v>LIM){EM.toast('Máximo de la mesa: doscientos mil por casilla.');return}
    apuestas[k]=(apuestas[k]||0)+v;EM.sfx('ficha');pinta();
  }
  el.querySelectorAll('.rc').forEach(c=>c.addEventListener('click',()=>pon(c.dataset.k,ficha)));
  // arrastrar fichas
  chips.forEach(c=>{
    c.addEventListener('click',()=>selChip(+c.dataset.v));
    c.addEventListener('pointerdown',e=>{
      if(c.disabled)return;const v=+c.dataset.v;let ghost=null,moved=false;const sx=e.clientX,sy=e.clientY;
      const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;ghost=c.cloneNode(true);ghost.style.cssText+=';position:fixed;pointer-events:none;z-index:99;transform:scale(.8)';document.body.appendChild(ghost)}if(ghost){ghost.style.left=ev.clientX-30+'px';ghost.style.top=ev.clientY-30+'px'}};
      const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(ghost){ghost.remove();const t=document.elementFromPoint(ev.clientX,ev.clientY);const rc=t&&t.closest&&t.closest('.rc');if(rc)pon(rc.dataset.k,v)}};
      addEventListener('pointermove',mv);addEventListener('pointerup',up);
    });
  });
  $('#rQuita').onclick=()=>{apuestas={};EM.sfx('ficha');pinta()};
  $('#rSis').onclick=()=>{const s=D.sis;apuestas.rojo=0;pon('rojo',s)};
  $('#rIr').onclick=async()=>{
    D.irse=1;pinta();girando=true;
    if(D.sobre>1800000){await EM.phone('Tavo',['< ¿y si sigue un rato?','< la racha está caliente','< no la deje enfriar'],'wa');await R0.irmeBien()}
    else{await R0.irmeMal1();await R0.irmeMal2()}
    D.racha=Math.max(D.racha,0);D.honeyFin=1;EM.hideBox();girando=false;pinta();
  };
  function pago(n){let p=0;for(const[k,v]of Object.entries(apuestas)){if(k==='n'+n)p+=v*36;else if(n!==0){if(k==='rojo'&&ROJOS.has(n)||k==='negro'&&!ROJOS.has(n)||k==='par'&&n%2===0||k==='impar'&&n%2===1||k==='bajo'&&n<=18||k==='alto'&&n>=19)p+=v*2;if(k==='d1'&&n<=12||k==='d2'&&n>12&&n<=24||k==='d3'&&n>24)p+=v*3}}return p}
  function elige(quiere){
    const T=total(),nets=[];for(let n=0;n<=37-1;n++)nets.push([n,pago(n)-T]);
    if(quiere==='cero'&&nets[0][1]<0)return 0;
    if(quiere==='gana'){const g=nets.filter(x=>x[1]>0).sort((a,b)=>a[1]-b[1]);if(g.length){const m=g[0][1];const c=g.filter(x=>x[1]===m);return c[Math.floor(Math.random()*c.length)][0]}}
    let p=nets.filter(x=>x[1]<0);
    if(p.length){const lo=Math.min(...p.map(x=>x[1]));let c=p.filter(x=>x[1]===lo&&x[0]!==0);if(!c.length)c=p.filter(x=>x[1]===lo);if(apuestas.rojo){const neg=c.filter(x=>x[0]!==0&&!ROJOS.has(x[0]));if(neg.length)c=neg}return c[Math.floor(Math.random()*c.length)][0]}
    const m=Math.min(...nets.map(x=>x[1]));const c=nets.filter(x=>x[1]===m);return c[Math.floor(Math.random()*c.length)][0];
  }
  let wAng=D.wAng||0,bAng=D.bAng||0;
  const rw=el.querySelector('#rw'),rb=el.querySelector('#rb'),bb=el.querySelector('#rbb');
  [rw,rb,bb].forEach(x=>x.style.transition='none');
  rw.setAttribute('transform',`rotate(${wAng})`);rb.setAttribute('transform',`rotate(${bAng})`);
  function anima(ms,w0,w1,b0,b1){return new Promise(res=>{const t0=performance.now();const f=now=>{let k=Math.min(1,(now-t0)/ms);const e=1-Math.pow(1-k,3);rw.setAttribute('transform',`rotate(${w0+(w1-w0)*e})`);rb.setAttribute('transform',`rotate(${b0+(b1-b0)*e})`);const dr=k<.75?0:Math.min(1,(k-.75)/.2)*62;bb.setAttribute('cy',-200+dr);if(k<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)})}
  async function girar(){
    girando=true;pinta();D.giros++;
    const n=Math.floor(Math.random()*37); /* ruleta honesta */
    const i=ORDEN.indexOf(n),sl=360/37;
    const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const w0=wAng,b0=bAng;wAng+=720+Math.random()*180;
    const target=wAng+i*sl;const base=b0-1440;bAng=base-(((base-target)%360)+360)%360;
    D.wAng=wAng%360;D.bAng=bAng%360;
    EM.sfx('bola');const tk=setInterval(()=>EM.sfx('tic'),220);
    await anima(rm?400:4300,w0,wAng,b0,bAng);clearInterval(tk);wAng=D.wAng;bAng=D.bAng;await wait(150);
    const T=total(),P=pago(n);const antes=D.sobre;
    D.sobre=D.sobre-T+P;D.fichas=D.fichas-T+P;D.marcador.push(n);D.noche.push(D.sobre);
    const col=colorDe(n);
    $('#rRes').innerHTML=`<span style="color:${col==='rojo'?'#ff6a6a':col==='verde'?'#5ad08a':'#ddd'}">${col[0].toUpperCase()+col.slice(1)} ${n}</span>`;
    const neto=P-T;EM.sfx(neto>0?'gana':'pierde');
    EM.toast(neto>0?`Ganas ${fmt(neto)}`:neto<0?`Pierdes ${fmt(-neto)}`:'Quedas igual');
    // sistema
    if(apuestas.rojo){D.sis=ROJOS.has(n)?20000:apuestas.rojo*2}
    if(neto<0)D.racha++;else if(neto>0)D.racha=0;
    ultimas=apuestas;apuestas={};pinta();
    await wait(500);
    // narración
    const ev=D.ev;
    if(neto>0&&!ev.g1){ev.g1=1;await R0.gana1()}
    else if(neto>0&&D.noche.length>2&&D.noche[D.noche.length-2]<D.noche[D.noche.length-3]&&!ev.rec){ev.rec=1;await R0.recupera()}
    if(n===0&&!ev.c0){ev.c0=1;await EM.say('crupier','Cero.','c0-r13');await R0.cero()}
    if(D.sobre>=1900000&&!ev.tv){ev.tv=1;EM.hideBox();await EM.phone('Tavo',['< y qué??','< cuánto va','> '+(D.sobre-1800000<1000000?Math.round((D.sobre-1800000)/1000)+' arriba':'más de un palo arriba'),'< VE','< se lo dije','< a mí la suerte me quiere, lo que pasa es que es tímida','< a usted ni siquiera le da pena'],'wa')}
    if(D.racha===2&&!ev.r2){ev.r2=1;EM.hideBox();await EM.phone('Tavo',['< y???','< mande foto'],'wa');await R0.r2()}
    if(D.racha===4&&!ev.r4){ev.r4=1;await R0.r4()}
    if((D.sis>LIM)&&!ev.lim){ev.lim=1;await R0.limite();await R0.limite2()}
    else if(D.sis>D.sobre&&D.sobre>=MIN&&!ev.sp){ev.sp=1;await R0.sinPlata()}
    EM.hideBox();girando=false;bb.setAttribute('cy',-200);
    // final
    if(D.sobre<MIN){return terminar()}
    if(D.racha>=9&&!D.forzado){D.forzado=1;await R0.todo();EM.hideBox();apuestas={};if(D.sobre>D.fichas){D.vueltas++;D.fichas=D.sobre}let rest=D.fichas;const ks=['rojo','impar','bajo','d1','d2','d3'];for(const k of ks){if(rest<=0)break;const v=Math.min(rest,LIM);apuestas[k]=v;rest-=v}pinta();await wait(900);return girar()}
    if(D.forzado){D.forzado=0;D.racha=0;D.sis=20000;if(D.sobre<MIN)return terminar()}
    EM.save();pinta();
  }
  async function noche(){
    if(girando)return;girando=true;apuestas={};pinta();let k=0;
    while(D.sobre>=MIN&&k<20000){k++;D.giros++;
      if(D.fichas<Math.min(D.sis,LIM)&&D.sobre>D.fichas){D.fichas+=Math.min(D.cambio,D.sobre-D.fichas);D.vueltas++}
      let ap={};if(D.sis<=LIM&&D.sis<=D.fichas)ap.rojo=D.sis;else{let r=D.sobre;if(D.sobre>D.fichas){D.fichas=D.sobre;D.vueltas++}for(const c of ['rojo','impar','bajo','d1','d2','d3']){if(r<=0)break;const v=Math.min(r,LIM);ap[c]=v;r-=v}}
      const n=Math.floor(Math.random()*37);apuestas=ap;const T=total(),P=pago(n);apuestas={};D.sobre+=P-T;D.fichas+=P-T;D.marcador.push(n);if(k%3===0)D.noche.push(D.sobre);
      D.sis=ap.rojo&&Object.keys(ap).length===1?(ROJOS.has(n)?20000:ap.rojo*2):20000;
      if(k%4===0)pinta(),await wait(30)}
    D.noche.push(D.sobre);D.sobre=Math.max(0,D.sobre);D.fichas=Math.max(0,D.fichas);pinta();return terminar();
  }
  async function terminar(){
    {const c=['ninguna','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte'];G.data.txt=Object.assign(G.data.txt||{},{vueltas:D.vueltas<c.length?c[D.vueltas]:String(D.vueltas)});G.flags.vueltas=D.vueltas;G.flags.giros=D.giros}
    EM.save();await wait(900);
    G.flags.prologo=1;fin();
  }
  $('#rCaja').onclick=()=>{const l=Math.min(D.cambio,D.sobre-D.fichas);if(l<MIN||girando)return;D.fichas+=l;D.vueltas++;EM.sfx('moneda');pinta()};
  $('#rAuto').onclick=()=>noche();
  $('#rGo').onclick=()=>{if(!girando&&total()>=MIN)girar()};
  pinta();
  if(D.forzado&&D.sobre<MIN)terminar();
})};

/* =================== 2. DISEÑA TU RIFA =================== */
const PREMIOS=[{k:'mercado',t:'Mercado de diciembre',v:600000,b:0},{k:'tele',t:'Televisor de 32 pulgadas',v:900000,b:.06},{k:'bici',t:'Bicicleta de cambios',v:1200000,b:.12}];
const VECINOS=['Doña Marta','Don Hernán','La del 4','Yesid','Doña Fabiola','Profe Nubia','Carlos el de la tienda','Marleny','Don Aurelio','Jhon Fredy','La señora del perro','Wilmer','Sandra','Doña Ofelia','Brayan','Don Lucho','Yuli','Mono','Doña Cecilia','Ferney'];
GAMES.rifa=function(el,args){return new Promise(fin=>{
  const justa=args[0]==='justa';
  let precio=justa?10000:30000,premio=justa?0:0,vendidos=[],dia=0,fase='diseno';
  const D=G.data;
  el.innerHTML=`<div class="gwrap" style="background:rgba(20,14,12,.55)">
   <div class="ghead"><span>${justa?'La rifa de los aguinaldos':'La rifa del sábado'}</span><span class="sp"></span><span>Recogido</span><span class="big" id="fRec">$0</span><span id="fNeto" style="margin-right:330px"></span></div>
   <div style="flex:1;display:grid;grid-template-columns:470px 1fr;gap:20px;padding:12px 24px;min-height:0">
    <div><div id="fTal" style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px;background:#f6f1e6;padding:10px;border-radius:8px"></div>
      <div class="hint" id="fQuien" style="margin-top:8px;min-height:60px"></div></div>
    <div id="fCtl" style="display:flex;flex-direction:column;gap:16px"></div>
   </div>
   <div class="gfoot"><span class="hint" id="fMsg"></span><span class="sp"></span><button type="button" class="pri" id="fGo"></button></div></div>`;
  const $=s=>el.querySelector(s);
  $('#fTal').innerHTML=Array.from({length:100},(_,i)=>`<div data-n="${i}" style="aspect-ratio:1;display:grid;place-items:center;font:700 19px 'Barlow Condensed';color:#1d2a4a;border:1px solid #cdbfa0;border-radius:3px">${String(i).padStart(2,'0')}</div>`).join('');
  const ctl=$('#fCtl');
  function ctrl(){
    if(justa){ctl.innerHTML=`<div class="slider">Precio del número <input id="fP" type="range" min="2000" max="20000" step="1000" value="${precio}"> <b id="fPv"></b></div>
      <div class="slider">Premio para el ganador <input id="fV" type="range" min="0" max="2000000" step="50000" value="${premio}"> <b id="fVv"></b></div>
      <label class="slider"><input type="checkbox" id="fT" style="width:32px;height:32px" ${G.data.todos?'checked':''}> Vender los cien números</label>
      <label class="slider"><input type="checkbox" id="fC" style="width:32px;height:32px" ${G.data.cuentas?'checked':''}> Pegar las cuentas en la puerta</label>
      <p class="hint">Una rifa es justa cuando todo lo que se recoge vuelve en premios y nadie juega con números que nadie compró.</p>`;}
    else ctl.innerHTML=`<div class="slider">Precio del número <input id="fP" type="range" min="10000" max="50000" step="5000" value="${precio}"> <b id="fPv"></b></div>
      <div class="lbl">Premio (se compra antes de vender)</div><div class="row" id="fPr" style="display:flex;gap:8px;flex-wrap:wrap">${PREMIOS.map((p,i)=>`<button type="button" data-i="${i}" style="font-size:22px">${p.t}<br><small>${fmt(p.v)}</small></button>`).join('')}</div>
      <p class="hint">Hay del 17 al 19 de diciembre para vender. El sábado 19 juega la lotería: gana el número que coincida con sus dos últimas cifras.</p>`;
    const p=$('#fP');p.oninput=()=>{precio=+p.value;upd()};
    if(justa){const v=$('#fV');v.oninput=()=>{premio=+v.value;upd()};$('#fT').onchange=e=>{G.data.todos=e.target.checked};$('#fC').onchange=e=>{G.data.cuentas=e.target.checked}}
    else el.querySelectorAll('#fPr button').forEach(b=>b.onclick=()=>{premio=+b.dataset.i;el.querySelectorAll('#fPr button').forEach(x=>x.classList.toggle('pri',x===b));upd()});
    if(!justa)el.querySelector('#fPr button').click();
    upd();
  }
  function upd(){
    $('#fPv').textContent=fmt(precio);if(justa)$('#fVv').textContent=fmt(premio);
    const pv=justa?premio:PREMIOS[premio].v;
    $('#fGo').textContent=fase==='diseno'?'Empezar a vender':fase==='vende'?'Cerrar la venta':fase==='sorteo'?'Ver la lotería':'Seguir';
    $('#fMsg').textContent=fase==='diseno'?(justa?'':`Si vendes 70 números a ${fmt(precio)} recoges ${fmt(70*precio)}. El premio cuesta ${fmt(pv)}.`):'';
  }
  ctrl();
  const fr=()=>{if(justa)return 1;const tab={10000:1,15000:1,20000:.95,25000:.89,30000:.82,35000:.72,40000:.62,45000:.53,50000:.45};return Math.min(1,(tab[precio]||.6)+PREMIOS[premio].b)};
  async function vender(){
    fase='vende';upd();ctl.querySelectorAll('input,button').forEach(x=>x.disabled=true);
    const pool=justa?(G.data.todos?100:80):90;let meta=Math.round(pool*fr());
    if(justa){const ratio=premio/(precio*100);meta=Math.round(Math.min(G.data.todos?100:80,(G.data.todos?100:80)*Math.min(1,.55+ratio*.6)*(G.vars.verdad>=2?1:.8)))}
    const libres=[...Array(100).keys()].sort(()=>Math.random()-.5);
    let cerrar=false;$('#fGo').onclick=()=>{cerrar=true};
    for(let k=0;k<meta&&!cerrar;k++){
      const n=libres[k];vendidos.push(n);const c=el.querySelector(`[data-n="${n}"]`);c.style.background='#c0303a';c.style.color='#fff';
      const quien=VECINOS[(k*7+n)%VECINOS.length];$('#fQuien').textContent=`${quien} compra el ${String(n).padStart(2,'0')}.`;
      $('#fRec').textContent=fmt(vendidos.length*precio);
      const d=Math.floor(k/meta*3);if(!justa&&d!==dia){dia=d}
      if(!justa)$('#fMsg').textContent=['Miércoles 17','Jueves 18','Sábado 19 por la mañana'][Math.min(2,Math.floor(k/meta*3))];
      EM.sfx('tic');await wait(70);
    }
    fase='sorteo';upd();$('#fGo').onclick=sorteo;
    $('#fQuien').textContent=`Vendiste ${vendidos.length} de 100 números. ${100-vendidos.length} quedaron en el talonario.`;
  }
  async function sorteo(){
    $('#fGo').disabled=true;
    const g=Math.floor(Math.random()*100);
    for(let i=0;i<22;i++){const c=el.querySelector(`[data-n="${(g+i*37)%100}"]`);c.style.outline='4px solid #e8b04a';EM.sfx('tic');await wait(60+i*8);c.style.outline=''}
    const c=el.querySelector(`[data-n="${g}"]`);c.style.outline='6px solid #e8b04a';c.style.transform='scale(1.25)';EM.sfx('moneda');
    const vendido=vendidos.includes(g);
    const pv=justa?premio:PREMIOS[premio].v;
    const rec=vendidos.length*precio;
    const neto=justa?rec-pv:rec-pv;
    D.rifa={vendidos:vendidos.length,precio,premio:justa?premio:PREMIOS[premio].k,pv,ganador:g,vendido,rec,neto};
    if(justa){D.justa=D.rifa}else{G.flags.rifaVendido=vendido?1:0}
    $('#fNeto').textContent=`Queda ${fmt(neto)}`;
    $('#fQuien').textContent=`Lotería del sábado: últimas cifras ${String(g).padStart(2,'0')}. ${vendido?'Ese número se vendió.':'Ese número no lo compró nadie.'}`;
    if(!justa){const sinv=100-vendidos.length;if(sinv>=20&&precio>=30000)G.vars.margen++;if(precio>=40000)G.vars.margen++;}
    else{const justo=G.data.todos&&G.data.cuentas&&Math.abs(rec-pv)<=rec*.1;D.justa.justo=justo}
    await wait(600);
    fase='fin';upd();$('#fGo').disabled=false;$('#fGo').onclick=()=>fin();
  }
  $('#fGo').onclick=vender;
})};

/* =================== 3. EL PUESTO DE DADOS =================== */
const COMB=s=>6-Math.abs(7-s);
const PREM=[{k:'nada',t:'Nada',c:0,col:'#3a2a2a'},{k:'pel',t:'Peluche',c:8000,col:'#d96aa0'},{k:'bot',t:'Botella',c:35000,col:'#5a8a3a'},{k:'rad',t:'Parlante',c:120000,col:'#2a6ad0'}];
const dado=(v,x,y,s=60)=>{const p={1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.25,.22],[.75,.22],[.25,.5],[.75,.5],[.25,.78],[.75,.78]]}[v];return `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s*.18}" fill="#f6f1e6" stroke="#bbb" stroke-width="2"/>${p.map(([a,b])=>`<circle cx="${a*s}" cy="${b*s}" r="${s*.09}" fill="#222"/>`).join('')}</g>`};
EM.dado=dado;EM.COMB=COMB;
GAMES.dados=function(el){return new Promise(fin=>{
  const asig={};for(let s=2;s<=12;s++)asig[s]=0;asig[2]=3;asig[12]=3;asig[3]=2;asig[11]=2;
  let gancho=1,precio=5000,fase='diseno';
  el.innerHTML=`<div class="gwrap" style="background:rgba(16,10,20,.55)">
   <div class="ghead"><span>El puesto de dados</span><span class="sp"></span><span id="dStat" style="margin-right:330px"></span></div>
   <div style="flex:1;display:grid;grid-template-columns:1fr 420px;gap:18px;padding:14px 22px">
    <div><div class="lbl">Toca una suma para cambiar lo que paga</div><div id="dSum" style="display:grid;grid-template-columns:repeat(11,1fr);gap:6px;margin-top:6px"></div>
      <div class="lbl" style="margin-top:14px">Lo que ve la gente</div><div id="dVe" style="font:600 30px 'Barlow Condensed';margin-top:4px"></div>
      <svg id="dMesa" viewBox="0 0 760 200" style="width:100%;height:200px;margin-top:10px;background:#5a2a1a;border-radius:12px"></svg></div>
    <div style="display:flex;flex-direction:column;gap:12px">
      <div class="slider">Tiro <input id="dP" type="range" min="2000" max="10000" step="1000" value="5000"> <b id="dPv"></b></div>
      <div class="lbl">Tavo de gancho</div><div class="row" id="dG" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-g="0">No</button><button type="button" data-g="1">A ratos</button><button type="button" data-g="2">Toda la noche</button></div>
      <p class="hint" id="dGh"></p>
      <div id="dHist" style="display:flex;align-items:flex-end;gap:4px;height:150px"></div>
    </div></div>
   <div class="gfoot"><span class="hint" id="dMsg">Los premios: peluche ${fmt(8000)}, botella ${fmt(35000)}, parlante ${fmt(120000)}.</span><span class="sp"></span><button type="button" class="pri" id="dGo">Abrir el puesto</button></div></div>`;
  const $=s=>el.querySelector(s);
  function pinta(){
    $('#dSum').innerHTML=Array.from({length:11},(_,i)=>{const s=i+2,p=PREM[asig[s]];return `<button type="button" data-s="${s}" style="min-height:120px;padding:4px;background:${p.col};display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:34px">${s}<small style="font-size:18px">${p.t}</small></button>`}).join('');
    el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(fase!=='diseno')return;const s=+b.dataset.s;asig[s]=(asig[s]+1)%4;EM.sfx('ficha');pinta()});
    const ganan=Object.values(asig).filter(v=>v>0).length;
    $('#dVe').textContent=`${ganan} de 11 sumas tienen premio`;
    $('#dPv').textContent=fmt(precio);
    el.querySelectorAll('#dG button').forEach(b=>b.classList.toggle('pri',+b.dataset.g===gancho));
    $('#dGh').textContent=['La gente juega cuando ve a otros ganar. Sin gancho, el puesto se llena despacio.','Tavo gana un parlante cada tanto, con los dados que Ramiro le pasa por debajo de la mesa.','Tavo gana toda la noche, a la vista de todos.'][gancho];
  }
  $('#dP').oninput=e=>{precio=+e.target.value;pinta()};
  el.querySelectorAll('#dG button').forEach(b=>b.onclick=()=>{if(fase!=='diseno')return;gancho=+b.dataset.g;pinta()});
  pinta();
  $('#dGo').onclick=async()=>{
    if(fase!=='diseno')return;fase='noche';$('#dGo').disabled=true;
    const ganan=Object.values(asig).filter(v=>v>0).length;
    const atrae=Math.max(.15,Math.min(1.4,ganan/11*1.6*(1+gancho*.35)*(5000/precio)**.7));
    const tiros=Math.round(160*atrae);
    const hist={};for(let s=2;s<=12;s++)hist[s]=0;
    let cobro=0,pagado=0;const svg=$('#dMesa');
    for(let t=0;t<tiros;t++){
      const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6),s=a+b;hist[s]++;cobro+=precio;pagado+=PREM[asig[s]].c;
      if(t<14||t%6===0){svg.innerHTML=dado(a,300+Math.random()*40,60+Math.random()*30,70)+dado(b,400+Math.random()*40,60+Math.random()*30,70);EM.sfx('dados');
        const mx=Math.max(...Object.values(hist));$('#dHist').innerHTML=Object.entries(hist).map(([s,v])=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;background:${PREM[asig[s]].col};height:${(v/mx*120)|0}px;border-radius:3px 3px 0 0"></div><small style="font:600 16px 'Barlow Condensed'">${s}</small></div>`).join('');
        $('#dStat').textContent=`Tiros ${t+1} · Cobrado ${fmt(cobro)} · Premios ${fmt(pagado)}`;
        await wait(t<14?380:60);}
    }
    const neto=cobro-pagado;
    G.data.feria={tiros,cobro,pagado,neto,gancho,ganan,asig:{...asig},precio};
    G.vars.tavo-=gancho;if(gancho===2)G.flags.ganchoMucho=1;G.flags.gancho=gancho;
    const ventaja=1-Object.entries(asig).reduce((a,[s,v])=>a+COMB(+s)/36*PREM[v].c,0)/precio;
    if(ventaja>.4)G.vars.margen++;
    $('#dStat').textContent=`Tiros ${tiros} · Cobrado ${fmt(cobro)} · Premios ${fmt(pagado)} · Queda ${fmt(neto)}`;
    $('#dMsg').textContent=gancho?`Tavo se llevó ${gancho===1?'un parlante':'tres parlantes'} a la vista de todos. Mañana los vuelve a traer por detrás.`:'';
    $('#dGo').disabled=false;$('#dGo').textContent='Cerrar el puesto';$('#dGo').onclick=()=>fin();
  };
})};
})();
