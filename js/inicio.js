/* El margen — pantalla de título, capítulos, guion y arranque. */
(function(){
const {$,G,CAPS,esc}=EM;
const tit=$('#title');
function pintaTitulo(){
  $('#tArt').innerHTML=ARTE.F.titulo();
  const d=EM.load();$('#tCont').hidden=!d;if(d&&CAPS[d.cap])$('#tContCap').textContent=(d.cap?'Cap. '+d.cap:'Prólogo')+' · '+CAPS[d.cap].titulo;
  $('#hud').hidden=true;tit.hidden=false;
}
EM.titulo=pintaTitulo;
const touch=matchMedia('(pointer:coarse)').matches;
function arranca(n,from,d){if(touch)EM.full();EM.start(n,from,d)}
$('#tCont').onclick=()=>{const d=EM.load();if(!d)return;arranca(d.cap,d.pc||0,d);if(d.aviso)setTimeout(()=>EM.toast(d.aviso),900)};
$('#tNew').onclick=()=>{EM.reset();arranca(0)};
function tituloPanel(html){tit.hidden=true;const p=EM.openPanel(html);p.querySelector('.x').onclick=()=>{EM.closePanel();tit.hidden=false};return p}
$('#tCaps').onclick=()=>{
  const max=Math.max(EM.maxCap(),location.hash==='#capitulos'?7:0);
  const p=tituloPanel(`<h3>Capítulos</h3><p class="small">Empieza en un capítulo que ya alcanzaste. Las decisiones de los capítulos que te saltes quedan en su punto medio.</p><div class="row">${CAPS.map((c,i)=>c?`<button type="button" data-n="${i}" ${i>max?'disabled':''}>${i===0?'Prólogo':i}. ${esc(c.titulo)}</button>`:'').join('')}</div>`);
  p.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=+b.dataset.n;EM.closePanel();EM.reset();preparaSalto(n);arranca(n)});
};
/* Valores por defecto cuando se empieza a mitad del año. */
function preparaSalto(n){
  if(n>=1)G.data.noche=G.data.noche||[1800000,1820000,1840000,1800000,1880000,1860000,1900000,1880000,1840000,1760000,1600000,1280000,640000,0];
  if(n>=3)G.data.rifa=G.data.rifa||{vendidos:70,precio:30000,premio:'tele',pv:900000,ganador:41,vendido:false,rec:2100000,neto:1200000};
  if(n>=5)G.flags.creditoTavo=G.flags.creditoTavo||0;
}
$('#tFeria').onclick=()=>{tit.hidden=true;$('#hud').hidden=true;EM.game('feria',[]).then(()=>{tit.hidden=false})};
$('#tNaps').onclick=()=>{
  const d=EM.load();if(d)G.naps=d.naps||{};
  const ids=Object.keys(EM.NAPS).filter(k=>G.naps[k]||location.hash==='#capitulos');
  const p=tituloPanel(`<h3>Servilletas</h3><p class="small">Las servilletas que Ramiro te ha dado.</p>${ids.length?`<div class="naplist">${ids.map(k=>`<button type="button" data-k="${k}">${esc(EM.NAPS[k].t)}</button>`).join('')}</div>`:'<p class="small">Todavía no tienes servilletas.</p>'}`);
  p.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{await EM.showNap(b.dataset.k);$('#tNaps').onclick()});
};
function guion(){
  const filas=[['id','capitulo','personaje','texto']];
  CAPS.forEach((c,i)=>{if(!c)return;c.p.cmds.forEach(x=>{if(x.t==='say')filas.push([x.id,i,x.who==='n'?'Dani (narración)':x.who==='~'?'Canto':(EM.NOMBRES[x.who]||x.who),x.text])})});
  EM.LINEAS.forEach(l=>filas.push([l.id,l.id.match(/^c(\d)/)?.[1]??'',l.who==='n'?'Dani (narración)':(EM.NOMBRES[l.who]||l.who),l.text]));
  return filas;
}
$('#tGuion').onclick=()=>{
  const f=guion();const csv=f.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const por={};f.slice(1).forEach(r=>{por[r[2]]=(por[r[2]]||0)+1});
  const p=tituloPanel(`<h3>Guion y voces</h3><p class="small">${f.length-1} líneas con voz. Cada una tiene un código fijo. Graba o genera un audio por línea con ese código como nombre de archivo y regístralo en js/voces.js; el juego lo reproduce solo.</p>
   <p class="small">${Object.entries(por).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${esc(k)}: ${v}`).join(' · ')}</p>
   <div class="row"><button type="button" id="gDl">Copiar CSV</button><span id="gOk" class="small"></span></div><textarea readonly>${esc(csv)}</textarea>`);
  p.querySelector('#gDl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download='el-margen-guion.csv';document.body.appendChild(a);a.click();a.remove()};
};
/* «Guion y voces» es una pantalla de trabajo: solo aparece con #guion en la dirección. */
$('#tGuion').hidden=!/guion/.test(location.hash);
/* Rutas de prueba: #cap0 … #cap7, #feria */
pintaTitulo();
const h=location.hash.match(/^#cap(\d)$/);
if(h&&CAPS[+h[1]]){EM.reset();preparaSalto(+h[1]);EM.start(+h[1])}
if(location.hash==='#feria')$('#tFeria').onclick();
})();
