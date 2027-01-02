/* El margen — arte final: imágenes pintadas del set aprobado (contraluz de neón).
   Personajes: img/pj/<clave>-<postura>.webp (512x768, fondo transparente).
   Fondos: img/bg/<lugar>.webp (1280x853). Los avisos, cifras y detalles de la historia
   (aviso del casino, salida, cartel de venta, la moto de Tavo) los pone el código encima.
   Lo que no tiene imagen sigue con las siluetas y fondos de neon.js. */
(function(){
const A=window.ARTE; if(!A) return;
const POSE={gladys:'n',fabiola:'ns',ramiro:'nsld',rosa:'ndfls',valeria:'ndfsu',tavo:'nslu',lucia:'ndlsu',elkin:'ns',
  portero:'n',madretavo:'n',crupier:'n',julian:'n'};
const BG={calle:'calle',salon:'salon',mesa:'mesa',pasillo:'pasillo',bus:'bus',patio:'patio',pesebre:'pesebre',
  casa:a=>a?'casa-noche':'casa',carro:a=>a?'carro-noche':'carro',parroquia:'parroquia',feria:'feria',cuarto:'cuarto',
  sala:'sala',cabina:'cabina',oficina:'oficina',tavo:'tavo',calleNoche:'calle-noche',titulo:'titulo'};

/* ---------- lote 2: imágenes que reemplazan dibujos de código cuando existen en img/lote2/ ---------- */
const LOTE2=['moto-tavo','cartulina-vende','premio-mercado','premio-tele','premio-bici','hernan-ventana','perro-puerta',
 'dado-peluche','dado-botella','dado-parlante','sobre-lleno','sobre-vacio','manos','contacto','billetes','cartel','casco','moneda-natilla',
 'cajera-n','mesero-n','bigote-n','portero-s','madretavo-d','julian-s','av-tavo','av-vale','av-mama','av-ramiro','av-lucia','av-jugada',
 'sim-siete','sim-diamante','sim-trebol','sim-estrella','gacha-dorso','gacha-comun','gacha-rara','gacha-epica','gacha-legendaria','cancha','tex-madera','tex-cuero'];
const HAY={},IMG2={};
const U2=p=>(window.__IMG&&window.__IMG[p])||p;const L2=n=>U2('img/lote2/'+n+'.webp');
A.hay=n=>!!HAY[n];A.l2=L2;A.img2=n=>IMG2[n];
(typeof fetch==='function'?fetch(U2('img/lote2/lista.json')):Promise.reject()).then(r=>r.ok?r.json():[]).catch(()=>[]).then(lista=>LOTE2.filter(n=>lista.includes(n)).forEach(n=>{const im=new Image();im.onload=()=>{HAY[n]=true;IMG2[n]=im;
  const m=n.match(/^(portero|madretavo|julian)-(\w)$/);if(m&&POSE[m[1]]&&!POSE[m[1]].includes(m[2]))POSE[m[1]]+=m[2];
  const nu=n.match(/^(cajera|mesero|bigote)-n$/);if(nu)POSE[nu[1]]='n';};im.src=L2(n)}));

const silueta=A.persona;
function postura(e){
  if(e.cara) return 'cara';
  if(e.brow<0&&e.smile<0) return 'f';
  if(e.brow>0) return 'u';
  if(e.down) return 'd';
  if(e.look) return 'l';
  if(e.smile>0) return 's';
  return 'n';
}
const RESERVA={f:'dn',u:'sn',d:'n',l:'n',s:'n'};
A.persona=function(key,e={}){
  const p=POSE[key]; if(!p) return ['cajera','mesero','bigote'].includes(key)?'':silueta(key,e);
  let c=postura(e);
  if(c==='cara'){ if(key==='ramiro') return `<img class="cara" src="img/pj/ramiro-cara.webp" alt="" draggable="false">`; c='n'; }
  if(!p.includes(c)) c=[...(RESERVA[c]||'n')].find(x=>p.includes(x))||'n';
  const vuelta=e.look>0&&c==='l';
  const src=['cajera','mesero','bigote'].includes(key)||HAY[key+'-'+c]&&!/^(ramiro|rosa|valeria|tavo|lucia|elkin|gladys|fabiola|crupier)$/.test(key)?L2(key+'-'+c):`img/pj/${key}-${c}.webp`;
  const img=`<img src="${src}" alt="" draggable="false">`;
  return vuelta?`<div style="height:100%;transform:scaleX(-1)">${img}</div>`:img;
};
/* ---------- fondos ---------- */
const K=1280/1536, DY=-(853.333-720)/2;           // de píxeles de la imagen a la escena
const P=(x,y)=>[+(x*K).toFixed(1),+(y*K+DY).toFixed(1)];
function aviso(x,y,txt,size,c,cls='',ancho=0,giro=0){
  /* letras de tubo de neón: halo ancho, halo cercano y el núcleo casi blanco */
  const L=ancho?` textLength="${ancho}" lengthAdjust="spacingAndGlyphs"`:'';
  const t=(extra)=>`<text x="${x}" y="${y}"${L} ${extra}>${txt}</text>`;
  return `<g class="${cls}" transform="rotate(${giro} ${x} ${y})" font-family="Tilt Neon,Barlow Condensed,sans-serif" font-size="${size}" text-anchor="middle" letter-spacing="${(size*.06).toFixed(1)}">
   <defs><filter id="avH" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${(size*.22).toFixed(1)}"/></filter><filter id="avC" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="${(size*.06).toFixed(1)}"/></filter></defs>
   ${t(`fill="${c}" opacity=".55" filter="url(#avH)"`)}
   ${t(`fill="none" stroke="${c}" stroke-width="${(size*.09).toFixed(1)}" filter="url(#avC)"`)}
   ${t(`fill="#fff0f6" stroke="${c}" stroke-width="${(size*.025).toFixed(1)}"`)}</g>`;
}
const MOTO=(x,y,s)=>{/* silueta a contraluz, como los personajes */
  const rueda=(cx)=>`<g transform="translate(${cx} 20)"><circle r="40" fill="#050407"/><circle r="40" fill="none" stroke="#ffd65a" stroke-opacity=".7" stroke-width="2.5"/><circle r="31" fill="none" stroke="#2a2630" stroke-width="5"/><circle r="31" fill="none" stroke="#ffd65a" stroke-opacity=".25" stroke-width="1"/>${Array.from({length:12},(_,i)=>`<line x1="0" y1="0" x2="${(29*Math.cos(i*Math.PI/6)).toFixed(1)}" y2="${(29*Math.sin(i*Math.PI/6)).toFixed(1)}" stroke="#3a3440" stroke-width="1.2"/>`).join('')}<circle r="8" fill="#16131a" stroke="#ffd65a" stroke-opacity=".5"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" style="filter:drop-shadow(0 0 6px rgba(255,214,90,.35))">
  <ellipse cx="0" cy="60" rx="165" ry="11" fill="#000" opacity=".6"/>
  <ellipse cx="150" cy="58" rx="120" ry="16" fill="#ffe7a0" opacity=".08"/>
  ${rueda(-92)}${rueda(96)}
  <path d="M-92 20 L-60 -14 L-20 -12" stroke="#0a080d" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M-58 -4 L-10 8 L30 10 L44 -4" stroke="#0a080d" stroke-width="7" fill="none"/>
  <path d="M-30 30 L30 30 Q48 30 52 18 L40 2 L-20 0 Z" fill="#0b090e"/>
  <path d="M-34 24 L-118 10 L-122 16 L-36 34Z" fill="#141118" stroke="#ffd65a" stroke-opacity=".35" stroke-width="1.5"/>
  <rect x="-24" y="-6" width="50" height="34" rx="6" fill="#0d0b10" stroke="#ffd65a" stroke-opacity=".3"/>
  <path d="M-64 -30 L18 -34 L26 -18 L-58 -12Z" fill="#0a080d"/>
  <path d="M-68 -40 Q-40 -46 -6 -44 L-4 -34 L-66 -30Z" fill="#0a080d" stroke="#ffd65a" stroke-opacity=".5" stroke-width="2"/>
  <path d="M-6 -48 C10 -66 52 -64 64 -44 L58 -30 L-2 -32Z" fill="#0a080d" stroke="#ffd65a" stroke-opacity=".6" stroke-width="2"/>
  <path d="M4 -56 C20 -64 46 -62 56 -50" stroke="#fff1c0" stroke-width="2" fill="none" opacity=".35"/>
  <path d="M60 -40 L96 20" stroke="#0a080d" stroke-width="10" stroke-linecap="round"/>
  <path d="M64 -40 L98 18" stroke="#ffd65a" stroke-opacity=".45" stroke-width="2"/>
  <path d="M54 -62 L70 -76 L92 -78" stroke="#0a080d" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M70 -76 L66 -96" stroke="#0a080d" stroke-width="3"/><ellipse cx="64" cy="-100" rx="9" ry="6" fill="#0a080d" stroke="#ffd65a" stroke-opacity=".5"/>
  <path d="M72 -56 L96 -52 L94 -36 L74 -40Z" fill="#0a080d"/>
  <ellipse cx="100" cy="-46" rx="10" ry="12" fill="#fff4cf"/><ellipse cx="100" cy="-46" rx="22" ry="22" fill="#ffe7a0" opacity=".35"/>
  
  <path d="M-150 -96 L-80 -96 L-78 -34 L-148 -34Z" fill="#0c0a0f" stroke="#ffd65a" stroke-opacity=".7" stroke-width="2.5"/>
  <path d="M-142 -86 L-88 -86" stroke="#ffd65a" stroke-opacity=".35" stroke-width="2"/>
  <path d="M-114 -34 L-108 -22 L-70 -24" stroke="#0a080d" stroke-width="5" fill="none"/>
  <circle cx="-150" cy="-46" r="4" fill="#ff3a3a"/><circle cx="-150" cy="-46" r="12" fill="#ff3a3a" opacity=".3"/>
  <path d="M-10 30 L-24 58" stroke="#0a080d" stroke-width="4"/>
</g>`};
const ENCIMA={
  calle:()=>aviso(799,100,'CASINO LUCERO',54,'#ff4f9a','titila',360,-5),
  pasillo:()=>{const [x,y]=P(1105,135);return aviso(x,y,'SALIDA',20,'#8affb0')},
  calleNoche:a=>{if(!a)return '';const [x,y]=P(1350,500);if(HAY['cartulina-vende']){const cx=x-122,cy=y+8;return `<g transform="rotate(-4 ${cx} ${cy})" opacity=".92"><image href="${L2('cartulina-vende')}" x="${cx-30}" y="${cy-28}" width="60" height="56"/><text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="10" textLength="38" lengthAdjust="spacingAndGlyphs" fill="#1a1a1a">SE VENDE</text></g>`}return `<g transform="rotate(-3 ${x} ${y})"><rect x="${x-46}" y="${y-17}" width="92" height="34" fill="#ffe94a" opacity=".85"/><text x="${x}" y="${y+8}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="21" fill="#111">SE VENDE</text></g>`},
  tavo:a=>{if(!a)return '';const [x,y]=P(300,640);if(HAY['moto-tavo'])return `<image href="${L2('moto-tavo')}" x="${x-230}" y="${y-200}" width="460" height="307"/>`;return MOTO(x,y,1)}
};
const fondoCodigo={};
Object.keys(BG).forEach(k=>{
  fondoCodigo[k]=A.F[k];
  A.F[k]=function(arg){
    const f=typeof BG[k]==='function'?BG[k](arg):BG[k];
    const vin='v'+Math.random().toString(36).slice(2,7);
    const tit=k==='titulo';
    // en el título la ruleta se corre a la derecha para dejar el nombre del juego a la izquierda
    const img=tit?`<rect width="1280" height="720" fill="#050307"/><image href="img/bg/${f}.webp" x="260" y="${DY}" width="1280" height="853.333" preserveAspectRatio="xMidYMid slice"/><rect width="520" height="720" fill="url(#${vin}t)"/>`
                 :`<image href="img/bg/${f}.webp" x="0" y="${DY}" width="1280" height="853.333" preserveAspectRatio="xMidYMid slice"/>`;
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin slice"><defs>
      <radialGradient id="${vin}" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
      <linearGradient id="${vin}t" x1="0" x2="1"><stop offset=".5" stop-color="#050307"/><stop offset="1" stop-color="#050307" stop-opacity="0"/></linearGradient></defs>
      ${img}${ENCIMA[k]?ENCIMA[k](arg):''}<rect width="1280" height="720" fill="url(#${vin})"/></svg>`;
  };
});
A.fondoCodigo=fondoCodigo;
/* precarga: fondos primero, luego personajes, sin estorbar el arranque */
function precarga(){
  const fs=new Set(['casa-noche','carro-noche','calle-noche']);Object.values(BG).forEach(v=>typeof v==='string'&&fs.add(v));
  const ps=['ramiro-cara'];Object.keys(POSE).forEach(k=>[...POSE[k]].forEach(c=>ps.push(k+'-'+c)));
  const lista=[...[...fs].map(f=>'img/bg/'+f+'.webp'),...ps.filter(p=>!HAY[p]&&!/^(cajera|mesero|bigote)-/.test(p)).map(p=>'img/pj/'+p+'.webp')];
  let i=0;const sig=()=>{if(i>=lista.length)return;const im=new Image();im.onload=im.onerror=()=>setTimeout(sig,30);im.src=lista[i++]};
  for(let k=0;k<3;k++)sig();
}
try{const st=document.createElement('style');st.textContent=`
.ch img{width:100%;height:100%;object-fit:contain;object-position:50% 100%;display:block;user-select:none;-webkit-user-drag:none;animation:respira 5.5s ease-in-out infinite;transform-origin:50% 100%}
.ch:has(img.cara){left:50%!important;width:1280px;height:720px;margin-left:-640px;bottom:0}
.ch img.cara{object-fit:cover;animation:none}
#luz{opacity:.55}`;document.head.appendChild(st);
if(document.readyState==='complete')setTimeout(precarga,800);else addEventListener('load',()=>setTimeout(precarga,800));}catch(e){}
})();

/* insertos pintados del lote 2, con el texto que pone el juego */
(function(){const A=window.ARTE;if(!A||!A.I)return;
 const MAPA={sobre:['sobre-lleno','<g transform="rotate(-6 300 270)" font-family="Caveat,cursive" font-weight="700" fill="#15245a" opacity=".9"><text x="258" y="246" font-size="34">Cadena.</text><text x="266" y="278" font-size="34">Diciembre.</text><path d="M266 286 q52 6 100 -4" stroke="#15245a" stroke-width="2.4" fill="none"/></g>'],
  sobreVacio:['sobre-vacio',''],manos:['manos','<defs><radialGradient id="mBr"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#e0b052"/><stop offset="1" stop-color="#e0b052" stop-opacity="0"/></radialGradient></defs><ellipse cx="333" cy="153" rx="12" ry="11" fill="#160a12" opacity=".95"/><circle cx="524" cy="336" r="16" fill="url(#mBr)" opacity=".55"/><ellipse cx="524" cy="337" rx="8" ry="3.4" fill="#e9c46a" transform="rotate(-20 524 337)"/>'],contacto:['contacto','<g transform="rotate(-9 354 172)" font-family="Barlow Condensed,sans-serif" fill="#1c2430" text-anchor="middle"><text x="354" y="128" font-size="11" opacity=".7">CONTACTO NUEVO</text><text x="354" y="152" font-size="10" opacity=".6">Nombre</text><text x="354" y="176" font-size="26" font-weight="700">Socio</text><text x="354" y="198" font-size="10" opacity=".6">Celular</text><text x="354" y="216" font-size="15" font-weight="600">315 ••• ••••</text></g>'],billetes:['billetes',''],casco:['casco',''],monedaNatilla:['moneda-natilla',''],
  cartel:['cartel','<g transform="rotate(-1.5 445 212)"><text x="445" y="205" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="42" fill="#1a1612">SE VENDE</text><text x="445" y="252" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="34" fill="#1a1612">310 482 ••••</text></g>']};
 Object.entries(MAPA).forEach(([k,[f,txt]])=>{const viejo=A.I[k];if(!viejo)return;A.I[k]=function(){if(!ARTE.hay(f))return viejo.apply(this,arguments);
   return `<svg class="l2" viewBox="0 0 760 470" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><image href="${ARTE.l2(f)}" x="0" y="-15" width="760" height="506.7" preserveAspectRatio="xMidYMid slice"/>${txt}</svg>`}});
})();
