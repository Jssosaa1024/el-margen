/* El margen — estilo «contraluz de neón».
   Envuelve el arte de arte.js: los personajes pasan a siluetas con un borde de luz de su color,
   y los fondos se oscurecen con un filtro y reciben sus luces encima. Nadie tiene cara,
   salvo Ramiro con la expresión «cara». Todo por código. */
(function(){
const A=window.ARTE; if(!A) return;
let n=0; const U=p=>p+'n'+(++n);
const rep=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');

/* ---------- personajes: siluetas ---------- */
const LUZ={dani:'#ffc478',ramiro:'#ff5cb8',rosa:'#fff1d6',valeria:'#5ce9ff',tavo:'#ffd65a',lucia:'#5cff9c',
  elkin:'#e8c35a',crupier:'#ff6a5e',portero:'#b49aff',madretavo:'#ffa878',julian:'#7aaaff',gladys:'#ff9a7a',fabiola:'#d2b0ff'};
A.LUZ=LUZ;
const personaCara=A.persona;
A.personaCara=personaCara;
// sombrero de Ramiro: lo que lo distingue a contraluz
const SOMBRERO=`<path transform="translate(200 196) scale(1.22) translate(-200 -196)" d="M92 196 C120 186 160 182 200 182 C240 182 280 186 308 196 C300 204 280 206 268 204 L262 132 C250 110 150 110 138 132 L132 204 C120 206 100 204 92 196Z" fill="#000"/>`;
function postura(e){
  // sin cara, el cuerpo dice lo que siente
  let t='';
  if(e.look) t+=`rotate(${e.look*2.2} 200 600) translate(${e.look*8} 0) `;
  if(e.down) t+=`translate(0 12) rotate(${e.look?0:1.5} 200 600) `;
  if(e.smile>0) t+=`translate(0 -5) `;
  if(e.brow<0) t+=`translate(0 8) scale(1 .985) `;
  if(e.brow>0) t+=`translate(0 -9) `;
  return t.trim();
}
function silueta(key,e={}){
  const raw=personaCara(key,{...e,look:0,smile:0,brow:0,down:0});
  if(!raw) return '';
  const c=LUZ[key]||'#e8e0ff', f=U('s');
  const filt=`<filter id="${f}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 .02  0 0 0 0 .02  0 0 0 0 .04  0 0 0 1 0" result="sil"/>
    <feOffset in="SourceAlpha" dx="9" dy="7" result="o1"/>
    <feComposite in="SourceAlpha" in2="o1" operator="out" result="e1"/>
    <feGaussianBlur in="e1" stdDeviation="1.2" result="e1b"/>
    <feFlood flood-color="${c}" result="fc"/>
    <feComposite in="fc" in2="e1b" operator="in" result="rim"/>
    <feGaussianBlur in="rim" stdDeviation="9" result="halo"/>
    <feOffset in="SourceAlpha" dx="-4" dy="2" result="o2"/>
    <feComposite in="SourceAlpha" in2="o2" operator="out" result="e2"/>
    <feFlood flood-color="#b8c0ff" flood-opacity=".28" result="fc2"/>
    <feComposite in="fc2" in2="e2" operator="in" result="rim2"/>
    <feMerge><feMergeNode in="halo"/><feMergeNode in="sil"/><feMergeNode in="rim2"/><feMergeNode in="rim"/><feMergeNode in="rim"/></feMerge>
  </filter>`;
  const extra=key==='ramiro'?SOMBRERO:'';
  return raw.replace('</defs>',filt+'</defs><g transform="'+postura(e)+'"><g filter="url(#'+f+')">')
            .replace(/<\/svg>$/,extra+'</g></g></svg>');
}
// la única cara del juego: Ramiro bajo un tubo de luz fría, media cara en sombra
function revelada(key,e){
  const raw=personaCara(key,{down:0,look:0,smile:-1,brow:0});
  const ids=[U('c'),U('d'),U('k')], cl=[U('p'),U('q'),U('t')];
  const mats=['.46 .18 .06 0 0  .14 .44 .1 0 0  .14 .2 .48 0 .02  0 0 0 1 0',
              '.2 .08 .03 0 0  .06 .19 .05 0 0  .06 .09 .22 0 .01  0 0 0 1 0',
              '.05 .02 .01 0 .01  .02 .05 .01 0 .01  .02 .02 .07 0 .02  0 0 0 1 0'];
  const xs=[[0,188],[188,214],[214,400]];
  const defs=ids.map((id,i)=>`<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${mats[i]}"/></filter><clipPath id="${cl[i]}"><rect x="${xs[i][0]}" y="0" width="${xs[i][1]-xs[i][0]}" height="600"/></clipPath>`).join('');
  const inner=raw.slice(raw.indexOf('</defs>')+7,raw.lastIndexOf('</svg>'));
  const head=raw.slice(0,raw.indexOf('</defs>'));
  return head+defs+'</defs>'+ids.map((id,i)=>`<g clip-path="url(#${cl[i]})"><g filter="url(#${id})">${inner}</g></g>`).join('')+'</svg>';
}
A.persona=function(key,e={}){
  if(e.cara) return revelada(key,e);
  return silueta(key,e);
};

/* ---------- fondos: noche, contraluz de día y luces ---------- */
const DIA={casa:a=>!a,carro:a=>!a,parroquia:()=>1,tavo:()=>1,oficina:()=>1};
const MAT={
  noche:'.19 .06 .06 0 .004  .05 .16 .06 0 .004  .08 .08 .30 0 .02  0 0 0 1 0',
  dia:'.30 .09 .04 0 .01  .07 .26 .06 0 .01  .05 .08 .24 0 .02  0 0 0 1 0'
};
// piezas de luz (se suman con mezcla «screen»)
const L={
  glow:(x,y,rx,ry,c,o=.6)=>{const id=U('r');return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>|<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`},
  cone:(x1,x2,yt,x3,x4,yb,c,o=.22)=>{const id=U('k');return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>|<path d="M${x1} ${yt} L${x2} ${yt} L${x4} ${yb} L${x3} ${yb}Z" fill="url(#${id})" filter="url(#BLUR8)"/>`},
  win:(x,y,w,h,c,o=.85)=>`|<g class="pulso" style="animation-delay:${-((x*7+y*3)%50)/10}s"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}" filter="url(#BLUR3)"/><rect x="${x-w*.25}" y="${y-h*.25}" width="${w*1.5}" height="${h*1.5}" fill="${c}" opacity="${o*.22}" filter="url(#BLUR30)"/></g>`,
  tube:(x,y,w,h,rx,c,sw=5)=>`|<g class="zumba"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="${sw*3}" opacity=".35" filter="url(#BLUR12)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="${sw}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#fff" stroke-width="${sw*.35}" opacity=".7"/></g>`,
  ring:(x,y,r,c,sw=5)=>`|<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw*3}" opacity=".35" filter="url(#BLUR12)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${sw}"/>`,
  text:(x,y,t,size,c,cls='',ls)=>`|<g class="${cls}" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" letter-spacing="${ls??size*.12}"><text x="${x}" y="${y}" fill="${c}" opacity=".55" filter="url(#BLUR10)">${t}</text><text x="${x}" y="${y}" fill="${c}" stroke="#fff" stroke-width="1" stroke-opacity=".5">${t}</text></g>`,
  bulbs:(y,k,w=1280,sag=40)=>{let o='|';const cs=['#ffc478','#ffe14e','#ff5a4e','#5ce9ff','#5cff9c','#ff7ad1'];for(let i=0;i<k;i++){const t=(i+.5)/k,x=t*w,yy=y+sag*4*t*(1-t);o+=`<g class="bombi" style="animation-delay:${-((i*0.37)%2.6).toFixed(2)}s"><circle cx="${x}" cy="${yy+8}" r="16" fill="${cs[i%6]}" opacity=".35" filter="url(#BLUR8)"/><circle cx="${x}" cy="${yy+8}" r="5.5" fill="${cs[i%6]}"/></g>`}return o},
  dot:(x,y,r,c)=>`|<circle cx="${x}" cy="${y}" r="${r*3}" fill="${c}" opacity=".3" filter="url(#BLUR8)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
  sky:(y0,y1,c,o=.5)=>{const id=U('y');return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>|<rect x="0" y="${y0}" width="1280" height="${y1-y0}" fill="url(#${id})"/>`}
};
const MAQ=['#5ce9ff','#ff5cb8','#ffc478','#5cff9c'];
const LUCES={
  titulo:()=>[L.ring(900,380,320,'#ff5cb8',6),L.glow(900,380,520,520,'#ff3caa',.16),L.dot(900,134,6,'#fff'),L.glow(900,380,140,140,'#ffc478',.25)],
  calle:()=>[L.tube(380,190,520,92,14,'#ff3b6e'),L.text(640,256,'CASINO LUCERO',64,'#ff6a9a','titila',10),
    L.win(520,330,240,230,'#ffcf7a',.32),L.cone(520,760,560,470,810,720,'#ffcf7a',.28),
    L.win(330,330,150,170,'#5ce9ff',.22),L.win(800,330,150,170,'#ff5cb8',.22),
    L.win(1080,350,80,54,'#4a8aff',.9),L.glow(640,620,620,140,'#ff3b6e',.18)],
  salon:()=>[...[0,1,2,3,4].map(i=>L.glow(140+i*250,104,110,26,'#ffd98a',.65)),...[0,1,2,3,4].map(i=>L.cone(100+i*250,180+i*250,100,10+i*250,270+i*250,560,'#ffd98a',.12)),
    ...[0,1,2,3].map(i=>L.win(74+i*160,270,92,120,MAQ[i],.5)),L.glow(990,260,300,90,'#ffb85a',.22),L.glow(640,640,700,120,'#ff3b6e',.1)],
  mesa:()=>[L.glow(640,-60,760,360,'#ffd98a',.42),L.glow(640,470,620,260,'#3aff9a',.14),L.glow(930,90,80,60,'#ff5cb8',.2)],
  pasillo:()=>[L.text(640,236,'SALIDA',30,'#7aff9a'),L.win(560,250,160,270,'#d8f0e0',.6),L.cone(560,720,520,440,840,720,'#d8f0e0',.25),L.win(90,250,210,110,'#ffe3a8',.35)],
  bus:()=>[L.glow(640,240,900,130,'#ffcf7a',.18),L.win(600,0,16,720,'#e8ecff',.35),L.glow(640,720,900,200,'#2a3aff',.12)],
  patio:()=>[L.bulbs(60,18),L.win(960,200,200,160,'#ffd98a',.55),L.cone(960,1160,360,900,1240,560,'#ffd98a',.12),L.glow(640,80,900,140,'#ffc478',.1)],
  pesebre:()=>[L.bulbs(30,14),L.glow(640,410,160,90,'#ffd98a',.45),L.glow(640,470,640,80,'#ffffff',.08)],
  casa:a=>a?[L.win(80,150,300,220,'#5a7aff',.35),L.win(932,242,236,134,'#5c9aff',.7),L.glow(1050,330,360,260,'#5c9aff',.2)]
           :[L.win(80,150,300,220,'#fff6e0',.95),L.cone(80,380,370,140,760,720,'#fff6e0',.22),L.glow(230,260,330,240,'#fff1d6',.35)],
  carro:a=>a?[...[0,1,2,3,4,5].map(i=>L.win(130+i*200,260+(i%2)*30,24,20,'#ffd98a',.9)),L.glow(640,300,700,160,'#ff8a5a',.12),L.dot(640,240,4,'#ff3b4e')]
            :[L.glow(640,300,760,240,'#fff6e0',.42)],
  parroquia:()=>[L.sky(0,300,'#fff2d8',.38),L.glow(640,620,220,160,'#ffcf7a',.35),L.win(560,440,160,220,'#ffffff',.12)],
  feria:()=>[L.bulbs(110,22),L.ring(1040,260,170,'#b07aff',4),...[0,1,2].map(i=>L.glow(210+i*360,360,200,70,['#ff5a4e','#5c9aff','#ffd65a'][i],.35))],
  cuarto:()=>[L.win(80,120,260,200,'#4a6aff',.3),L.dot(270,170,18,'#f2f2d2'),L.win(210,310,230,100,'#3affa0',.75),L.glow(325,380,300,190,'#3affa0',.22),L.win(920,120,180,120,'#ff4a4a',.3)],
  sala:()=>[...[0,1,2,3,4].map(i=>L.glow(130+i*260,70,120,26,'#b07aff',.6)),
    ...[0,1].flatMap(r=>[0,1,2,3,4,5,6,7].map(i=>{const s=r?1:.8,x=40+i*156+(r?78:0),y=200+r*140;return L.win(x+12*s,y+16*s,96*s,110*s,MAQ[(i+r)%4],.55)})),
    L.glow(640,700,800,140,'#ff3caa',.14)],
  cabina:()=>[...[...Array(12)].map((_,i)=>L.win(108+(i%4)*270,68+Math.floor(i/4)*170,234,134,i===5?'#ffd65a':'#5ce9ff',i===5?.55:.3))],
  oficina:()=>[L.glow(640,40,520,200,'#ffe8c0',.4),L.glow(1020,400,140,140,'#ffffff',.08)],
  tavo:a=>[L.win(100,200,220,160,'#fff6e0',.95),L.cone(100,320,360,120,640,720,'#fff6e0',.2),L.glow(830,330,90,60,'#ffa040',.25)],
  calleNoche:()=>[L.bulbs(150,16),L.win(460,230,240,160,'#ffd98a',.75),L.glow(960,140,90,40,'#ffe3a8',.9),L.cone(930,990,150,780,1140,560,'#ffe3a8',.2)]
};
const orig={};
Object.keys(A.F).forEach(k=>{
  orig[k]=A.F[k];
  A.F[k]=function(arg){
    const raw=orig[k](arg);
    if(k==='negro') return raw;
    const dia=DIA[k]&&DIA[k](arg);
    const fid=U('f');
    const parts=(LUCES[k]?LUCES[k](arg):[]).filter(Boolean);
    let defs='',body='';
    parts.forEach(p=>{const i=p.indexOf('|');defs+=p.slice(0,i);body+=p.slice(i+1)});
    const base=`<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${dia?MAT.dia:MAT.noche}"/></filter>`;
    const vin=U('v');
    const vg=`<radialGradient id="${vin}" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>`;
    return raw.replace('</defs>',base+defs+vg+'</defs><g filter="url(#'+fid+')">')
      .replace(/<\/svg>$/,`</g><g style="mix-blend-mode:screen">${body}</g><rect width="1280" height="720" fill="url(#${vin})"/></svg>`);
  };
});
A.orig=orig;
// desenfoques compartidos: un SVG oculto con los filtros que usan las luces
function defsGlobales(){
  if(typeof document.getElementById!=='function'||document.getElementById('neonDefs')) return;
  const d=document.createElement('div');d.id='neonDefs';d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML=`<svg width="0" height="0"><defs>${[3,8,10,12,30].map(s=>`<filter id="BLUR${s}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`).join('')}</defs></svg>`;
  document.body.appendChild(d);
  const st=document.createElement('style');
  st.textContent=`.titila{animation:titila 7s infinite}@keyframes titila{0%,91%,100%{opacity:1}92%{opacity:.25}93%{opacity:1}95%{opacity:.4}96%{opacity:1}}
  .bombi{animation:bombi 2.6s steps(2) infinite}@keyframes bombi{50%{opacity:.45}}
  .pulso{animation:pulso 5s ease-in-out infinite alternate}@keyframes pulso{from{opacity:.82}to{opacity:1}}
  .zumba{animation:zumba 3.3s infinite}@keyframes zumba{0%,100%{opacity:1}50%{opacity:.9}51%{opacity:.97}}
  .ch svg{animation:respira 5.5s ease-in-out infinite;transform-origin:50% 100%}.ch:nth-child(2) svg{animation-delay:-2s}.ch:nth-child(3) svg{animation-delay:-3.7s}
  @keyframes respira{0%,100%{transform:scale(1,1)}50%{transform:scale(1.004,1.008)}}
  @media (prefers-reduced-motion:reduce){.titila,.bombi,.pulso,.zumba,.ch svg{animation:none}}`;
  document.head.appendChild(st);
}
try{if(document.body) defsGlobales(); else document.addEventListener('DOMContentLoaded',defsGlobales);}catch(e){}
})();
