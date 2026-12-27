/* El margen — arte hecho con código (SVG). Fondos 1280x720 y personajes 400x600. */
(function(){
let uid=0;
const U=()=> 'u'+(++uid);
const S=(w,h,inner,defs='')=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${inner}</svg>`;
const lg=(id,a,b,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rg=(id,a,b)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
const R=(x,y,w,h,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

/* ---------- personajes ---------- */
const PJ={
  ramiro:{skin:'#c99a72',hair:'#bdb8ae',style:'peinado',shirt:'#eef0f2',jacket:'#d8c6a1',stache:'#a9a49a',lines:2,pen:1,collar:1,brow:'#9d978c'},
  rosa:{skin:'#a8754f',hair:'#2b1d17',style:'mono',shirt:'#7a3646',cardigan:'#4b3a3a',earring:1,lines:1,brow:'#2b1d17'},
  valeria:{skin:'#b98462',hair:'#24170f',style:'cola',shirt:'#8c7cc6',hood:1,brow:'#24170f',young:1},
  tavo:{skin:'#8b5a3b',hair:'#17100c',style:'rizo',shirt:'#e2622b',stripe:1,brow:'#17100c',grin:1},
  lucia:{skin:'#c28b63',hair:'#1c120d',style:'largo',shirt:'#d1a23a',glasses:1,brow:'#1c120d'},
  elkin:{skin:'#d3a47e',hair:'#e9e6df',style:'calvo',shirt:'#f3eee0',guaya:1,lines:2,heavy:1,brow:'#cfcac0',chain:1},
  crupier:{skin:'#b07a56',hair:'#1b1310',style:'liso',shirt:'#f2f2f2',vest:'#16161a',bow:'#a3212b',brow:'#1b1310'},
  gladys:{skin:'#b6825c',hair:'#4a3f3a',style:'crespo',shirt:'#3f6f8a',apron:'#e9d7a8',lines:1,brow:'#3a302b'},
  fabiola:{skin:'#c79b78',hair:'#9c958d',style:'crespo',shirt:'#6b5a8a',glasses:1,lines:2,brow:'#8a847c'},
  madretavo:{skin:'#8f603f',hair:'#2a1c16',style:'mono',shirt:'#5f7d58',lines:1,brow:'#2a1c16'},
  julian:{skin:'#b0805c',hair:'#1a120d',style:'corto',shirt:'#2f5d9e',jacket:'#2f5d9e',brow:'#1a120d',young:1},
  portero:{skin:'#7f5338',hair:'#111',style:'corto',shirt:'#1c1c22',jacket:'#1c1c22',brow:'#111'}
};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
function persona(key,e={}){
  const p=PJ[key]; if(!p) return '';
  const id=U(), sk=p.skin, dk=shade(sk,-.18), lt=shade(sk,.12);
  const look=e.look||0, sm=e.smile??(p.grin?1:0), br=e.brow||0, down=e.down;
  let o='';
  // cuerpo
  const body=`M40 600 C46 520 70 470 120 448 C150 436 170 430 200 430 C230 430 250 436 280 448 C330 470 354 520 360 600Z`;
  o+=`<path d="${body}" fill="${p.shirt}"/>`;
  o+=`<path d="M200 430 C250 436 330 470 360 600 L300 600 C296 520 260 470 200 452Z" fill="#000" opacity=".16"/>`;
  if(p.stripe) o+=`<path d="M60 540 L340 540 L344 556 L56 556Z" fill="#f2f2f2" opacity=".75"/>`;
  if(p.hood) o+=`<path d="M128 446 C150 470 250 470 272 446 C262 486 138 486 128 446Z" fill="${shade(p.shirt,-.2)}"/><path d="M186 470 l-6 70 M214 470 l6 70" stroke="#eee" stroke-width="4"/>`;
  if(p.guaya) o+=`<path d="M120 500 L120 600 M280 500 L280 600 M150 470 L150 600 M250 470 L250 600" stroke="${shade(p.shirt,-.12)}" stroke-width="5"/><circle cx="200" cy="510" r="5" fill="#cfc8b6"/><circle cx="200" cy="560" r="5" fill="#cfc8b6"/>`;
  if(p.collar||p.vest||p.guaya) o+=`<path d="M160 432 L200 482 L240 432 L226 428 L200 462 L174 428Z" fill="${shade(p.shirt,-.08)}"/>`;
  if(p.vest) o+=`<path d="M92 460 C120 446 150 440 176 444 L200 520 L224 444 C250 440 280 446 308 460 L330 600 L70 600Z" fill="${p.vest}"/><path d="M182 452 l18 8 l18 -8 l0 22 l-18 -8 l-18 8Z" fill="${p.bow}"/>`;
  if(p.jacket){const j=p.jacket;o+=`<path d="M40 600 C46 520 70 470 120 448 C140 440 158 434 172 432 L204 560 L196 600Z" fill="${j}"/><path d="M360 600 C354 520 330 470 280 448 C260 440 242 434 228 432 L204 560 L208 600Z" fill="${shade(j,-.1)}"/><path d="M172 432 L150 470 L186 492Z M228 432 L250 470 L214 492Z" fill="${shade(j,-.18)}"/>`;}
  if(p.cardigan){const j=p.cardigan;o+=`<path d="M40 600 C46 520 70 470 120 448 L150 440 L176 600Z" fill="${j}"/><path d="M360 600 C354 520 330 470 280 448 L250 440 L224 600Z" fill="${shade(j,-.1)}"/>`;}
  if(p.apron) o+=`<path d="M128 470 L272 470 L286 600 L114 600Z" fill="${p.apron}"/><path d="M140 470 C150 440 160 436 168 434 M260 470 C250 440 240 436 232 434" stroke="${p.apron}" stroke-width="10" fill="none"/>`+rep(6,i=>`<circle cx="${148+i*22}" cy="${520+(i%2)*30}" r="6" fill="#c0504d" opacity=".7"/>`);
  if(p.pen) o+=`<rect x="236" y="470" width="6" height="34" rx="2" fill="#1d2a6a" transform="rotate(4 239 487)"/><rect x="226" y="486" width="34" height="3" fill="${shade(p.shirt,-.15)}"/>`;
  if(p.chain) o+=`<path d="M168 440 C180 470 220 470 232 440" stroke="#d9b44a" stroke-width="4" fill="none"/>`;
  // cuello
  o+=`<path d="M170 360 L170 438 C186 452 214 452 230 438 L230 360Z" fill="${dk}"/>`;
  // pelo de atrás
  const hs=p.style, hc=p.hair;
  if(hs==='largo') o+=`<path d="M116 230 C110 330 130 400 170 430 L230 430 C270 400 290 330 284 230Z" fill="${shade(hc,-.1)}"/>`;
  if(hs==='cola') o+=`<path d="M262 200 C330 210 330 330 296 380 C290 330 290 280 262 250Z" fill="${shade(hc,-.1)}"/>`;
  if(hs==='mono') o+=`<circle cx="200" cy="146" r="40" fill="${hc}"/>`;
  if(hs==='liso') o+=`<circle cx="270" cy="214" r="26" fill="${hc}"/>`;
  // orejas
  o+=`<ellipse cx="124" cy="262" rx="14" ry="24" fill="${dk}"/><ellipse cx="276" cy="262" rx="14" ry="24" fill="${dk}"/>`;
  if(p.earring) o+=`<circle cx="124" cy="290" r="5" fill="#d9b44a"/><circle cx="276" cy="290" r="5" fill="#d9b44a"/>`;
  // cara
  const jaw=p.heavy?`M122 236 C122 150 278 150 278 236 C280 318 252 366 200 372 C148 366 120 318 122 236Z`:p.young?`M126 236 C126 152 274 152 274 236 C274 314 244 356 200 362 C156 356 126 314 126 236Z`:`M124 236 C124 150 276 150 276 236 C276 316 248 360 200 366 C152 360 124 316 124 236Z`;
  o+=`<clipPath id="${id}f"><path d="${jaw}"/></clipPath><path d="${jaw}" fill="${sk}"/>`;
  o+=`<g clip-path="url(#${id}f)"><ellipse cx="290" cy="270" rx="70" ry="130" fill="${dk}" opacity=".55"/><ellipse cx="150" cy="210" rx="40" ry="50" fill="${lt}" opacity=".35"/></g>`;
  // arrugas
  if(p.lines>=1) o+=`<path d="M160 312 C166 326 172 332 180 336 M240 312 C234 326 228 332 220 336" stroke="${dk}" stroke-width="3" fill="none" opacity=".7"/>`;
  if(p.lines>=2) o+=`<path d="M162 196 C185 190 215 190 238 196 M168 210 C188 205 212 205 232 210" stroke="${dk}" stroke-width="2.5" fill="none" opacity=".6"/><path d="M146 262 l-10 4 M254 262 l10 4" stroke="${dk}" stroke-width="2.5" opacity=".7"/>`;
  // ojos
  const ey=down?262:256, px=look*6, py=down?4:0;
  o+=`<g class="blink">`+[170,230].map(x=>`<ellipse cx="${x}" cy="${ey}" rx="12" ry="${down?5:7.5}" fill="#f7f2ea"/><circle cx="${x+px}" cy="${ey+py*0.3}" r="5.5" fill="#1e1410"/>`).join('')+`</g>`;
  o+=`<path d="M156 ${ey-6} C164 ${ey-12} 178 ${ey-12} 184 ${ey-6} M216 ${ey-6} C222 ${ey-12} 236 ${ey-12} 244 ${ey-6}" stroke="${dk}" stroke-width="3" fill="none"/>`;
  // cejas
  const bb=br>0?-8:br<0?4:0;
  o+=`<path d="M152 ${232+bb} C162 ${224+bb} 178 ${224+bb} 188 ${230+(br<0?6:bb)}" stroke="${p.brow}" stroke-width="${p.heavy||key==='ramiro'?7:5}" stroke-linecap="round" fill="none"/><path d="M248 ${232+bb} C238 ${224+bb} 222 ${224+bb} 212 ${230+(br<0?6:bb)}" stroke="${p.brow}" stroke-width="${p.heavy||key==='ramiro'?7:5}" stroke-linecap="round" fill="none"/>`;
  // nariz
  o+=`<path d="M204 262 C206 280 212 292 208 300 C202 304 194 302 190 298" stroke="${dk}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if(p.glasses) o+=`<g fill="none" stroke="#2a2a2a" stroke-width="4"><rect x="148" y="238" width="44" height="34" rx="10"/><rect x="208" y="238" width="44" height="34" rx="10"/><path d="M192 252 h16"/></g>`;
  // bigote y boca
  if(p.stache) o+=`<path d="M170 318 C182 306 218 306 230 318 C220 322 206 318 200 316 C194 318 180 322 170 318Z" fill="${p.stache}"/>`;
  const my=p.stache?330:324;
  o+= sm>0?`<path d="M176 ${my} C188 ${my+16} 212 ${my+16} 224 ${my}" stroke="#6e3b30" stroke-width="4" fill="${p.grin?'#fff':'none'}" stroke-linecap="round"/>`
     :sm<0?`<path d="M180 ${my+8} C192 ${my} 208 ${my} 220 ${my+8}" stroke="#6e3b30" stroke-width="4" fill="none" stroke-linecap="round"/>`
     :`<path d="M182 ${my+2} C194 ${my+5} 206 ${my+5} 218 ${my+2}" stroke="#6e3b30" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // pelo de adelante
  if(hs==='peinado') o+=`<path d="M122 230 C116 150 160 122 210 124 C262 126 290 160 280 236 C272 200 262 182 246 176 C226 168 186 166 160 176 C138 186 128 204 122 230Z" fill="${hc}"/><path d="M160 170 C190 156 230 156 262 170" stroke="${shade(hc,-.2)}" stroke-width="3" fill="none"/><path d="M174 160 C200 150 230 150 250 160" stroke="${shade(hc,.3)}" stroke-width="3" fill="none"/>`;
  if(hs==='mono'||hs==='liso') o+=`<path d="M122 236 C114 150 170 128 200 128 C240 128 290 150 278 236 C270 196 250 176 200 172 C150 176 130 196 122 236Z" fill="${hc}"/>`;
  if(hs==='cola') o+=`<path d="M122 240 C112 150 170 126 204 126 C250 126 292 160 278 242 C268 200 240 186 210 176 C196 196 160 200 140 206 C130 214 126 226 122 240Z" fill="${hc}"/><circle cx="268" cy="206" r="10" fill="#e07aa0"/>`;
  if(hs==='rizo') o+=rep(14,i=>`<circle cx="${130+((i*37)%150)}" cy="${150+((i*23)%50)}" r="${22+(i%3)*4}" fill="${hc}"/>`)+`<path d="M122 230 C120 180 140 160 160 170 L130 240Z M278 230 C280 180 262 160 240 170 L270 240Z" fill="${hc}"/>`;
  if(hs==='largo') o+=`<path d="M120 250 C110 150 170 124 204 124 C250 124 294 156 280 252 C272 210 258 184 236 172 C210 190 170 196 140 200 C128 214 122 232 120 250Z" fill="${hc}"/>`;
  if(hs==='calvo') o+=`<path d="M122 256 C118 220 124 200 134 190 C132 220 136 240 140 262Z M278 256 C282 220 276 200 266 190 C268 220 264 240 260 262Z" fill="${hc}"/><ellipse cx="186" cy="170" rx="40" ry="14" fill="${lt}" opacity=".5"/>`;
  if(hs==='crespo') o+=rep(16,i=>`<circle cx="${124+((i*29)%156)}" cy="${146+((i*17)%60)}" r="${20+(i%4)*3}" fill="${i%3?hc:shade(hc,.15)}"/>`);
  if(hs==='corto') o+=`<path d="M124 230 C118 156 170 130 204 130 C246 130 286 160 276 230 C270 196 252 180 204 176 C160 178 132 196 124 230Z" fill="${hc}"/>`;
  return S(400,600,o).replace('preserveAspectRatio="xMidYMid slice"','preserveAspectRatio="xMidYMax meet"');
}

/* ---------- piezas comunes ---------- */
const moneda=(x,y,r=10)=>`<g transform="translate(${x} ${y})"><ellipse class="coin" cx="0" cy="0" rx="${r}" ry="${r}" fill="#e3c35a" stroke="#a88a2a" stroke-width="2"/></g>`;
const hombreMoneda=(x,y,s=1,flip=0)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">
  <path d="M-34 0 C-32 -40 -24 -66 0 -70 C24 -66 32 -40 34 0Z" fill="#d8c6a1"/>
  <path d="M-8 -72 L8 -72 L6 -60 L-6 -60Z" fill="#a37e5e"/>
  <ellipse cx="0" cy="-88" rx="16" ry="19" fill="#b88a64"/>
  <path d="M-16 -94 C-14 -110 14 -112 17 -94 C10 -102 -8 -102 -16 -94Z" fill="#bdb8ae"/>
  <path d="M26 -40 C40 -46 48 -52 50 -58" stroke="#d8c6a1" stroke-width="10" stroke-linecap="round" fill="none"/>
  ${moneda(52,-62,5)}
</g>`;
const bombillos=(y,n,w)=>{let o=`<path d="M0 ${y} Q${w/2} ${y+40} ${w} ${y}" stroke="#1a1410" stroke-width="2" fill="none"/>`;const cs=['#ff5a4e','#ffd34e','#4ee38a','#4eb6ff','#ff7ad1'];for(let i=0;i<n;i++){const t=(i+.5)/n,x=t*w,yy=y+40*4*t*(1-t)*.5*2*.5*2;o+=`<circle cx="${x}" cy="${y+ (40*(1-(2*t-1)**2))*0.5+4}" r="7" fill="${cs[i%5]}" ${i===7?'class="flick"':''}/><circle cx="${x}" cy="${y+(40*(1-(2*t-1)**2))*0.5+4}" r="22" fill="${cs[i%5]}" opacity=".18" ${i===7?'class="flick"':''}/>`;}return o};

/* ---------- fondos ---------- */
const F={};
F.negro=()=>S(1280,720,R(0,0,1280,720,'#050404'));
F.calle=()=>S(1280,720,`
 ${R(0,0,1280,720,'url(#cs)')}
 ${rep(40,i=>`<circle cx="${(i*197)%1280}" cy="${(i*71)%220}" r="1.5" fill="#fff" opacity="${.2+(i%4)*.15}"/>`)}
 <path d="M0 300 L120 300 L120 220 L260 220 L260 280 L1000 280 L1000 200 L1140 200 L1140 290 L1280 290 L1280 560 L0 560Z" fill="#1a1426"/>
 ${R(300,150,680,410,'#2a1b22')}
 ${R(300,150,680,26,'#3b2730')}
 <g><rect x="380" y="190" width="520" height="92" rx="14" fill="#1a0d12" stroke="#ff3b4e" stroke-width="5"/>
 <text x="640" y="256" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="64" fill="#ff8a94" stroke="#ff3b4e" stroke-width="2" letter-spacing="10">CASINO LUCERO</text>
 <rect x="380" y="190" width="520" height="92" rx="14" fill="none" stroke="#ff3b4e" stroke-width="16" opacity=".18"/></g>
 <rect x="520" y="330" width="240" height="230" fill="url(#cd)"/>
 <path d="M640 330 L640 560" stroke="#3a2b24" stroke-width="6"/>
 <rect x="520" y="330" width="240" height="230" fill="none" stroke="#b08a3e" stroke-width="6"/>
 ${R(330,330,150,170,'#3a2026')}${R(800,330,150,170,'#3a2026')}
 ${rep(6,i=>`<rect x="${342+(i%3)*44}" y="${350+Math.floor(i/3)*70}" width="34" height="54" rx="4" fill="${['#ff5a6a','#ffd34e','#5ad0ff'][i%3]}" opacity=".55"/>`)}
 ${rep(6,i=>`<rect x="${812+(i%3)*44}" y="${350+Math.floor(i/3)*70}" width="34" height="54" rx="4" fill="${['#5ad0ff','#ff5a6a','#ffd34e'][i%3]}" opacity=".55"/>`)}
 ${R(0,560,1280,160,'#141016')}
 <path d="M0 560 L1280 560 L1280 600 L0 600Z" fill="#221a20"/>
 <path d="M420 600 L860 600 L1280 720 L0 720Z" fill="#ff3b4e" opacity=".08"/>
 <path d="M520 600 L760 600 L800 720 L480 720Z" fill="#ffcf7a" opacity=".07"/>
 <g transform="translate(1120 360)"><rect x="-4" y="0" width="8" height="200" fill="#3a3a44"/><rect x="-40" y="-10" width="80" height="54" rx="6" fill="#2f6fb0"/><text x="0" y="24" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="26" fill="#fff">BUS</text></g>
`,lg('cs','#17112a','#3a1f3a')+lg('cd','#ffcf7a','#8a5a2a'));

F.salon=()=>S(1280,720,`
 ${R(0,0,1280,720,'#1d0f12')}
 ${R(0,0,1280,250,'url(#sc)')}
 ${rep(5,i=>`<g transform="translate(${140+i*250} 70)"><path d="M-60 0 L60 0 L40 30 L-40 30Z" fill="#7a5a2a"/><ellipse cx="0" cy="34" rx="90" ry="20" fill="#ffd98a" opacity=".22"/></g>`)}
 <rect x="760" y="190" width="460" height="150" fill="#2a1810"/>
 ${rep(14,i=>`<rect x="${780+i*30}" y="${206+(i%3)*4}" width="14" height="${40-(i%3)*6}" rx="3" fill="${['#7a4a2a','#3a6a3a','#c0a050','#8a2a2a'][i%4]}"/>`)}
 <rect x="780" y="260" width="420" height="10" fill="#4a2c1a"/>
 ${rep(12,i=>`<rect x="${790+i*34}" y="276" width="20" height="${30-(i%2)*8}" rx="3" fill="${['#c9a35a','#5a7a9a','#9a5a3a'][i%3]}" opacity=".85"/>`)}
 <rect x="740" y="330" width="500" height="60" fill="#4a2616"/><rect x="740" y="326" width="500" height="10" fill="#7a4a26"/>
 ${hombreMoneda(1010,330,1.05)}
 <rect x="990" y="330" width="40" height="70" fill="#3a1e12"/>
 ${rep(4,i=>`<g transform="translate(${60+i*160} 250)"><rect width="120" height="300" rx="16" fill="#2c2230"/><rect x="14" y="20" width="92" height="120" rx="8" fill="${['#2a3a8a','#8a2a5a','#2a7a6a','#8a6a1a'][i]}"/>${rep(3,j=>`<rect x="${22+j*28}" y="${44}" width="22" height="72" rx="4" fill="#f4ede4" opacity=".9"/>`)}<circle cx="60" cy="170" r="14" fill="#ff4a4a"/><rect x="14" y="200" width="92" height="20" rx="4" fill="#111"/><rect x="0" y="-12" width="120" height="16" rx="6" fill="${['#ff5a6a','#ffd34e','#5ad0ff','#7aff9a'][i]}" opacity=".8"/></g>`)}
 <path d="M0 540 L1280 470 L1280 720 L0 720Z" fill="url(#alf)"/>
 ${rep(18,i=>`<circle cx="${(i*151)%1280}" cy="${560+(i*37)%150}" r="${10+(i%3)*4}" fill="#e3b04a" opacity=".22"/>`)}
`,lg('sc','#2a1418','#1d0f12')+`<linearGradient id="alf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1420"/><stop offset="1" stop-color="#2a0a10"/></linearGradient>`);

F.mesa=()=>S(1280,720,`
 ${R(0,0,1280,720,'#1a0d10')}
 ${R(0,0,1280,150,'#24120f')}
 <rect x="640" y="70" width="560" height="60" fill="#3a2010"/>
 ${rep(16,i=>`<rect x="${650+i*34}" y="${40}" width="14" height="30" rx="3" fill="${['#7a4a2a','#3a6a3a','#c0a050'][i%3]}" opacity=".7"/>`)}
 ${hombreMoneda(930,130,.55)}
 ${R(0,150,1280,570,'url(#fe)')}
`,lg('fe','#145c3c','#0b3a26'));

F.pasillo=()=>S(1280,720,`
 ${R(0,0,1280,720,'#1a1214')}
 <path d="M0 0 L420 180 L860 180 L1280 0Z" fill="#241a1c"/>
 <path d="M0 720 L420 520 L860 520 L1280 720Z" fill="#3a1218"/>
 <path d="M0 0 L420 180 L420 520 L0 720Z" fill="#2a1d1f"/>
 <path d="M1280 0 L860 180 L860 520 L1280 720Z" fill="#221819"/>
 <rect x="420" y="180" width="440" height="340" fill="#120c0d"/>
 <rect x="560" y="250" width="160" height="270" fill="url(#pd)"/>
 <text x="640" y="236" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="30" fill="#7aff9a" opacity=".85">SALIDA</text>
 <g transform="translate(70 230)"><rect width="250" height="190" fill="#2a2024" stroke="#5a4a3a" stroke-width="6"/><rect x="20" y="20" width="210" height="110" fill="#ffe3a8" opacity=".35"/><text x="125" y="170" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="34" fill="#e8b04a">CAJA</text>${rep(3,i=>`<line x1="${70+i*55}" y1="20" x2="${70+i*55}" y2="130" stroke="#5a4a3a" stroke-width="4"/>`)}</g>
 ${hombreMoneda(790,520,1.1,1)}
`,lg('pd','#d8f0e0','#5a7a6a'));

F.bus=()=>S(1280,720,`
 ${R(0,0,1280,720,'#0e0d14')}
 <g class="drift">${rep(24,i=>`<circle cx="${i*60+20}" cy="${220+(i%4)*18}" r="${3+(i%3)}" fill="${['#ffcf7a','#ff6a5a','#fff'][i%3]}" opacity=".7"/>`)}${rep(24,i=>`<circle cx="${640+i*60+20}" cy="${220+(i%4)*18}" r="${3+(i%3)}" fill="${['#ffcf7a','#ff6a5a','#fff'][i%3]}" opacity=".7"/>`)}</g>
 ${R(0,0,1280,140,'#1c1a22')}${R(0,330,1280,390,'#1c1a22')}
 ${rep(4,i=>R(i*330-10,130,26,220,'#26232c'))}
 <rect x="0" y="140" width="1280" height="8" fill="#3a3640"/>
 ${rep(3,i=>`<g transform="translate(${120+i*420} 380)"><rect width="300" height="260" rx="24" fill="#4a1f2a"/><rect x="12" y="12" width="276" height="120" rx="18" fill="#5a2734"/>${rep(6,j=>`<rect x="${30+j*42}" y="30" width="20" height="80" rx="6" fill="#6a2f3e"/>`)}</g>`)}
 <rect x="600" y="0" width="16" height="720" fill="#b9b9c2"/><rect x="600" y="0" width="5" height="720" fill="#fff" opacity=".5"/>
 <rect x="0" y="0" width="1280" height="720" fill="#2a3aa0" opacity=".08"/>
`);

F.patio=()=>S(1280,720,`
 ${R(0,0,1280,720,'url(#pn)')}
 <path d="M0 120 L1280 90 L1280 520 L0 520Z" fill="#7a5a4a"/>
 <path d="M0 120 L1280 90 L1280 130 L0 160Z" fill="#8a6a56"/>
 <rect x="80" y="220" width="190" height="300" fill="#4a3226"/><rect x="96" y="236" width="158" height="284" fill="#2a1c16"/>
 <rect x="960" y="200" width="200" height="160" fill="#233a4a"/><path d="M960 200 h200 v160 h-200Z M1060 200 v160 M960 280 h200" stroke="#3a2a22" stroke-width="10" fill="none"/>
 <rect x="960" y="200" width="200" height="160" fill="#ffd98a" opacity=".25"/>
 ${bombillos(60,18,1280)}
 <path d="M0 520 L1280 520 L1280 720 L0 720Z" fill="#5a4a40"/>
 ${rep(12,i=>`<path d="M${i*120} 520 L${i*120-60} 720" stroke="#4a3c34" stroke-width="3"/>`)}
 <g transform="translate(360 400)"><rect x="0" y="0" width="300" height="16" fill="#e9e2d2"/><rect x="10" y="16" width="10" height="110" fill="#6a5a4a"/><rect x="280" y="16" width="10" height="110" fill="#6a5a4a"/>
 <path d="M20 0 C60 -70 120 -90 160 -40 C200 -80 260 -60 280 0Z" fill="#8a6a42"/>${rep(9,i=>`<ellipse cx="${40+i*28}" cy="${-8-(i%2)*10}" rx="9" ry="6" fill="#f2efe6"/>`)}<rect x="132" y="-34" width="26" height="22" fill="#c08a4a"/></g>
 <g transform="translate(820 420)"><rect width="280" height="14" fill="#f2f2f2" opacity=".9"/><rect x="12" y="14" width="10" height="100" fill="#ddd"/><rect x="258" y="14" width="10" height="100" fill="#ddd"/>
 <rect x="30" y="-26" width="90" height="26" rx="4" fill="#d9b46a"/>${rep(4,i=>`<line x1="${42+i*22}" y1="-26" x2="${42+i*22}" y2="0" stroke="#b08a44" stroke-width="2"/>`)}<ellipse cx="200" cy="-8" rx="50" ry="12" fill="#e7d9b8"/>${rep(5,i=>`<circle cx="${172+i*14}" cy="${-14}" r="7" fill="#c98a3a"/>`)}</g>
 ${rep(4,i=>`<g transform="translate(${140+i*290} 560)"><rect width="90" height="12" rx="4" fill="${['#2a6ad0','#e94c3c','#f2f2f2','#2aa060'][i]}"/><rect x="6" y="12" width="8" height="70" fill="${['#2a6ad0','#e94c3c','#ddd','#2aa060'][i]}"/><rect x="76" y="12" width="8" height="70" fill="${['#2a6ad0','#e94c3c','#ddd','#2aa060'][i]}"/></g>`)}
`,lg('pn','#0e1430','#2a1e3a'));

F.pesebre=(alt)=>S(1280,720,`
 ${R(0,0,1280,720,'#1a1626')}
 ${bombillos(30,14,1280)}
 <path d="M0 470 L1280 470 L1280 720 L0 720Z" fill="#e9e2d2"/>
 <path d="M0 470 L1280 470 L1280 490 L0 490Z" fill="#cfc6b2"/>
 <path d="M60 470 C140 200 300 150 460 300 C560 160 760 140 860 290 C960 180 1140 220 1220 470Z" fill="url(#pp)"/>
 ${rep(30,i=>`<path d="M${80+i*38} ${400+(i%5)*12} l20 -14 l18 12" stroke="#5a3e22" stroke-width="2" fill="none" opacity=".5"/>`)}
 <path d="M520 470 L520 330 L640 260 L760 330 L760 470Z" fill="#6a4426"/><path d="M500 340 L640 250 L780 340" stroke="#4a2c14" stroke-width="16" fill="none"/>
 <rect x="590" y="400" width="100" height="40" rx="6" fill="#d9b46a"/><ellipse cx="640" cy="398" rx="24" ry="14" fill="#f2d2b2"/>
 <g transform="translate(560 470)"><path d="M-20 0 L-12 -70 L12 -70 L20 0Z" fill="#3a5a9a"/><circle cx="0" cy="-82" r="14" fill="#e0b48a"/></g>
 <g transform="translate(720 470)"><path d="M-20 0 L-12 -76 L12 -76 L20 0Z" fill="#8a6a3a"/><circle cx="0" cy="-88" r="14" fill="#d0a47a"/></g>
 ${rep(14,i=>`<g transform="translate(${130+i*72+(i>6?160:0)} ${470-(i%3)*14})"><ellipse cx="0" cy="-12" rx="20" ry="13" fill="#f6f3ea"/><circle cx="16" cy="-18" r="7" fill="#2a2a2a"/></g>`)}
 <g id="reyes" style="transition:transform 2.4s ease-in-out;${alt?'transform:translate(-430px,-40px)':''}">${rep(3,i=>`<g transform="translate(${870+i*70} 470)"><path d="M-22 0 L-14 -86 L14 -86 L22 0Z" fill="${['#9a2a4a','#2a7a5a','#c09a2a'][i]}"/><circle cx="0" cy="-98" r="15" fill="${['#e0b48a','#7a4a2a','#d0a47a'][i]}"/><path d="M-12 -110 l6 -12 l6 8 l6 -8 l6 12Z" fill="#e3c35a"/></g>`)}</g>
 <path d="M300 470 C330 400 400 380 440 470Z" fill="#7a5a32"/>
`,lg('pp','#8a6a42','#5a4226'));

F.casa=(n)=>S(1280,720,`
 ${R(0,0,1280,720,n?'#2a2a3a':'#cdb79a')}
 ${R(0,0,1280,90,n?'#23232f':'#bda688')}
 <rect x="80" y="150" width="300" height="220" fill="${n?'#1a2a44':'#bfe0f2'}"/>
 ${rep(5,i=>`<line x1="${80+i*75}" y1="150" x2="${80+i*75}" y2="370" stroke="#2a2a2a" stroke-width="6"/>`)}${rep(4,i=>`<line x1="80" y1="${150+i*73}" x2="380" y2="${150+i*73}" stroke="#2a2a2a" stroke-width="6"/>`)}
 <rect x="520" y="140" width="120" height="150" fill="#f2ecdc" stroke="#7a5a3a" stroke-width="8"/><circle cx="580" cy="200" r="30" fill="#9a8a7a"/><rect x="550" y="232" width="60" height="44" fill="#4a5a7a"/>
 <rect x="700" y="150" width="140" height="180" fill="#fff" stroke="#c0b090" stroke-width="3"/><rect x="700" y="150" width="140" height="40" fill="#c0303a"/>${rep(20,i=>`<rect x="${712+(i%5)*24}" y="${200+Math.floor(i/5)*30}" width="18" height="22" fill="#eee"/>`)}
 <rect x="920" y="230" width="260" height="170" rx="10" fill="#1a1a1a"/><rect x="932" y="242" width="236" height="134" fill="${n?'#3a5aa0':'#2a2a2a'}" opacity=".85"/><rect x="980" y="400" width="160" height="12" fill="#5a4a3a"/>
 ${R(0,470,1280,250,n?'#3a3040':'#a8865e')}
 <path d="M180 480 L900 480 L960 640 L120 640Z" fill="${n?'#4a3a46':'#e7dfcc'}"/>${rep(10,i=>`<circle cx="${220+i*70}" cy="${540+(i%2)*40}" r="14" fill="#c0504d" opacity=".35"/>`)}
 <rect x="150" y="640" width="16" height="80" fill="#5a3a2a"/><rect x="920" y="640" width="16" height="80" fill="#5a3a2a"/>
`);

F.carro=(noche)=>S(1280,720,`
 ${R(0,0,1280,720,noche?'#0e1430':'#a8c8e0')}
 <path d="M0 360 L1280 330 L1280 470 L0 470Z" fill="${noche?'#1a1a2a':'#8a8a7a'}"/>
 ${rep(6,i=>`<rect x="${100+i*200}" y="${230+(i%2)*30}" width="${120}" height="${130-(i%2)*30}" fill="${noche?'#2a2440':'#d9c9a9'}"/>`)}
 ${noche?rep(6,i=>`<rect x="${130+i*200}" y="${260+(i%2)*30}" width="24" height="20" fill="#ffd98a" opacity=".7"/>`):''}
 <path d="M0 0 L1280 0 L1280 120 C900 150 380 150 0 120Z" fill="#2a2420"/>
 <path d="M0 0 L120 0 L60 720 L0 720Z M1280 0 L1160 0 L1220 720 L1280 720Z" fill="#2a2420"/>
 <path d="M0 470 C300 430 980 430 1280 470 L1280 720 L0 720Z" fill="#3a302a"/>
 <circle cx="420" cy="600" r="170" fill="none" stroke="#1a1614" stroke-width="34"/><rect x="250" y="590" width="340" height="24" fill="#1a1614"/>
 <rect x="800" y="520" width="300" height="90" rx="10" fill="#2a2420"/><rect x="820" y="540" width="120" height="50" rx="6" fill="#1a1614"/>
 <path d="M640 120 L640 210" stroke="#3a2a1a" stroke-width="3"/><g class="sway"><path d="M640 120 L620 230 L660 230Z" fill="none" stroke="#8a2a2a" stroke-width="3"/><circle cx="640" cy="240" r="8" fill="#8a2a2a"/></g>
 <rect x="540" y="96" width="200" height="40" rx="8" fill="#1a1614"/>
`);

F.parroquia=()=>S(1280,720,`
 ${R(0,0,1280,720,'url(#pq)')}
 <path d="M340 720 L340 220 L640 80 L940 220 L940 720Z" fill="#efe6d6"/>
 <path d="M320 230 L640 70 L960 230" stroke="#c9b9a0" stroke-width="20" fill="none"/>
 <circle cx="640" cy="200" r="46" fill="#d8c8a8" stroke="#a8987a" stroke-width="6"/>
 <path d="M540 720 L540 420 C540 340 740 340 740 420 L740 720Z" fill="#6a3e24"/><path d="M640 360 L640 720" stroke="#4a2a14" stroke-width="6"/>
 ${rep(4,i=>`<rect x="${560+(i%2)*90}" y="${440+Math.floor(i/2)*110}" width="70" height="90" fill="#fff" transform="rotate(${(i%3)-1} ${595+(i%2)*90} ${485+Math.floor(i/2)*110})"/>`)}
 ${rep(4,i=>rep(5,j=>`<rect x="${570+(i%2)*90}" y="${456+Math.floor(i/2)*110+j*14}" width="${40+(j%2)*10}" height="4" fill="#555"/>`))}
 <rect x="80" y="560" width="300" height="20" fill="#2a6ad0"/><rect x="96" y="580" width="10" height="140" fill="#2a4a90"/><rect x="354" y="580" width="10" height="140" fill="#2a4a90"/>
 <rect x="110" y="520" width="120" height="40" fill="#f6f1e6"/>${rep(10,i=>`<rect x="${116+i*11}" y="526" width="8" height="28" fill="${i<10?'#c0303a':'#eee'}" opacity=".6"/>`)}
 ${R(0,690,1280,30,'#8a7a6a')}
`,lg('pq','#9ec8e8','#f2d9b8'));

F.feria=()=>S(1280,720,`
 ${R(0,0,1280,720,'url(#fr)')}
 <g transform="translate(1040 260)" opacity=".8"><circle r="170" fill="none" stroke="#5a4a7a" stroke-width="6"/>${rep(12,i=>`<line x1="0" y1="0" x2="${170*Math.cos(i*Math.PI/6)}" y2="${170*Math.sin(i*Math.PI/6)}" stroke="#5a4a7a" stroke-width="3"/><circle cx="${170*Math.cos(i*Math.PI/6)}" cy="${170*Math.sin(i*Math.PI/6)}" r="9" fill="${['#ffd34e','#ff5a6a','#5ad0ff'][i%3]}"/>`)}<path d="M-60 300 L0 0 L60 300" stroke="#5a4a7a" stroke-width="8" fill="none"/></g>
 ${bombillos(110,22,1280)}
 ${rep(3,i=>`<g transform="translate(${60+i*360} 280)"><path d="M0 60 L150 0 L300 60Z" fill="${['#c0303a','#2a7ad0','#e0a020'][i]}"/>${rep(5,j=>`<path d="M${j*60} 60 L${j*60+30} 60 L${j*60+15} 80Z" fill="#fff" opacity=".85"/>`)}<rect x="10" y="60" width="280" height="200" fill="#2a1a1a"/><rect x="10" y="200" width="280" height="60" fill="#6a3a22"/>${rep(6,j=>`<circle cx="${40+j*44}" cy="${110+(j%2)*30}" r="${14}" fill="${['#ff9ac0','#9ad0ff','#ffe08a','#b0ffb0'][j%4]}"/>`)}</g>`)}
 <path d="M0 560 L1280 560 L1280 720 L0 720Z" fill="#2a2430"/>
 ${rep(20,i=>`<circle cx="${(i*97)%1280}" cy="${600+(i*13)%100}" r="3" fill="#ffd34e" opacity=".3"/>`)}
`,lg('fr','#0b0a24','#3a1a3a'));

F.cuarto=()=>S(1280,720,`
 ${R(0,0,1280,720,'#20202e')}
 <rect x="80" y="120" width="260" height="200" fill="#0e1430"/><rect x="80" y="120" width="260" height="200" fill="none" stroke="#3a3a4a" stroke-width="10"/><circle cx="270" cy="170" r="20" fill="#f2f2d2" opacity=".8"/>
 ${R(0,470,1280,250,'#2a2634')}
 <rect x="700" y="360" width="520" height="120" rx="10" fill="#3a2e3a"/><rect x="720" y="330" width="480" height="40" rx="16" fill="#5a4a6a"/><rect x="740" y="300" width="160" height="50" rx="20" fill="#e9e2f2"/>
 <rect x="120" y="420" width="420" height="20" fill="#5a4030"/><rect x="140" y="440" width="14" height="200" fill="#4a3020"/><rect x="506" y="440" width="14" height="200" fill="#4a3020"/>
 <rect x="200" y="300" width="250" height="120" rx="6" fill="#111"/><rect x="210" y="310" width="230" height="100" fill="#1f4a3a" opacity=".9"/>${rep(5,i=>`<rect x="220" y="${320+i*18}" width="${120+(i*37)%90}" height="8" rx="3" fill="#8af0b0" opacity=".6"/>`)}
 <rect x="0" y="0" width="1280" height="720" fill="#3a6aff" opacity=".06"/>
 <ellipse cx="320" cy="380" rx="260" ry="140" fill="#5affb0" opacity=".05"/>
 <rect x="920" y="120" width="180" height="120" fill="#c0303a" opacity=".85"/><text x="1010" y="190" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="34" fill="#fff">ATLÉTICO</text>
`);

F.sala=()=>S(1280,720,`
 ${R(0,0,1280,720,'#140c18')}
 ${R(0,0,1280,90,'#0e0812')}
 ${rep(5,i=>`<ellipse cx="${130+i*260}" cy="70" rx="80" ry="14" fill="#a07aff" opacity=".25"/>`)}
 ${rep(2,r=>rep(8,i=>`<g transform="translate(${40+i*156+(r?78:0)} ${200+r*140}) scale(${r?1:.8})"><rect width="120" height="260" rx="16" fill="#2a1e36"/><rect x="12" y="16" width="96" height="110" rx="8" fill="${['#3a2a8a','#8a2a6a','#1a6a7a','#7a5a1a'][(i+r)%4]}"/>${rep(3,j=>`<circle cx="${30+j*30}" cy="70" r="11" fill="#fff" opacity=".85"/>`)}<rect x="12" y="140" width="96" height="26" rx="6" fill="#111"/><circle cx="60" cy="196" r="13" fill="#ff4a6a"/><rect x="0" y="-14" width="120" height="16" rx="6" fill="${['#ff5a6a','#ffd34e','#5ad0ff','#a07aff'][(i+r)%4]}"/></g>`))}
 <path d="M0 600 L1280 560 L1280 720 L0 720Z" fill="#3a1030"/>
 ${rep(24,i=>`<path d="M${(i*53)%1280} ${620+(i*17)%90} l12 -8 l12 8 l-12 8Z" fill="#e3b04a" opacity=".2"/>`)}
`);

F.cabina=()=>S(1280,720,`
 ${R(0,0,1280,720,'#0c0e12')}
 ${rep(12,i=>{const x=100+(i%4)*270,y=60+Math.floor(i/4)*170;return `<g transform="translate(${x} ${y})"><rect width="250" height="150" rx="6" fill="#1a1e24"/><rect x="8" y="8" width="234" height="134" fill="${i===5?'#2a3a4a':'#1e2a30'}"/>${rep(3,j=>`<rect x="${20+j*72}" y="${70}" width="50" height="60" rx="4" fill="#3a4a52"/>`)}<text x="14" y="30" font-family="ui-monospace,monospace" font-size="16" fill="#7affb0" opacity=".7">CAM ${String(i+1).padStart(2,'0')}</text>${i===5?`<g transform="translate(150 132)"><path d="M-22 0 C-20 -30 -12 -46 0 -48 C12 -46 20 -30 22 0Z" fill="#2f5d9e"/><circle cx="0" cy="-60" r="13" fill="#b0805c"/><rect x="-24" y="-36" width="18" height="12" fill="#d9c08a" transform="rotate(-10)"/></g>`:''}</g>`})}
 <rect x="0" y="560" width="1280" height="160" fill="#1a1c22"/><rect x="0" y="560" width="1280" height="12" fill="#2a2e36"/>
 <rect x="440" y="590" width="400" height="60" rx="8" fill="#0e1014"/>${rep(10,i=>`<rect x="${460+i*38}" y="606" width="26" height="26" rx="4" fill="#2a3038"/>`)}
 <rect x="0" y="0" width="1280" height="720" fill="#2affa0" opacity=".03"/>
`);

F.oficina=()=>S(1280,720,`
 ${R(0,0,1280,720,'#3a2a22')}
 ${R(0,0,1280,80,'#2a1e18')}
 <g transform="translate(640 40)"><circle r="12" fill="#1a1410"/><g class="sway">${rep(4,i=>`<ellipse cx="${Math.cos(i*Math.PI/2)*80}" cy="${Math.sin(i*Math.PI/2)*14}" rx="70" ry="10" fill="#5a4030"/>`)}</g></g>
 ${rep(5,i=>`<g transform="translate(${120+i*220} 150)"><rect width="160" height="110" fill="#e9dcc0" stroke="#7a5a2a" stroke-width="8"/><rect x="16" y="16" width="128" height="40" fill="#c03a3a" opacity=".6"/>${rep(3,j=>`<rect x="16" y="${66+j*12}" width="${100-j*20}" height="6" fill="#5a4a3a"/>`)}</g>`)}
 <rect x="920" y="300" width="200" height="200" fill="#5a5a60"/><rect x="936" y="316" width="168" height="168" fill="#4a4a50"/><circle cx="1020" cy="400" r="34" fill="#2a2a30"/><circle cx="1020" cy="400" r="8" fill="#9a9aa0"/>
 <rect x="200" y="470" width="700" height="40" fill="#5a3820"/><rect x="220" y="510" width="660" height="210" fill="#4a2c18"/>
 <rect x="560" y="440" width="140" height="30" fill="#e9e2d2"/>
`);

F.tavo=(moto)=>S(1280,720,`
 ${R(0,0,1280,720,'url(#tv)')}
 <rect x="0" y="80" width="1280" height="460" fill="#d8b08a"/>
 <rect x="420" y="170" width="320" height="370" fill="#5a3a2a"/><rect x="440" y="190" width="280" height="350" fill="#3a2418"/>
 <rect x="440" y="190" width="280" height="350" fill="none" stroke="#2a2a2a" stroke-width="6"/>${rep(8,i=>`<line x1="${440+i*35}" y1="190" x2="${440+i*35}" y2="540" stroke="#2a2a2a" stroke-width="5"/>`)}
 <g transform="translate(830 300)"><rect x="-6" y="-10" width="12" height="20" fill="#7a7a7a"/><path d="M-50 70 C-54 10 54 10 50 70Z" fill="#e2622b"/><rect x="-50" y="62" width="100" height="14" fill="#2a2a2a"/><rect x="-30" y="34" width="60" height="22" rx="8" fill="#2a2a3a" opacity=".85"/></g>
 <rect x="100" y="200" width="220" height="160" fill="#8ac0e0"/><path d="M100 200 h220 v160 h-220Z M210 200 v160" stroke="#fff" stroke-width="10" fill="none"/>
 ${R(0,540,1280,60,'#a8a29a')}${R(0,600,1280,120,'#4a4a50')}
 ${moto?`<g transform="translate(1040 560)"><circle cx="-70" cy="0" r="40" fill="#1a1a1a"/><circle cx="70" cy="0" r="40" fill="#1a1a1a"/><circle cx="-70" cy="0" r="16" fill="#888"/><circle cx="70" cy="0" r="16" fill="#888"/><path d="M-70 0 L-20 -50 L50 -50 L70 0" stroke="#c0303a" stroke-width="16" fill="none"/><rect x="-30" y="-74" width="70" height="20" rx="8" fill="#1a1a1a"/><path d="M50 -50 L70 -84" stroke="#2a2a2a" stroke-width="8"/></g>`:`<rect x="980" y="570" width="160" height="20" rx="8" fill="#3a3a3a" opacity=".35"/>`}
`,lg('tv','#9ec8e8','#e8d0b0'));

F.calleNoche=(cartel)=>S(1280,720,`
 ${R(0,0,1280,720,'#0e1226')}
 <path d="M0 140 L1280 110 L1280 560 L0 560Z" fill="#6a4a3a"/>
 <rect x="140" y="240" width="200" height="300" fill="#3a2418"/><rect x="460" y="230" width="240" height="160" fill="#ffd98a" opacity=".55"/><path d="M460 230 h240 v160 h-240Z M580 230 v160" stroke="#2a1a14" stroke-width="10" fill="none"/>
 ${bombillos(150,16,1280)}
 <rect x="1050" y="120" width="10" height="440" fill="#3a3a44"/><path d="M1055 130 L960 130" stroke="#3a3a44" stroke-width="8"/><ellipse cx="960" cy="140" rx="30" ry="10" fill="#ffe3a8"/><path d="M930 140 L780 560 L1140 560 L990 140Z" fill="#ffe3a8" opacity=".12"/>
 ${R(0,560,1280,160,'#2a2a34')}
 <g transform="translate(860 610)"><path d="M-260 0 L-250 -70 C-240 -110 -180 -130 -120 -130 L100 -130 C160 -130 200 -100 230 -70 L270 -60 L270 0Z" fill="#7a2a2a"/><path d="M-200 -74 L-150 -122 L80 -122 L120 -74Z" fill="#9ab0c8"/><path d="M-30 -122 L-30 -74" stroke="#7a2a2a" stroke-width="8"/>
 ${cartel?`<g transform="rotate(-4 -100 -100)"><rect x="-140" y="-118" width="100" height="40" fill="#ffe94a"/><text x="-90" y="-91" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="22" fill="#111">SE VENDE</text></g>`:''}
 <circle cx="-170" cy="0" r="38" fill="#1a1a1a"/><circle cx="160" cy="0" r="38" fill="#1a1a1a"/><circle cx="-170" cy="0" r="14" fill="#9a9aa0"/><circle cx="160" cy="0" r="14" fill="#9a9aa0"/></g>
`);

F.titulo=()=>S(1280,720,`
 ${R(0,0,1280,720,'#120a0c')}
 <g transform="translate(900 380)">
  <circle r="330" fill="#3a1a14"/><circle r="300" fill="#5a2a1a"/>
  ${rep(37,i=>{const a=i*2*Math.PI/37,a2=(i+1)*2*Math.PI/37,r1=290,r2=200;const p=(r,t)=>`${(r*Math.cos(t)).toFixed(1)} ${(r*Math.sin(t)).toFixed(1)}`;const c=i===0?'#1f7a4f':i%2?'#b8222c':'#151515';return `<path d="M${p(r1,a)} A${r1} ${r1} 0 0 1 ${p(r1,a2)} L${p(r2,a2)} A${r2} ${r2} 0 0 0 ${p(r2,a)}Z" fill="${c}" stroke="#d9b46a" stroke-width="2"/>`})}
  <circle r="200" fill="#4a2414"/><circle r="120" fill="#6a3a1a"/><circle r="30" fill="#d9b46a"/>
  ${rep(4,i=>`<rect x="-6" y="-170" width="12" height="150" fill="#d9b46a" transform="rotate(${i*90})"/>`)}
  <circle cx="0" cy="-246" r="12" fill="#f8f4ea"/>
 </g>
 <rect x="0" y="0" width="1280" height="720" fill="url(#tg)"/>
`,`<linearGradient id="tg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#120a0c"/><stop offset=".45" stop-color="#120a0c" stop-opacity=".9"/><stop offset="1" stop-color="#120a0c" stop-opacity="0"/></linearGradient>`);

/* ---------- ilustraciones de inserto (760x470) ---------- */
const I={};
/* sobre de manila: papel con fibra, solapas, hilo y arandela, la letra de la mamá y la cuenta de la cadena */
const papelManila=(id)=>`<filter id="${id}f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
 <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c58a"/><stop offset=".55" stop-color="#d6b073"/><stop offset="1" stop-color="#b68d52"/></linearGradient>
 <radialGradient id="${id}l" cx=".2" cy=".15" r=".9"><stop offset="0" stop-color="#ffe9c0" stop-opacity=".35"/><stop offset=".6" stop-color="#ffe9c0" stop-opacity="0"/></radialGradient>
 <filter id="${id}s" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="14"/></filter>`;
const cobija=(w,h)=>`${R(0,0,w,h,'#1c1218')}
 ${rep(9,i=>`<path d="M${-60+i*100} -20 C${-20+i*100} 120 ${-90+i*100} 300 ${-30+i*100} ${h+20}" stroke="#2a1a24" stroke-width="34" fill="none" opacity=".7"/><path d="M${-40+i*100} -20 C${0+i*100} 120 ${-70+i*100} 300 ${-10+i*100} ${h+20}" stroke="#120a10" stroke-width="10" fill="none" opacity=".8"/>`)}
 <rect width="${w}" height="${h}" fill="url(#cbL)"/>`;
const cobijaDefs=`<radialGradient id="cbL" cx=".18" cy=".1" r="1"><stop offset="0" stop-color="#ffb070" stop-opacity=".22"/><stop offset=".5" stop-color="#ff5cb8" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`;
I.sobre=()=>S(760,470,`${cobija(760,470)}
 <g transform="translate(380 236) rotate(-6)">
  <rect x="-226" y="-128" width="460" height="290" rx="10" fill="#000" opacity=".7" filter="url(#mns)"/>
  <rect x="-230" y="-145" width="460" height="290" rx="6" fill="url(#mng)" filter="url(#mnf)"/>
  <path d="M-230 -145 L-6 18 L-230 145Z" fill="#c9a065" opacity=".55"/>
  <path d="M230 -145 L6 18 L230 145Z" fill="#b88f55" opacity=".55"/>
  <path d="M-230 145 L-20 10 Q0 -2 20 10 L230 145Z" fill="#d9b67a" filter="url(#mnf)"/>
  <path d="M-230 145 L-20 10 Q0 -2 20 10 L230 145" fill="none" stroke="#8a6534" stroke-width="1.5" opacity=".5"/>
  <path d="M-230 -145 L0 40 L230 -145Z" fill="#cfa86c" filter="url(#mnf)"/>
  <path d="M-230 -145 L0 40 L230 -145" fill="none" stroke="#7a5528" stroke-width="2" opacity=".45"/>
  <path d="M-226 -141 L0 34 L226 -141" fill="none" stroke="#fff2d0" stroke-width="1.2" opacity=".35"/>
  <path d="M-180 -40 C-60 -20 60 -24 190 -50" stroke="#a37a44" stroke-width="2" fill="none" opacity=".35"/>
  <path d="M-200 60 C-80 52 90 70 200 56" stroke="#fff0cc" stroke-width="1.5" fill="none" opacity=".25"/>
  <circle cx="0" cy="22" r="15" fill="#8a6a3e"/><circle cx="0" cy="22" r="15" fill="none" stroke="#5e4424" stroke-width="2"/><circle cx="0" cy="22" r="4" fill="#3a2a16"/>
  <circle cx="0" cy="98" r="13" fill="#8a6a3e"/><circle cx="0" cy="98" r="13" fill="none" stroke="#5e4424" stroke-width="2"/><circle cx="0" cy="98" r="3.5" fill="#3a2a16"/>
  <path d="M0 22 C26 40 -24 64 6 80 C30 92 -16 96 0 98" stroke="#efe6d2" stroke-width="2.6" fill="none"/>
  <path d="M0 22 C40 24 70 44 64 70 C60 92 90 108 120 104" stroke="#efe6d2" stroke-width="2.6" fill="none"/>
  <circle cx="140" cy="-70" r="46" fill="none" stroke="#7a4a1e" stroke-width="6" opacity=".16"/><circle cx="140" cy="-70" r="43" fill="none" stroke="#7a4a1e" stroke-width="2" opacity=".18"/>
  <g transform="rotate(-3)" fill="#1d2a6a" font-family="Caveat,cursive">
   <text x="-196" y="-94" font-size="50" font-weight="700">Cadena. Diciembre.</text>
   <path d="M-192 -78 C-100 -86 40 -84 160 -94" stroke="#1d2a6a" stroke-width="3" fill="none" stroke-linecap="round"/>
   <text x="-196" y="122" font-size="24" opacity=".85">puestos</text>
   ${rep(3,g=>`<g transform="translate(${-120+g*52} 106)">${rep(4,k=>`<path d="M${k*8} 0 L${k*8+1} 22" stroke="#1d2a6a" stroke-width="2.4" stroke-linecap="round"/>`)}<path d="M-4 18 L32 2" stroke="#1d2a6a" stroke-width="2.4" stroke-linecap="round"/></g>`)}
   <g transform="translate(36 106)">${rep(2,k=>`<path d="M${k*8} 0 L${k*8+1} 22" stroke="#1d2a6a" stroke-width="2.4" stroke-linecap="round"/>`)}</g>
  </g>
  <rect x="-230" y="-145" width="460" height="290" rx="6" fill="url(#mnl)"/>
  <rect x="-230" y="-145" width="460" height="290" rx="6" fill="none" stroke="#ff5cb8" stroke-width="2" opacity=".45" style="filter:drop-shadow(0 0 6px #ff5cb8)"/>
 </g>`,cobijaDefs+papelManila('mn'));
I.sobreVacio=()=>S(760,470,`${cobija(760,470)}
 <g transform="translate(380 250) rotate(4)">
  <rect x="-196" y="-46" width="400" height="130" rx="8" fill="#000" opacity=".7" filter="url(#mvs)"/>
  <rect x="-200" y="-62" width="400" height="124" rx="5" fill="url(#mvg)" filter="url(#mvf)"/>
  ${rep(3,k=>`<path d="M${-100+k*100} -62 L${-100+k*100} 62" stroke="#8a6534" stroke-width="2.5" opacity=".5"/><path d="M${-97+k*100} -62 L${-97+k*100} 62" stroke="#fff0cc" stroke-width="1.2" opacity=".35"/>`)}
  <path d="M-200 -30 L200 -30" stroke="#8a6534" stroke-width="2" opacity=".35"/>
  <text x="-176" y="30" font-family="Caveat,cursive" font-size="34" fill="#1d2a6a" opacity=".55" transform="rotate(-2)">Cadena. Dic</text>
  <rect x="-200" y="-62" width="400" height="124" rx="5" fill="url(#mvl)"/>
  <rect x="-200" y="-62" width="400" height="124" rx="5" fill="none" stroke="#ff5cb8" stroke-width="2" opacity=".4" style="filter:drop-shadow(0 0 6px #ff5cb8)"/>
 </g>`,cobijaDefs+papelManila('mv'));
I.manos=()=>S(760,470,`${R(0,0,760,470,'#1e1626')}
 <g transform="translate(250 270)"><path d="M-110 60 C-120 0 -80 -60 -20 -70 C20 -72 50 -50 60 -20 C64 10 40 40 0 60Z" fill="#c99a72"/>${rep(4,i=>`<path d="M${-60+i*30} -62 C${-62+i*30} -100 ${-40+i*30} -104 ${-36+i*30} -66" fill="#c99a72" stroke="#a87a52" stroke-width="2"/>`)}<path d="M-110 60 L-150 200 L-30 200 L0 60Z" fill="#d8c6a1"/></g>
 <g transform="translate(520 280)"><path d="M110 60 C120 0 80 -60 20 -70 C-20 -72 -50 -50 -60 -20 C-64 10 -40 40 0 60Z" fill="#c99a72"/><path d="M-40 -10 C-20 10 20 10 40 -10" stroke="#a87a52" stroke-width="3" fill="none"/><path d="M110 60 L150 200 L30 200 L0 60Z" fill="#d8c6a1"/>
 <g transform="translate(10 -2)"><ellipse cx="0" cy="0" rx="20" ry="7" fill="#e3c35a" stroke="#a88a2a" stroke-width="2"/></g></g>`);
I.contacto=()=>S(760,470,`${R(0,0,760,470,'#1a1414')}<g transform="translate(380 235)"><rect x="-130" y="-220" width="260" height="440" rx="30" fill="#222"/><rect x="-118" y="-200" width="236" height="400" rx="8" fill="#f4f4f6"/><circle cx="0" cy="-120" r="44" fill="#9aa0aa"/><text x="0" y="-40" text-anchor="middle" font-family="system-ui" font-size="22" fill="#888">Nombre</text><text x="0" y="0" text-anchor="middle" font-family="system-ui" font-weight="600" font-size="40" fill="#111">Socio</text><line x1="-90" y1="20" x2="90" y2="20" stroke="#ccc" stroke-width="2"/><text x="0" y="70" text-anchor="middle" font-family="system-ui" font-size="22" fill="#888">Celular</text><rect x="-90" y="86" width="180" height="40" rx="6" fill="#e9e9ee"/><rect x="-80" y="98" width="4" height="18" fill="#2a6ad0"/></g>`);
I.billetes=()=>S(760,470,`${R(0,0,760,470,'#2a1e18')}${rep(7,i=>`<g transform="translate(${260+i*30} ${170+i*16}) rotate(${-8+i*3})"><rect width="300" height="140" rx="6" fill="${i%2?'#c9876a':'#d79a7a'}" stroke="#9a5a3a" stroke-width="3"/><circle cx="80" cy="70" r="40" fill="#f2d8c8"/><text x="220" y="84" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="44" fill="#6a2a1a">50.000</text></g>`)}`);
I.cartel=()=>F.calleNoche(1).replace('viewBox="0 0 1280 720"','viewBox="600 360 520 320"');
I.casco=()=>S(760,470,`${R(0,0,760,470,'#d8b08a')}<rect x="370" y="60" width="20" height="40" fill="#7a7a7a"/><g transform="translate(380 260)"><path d="M-120 120 C-130 -50 130 -50 120 120Z" fill="#e2622b"/><rect x="-120" y="104" width="240" height="30" fill="#2a2a2a"/><rect x="-70" y="40" width="140" height="56" rx="18" fill="#2a2a3a" opacity=".85"/></g>`);
I.monedaNatilla=()=>S(760,470,`${R(0,0,760,470,'#e9e2d2')}<ellipse cx="360" cy="260" rx="200" ry="70" fill="#fff" stroke="#ddd" stroke-width="4"/>${rep(3,i=>`<rect x="${260+i*70}" y="${220}" width="56" height="44" rx="6" fill="#d9b46a"/>`)}<ellipse cx="610" cy="320" rx="30" ry="12" fill="#e3c35a" stroke="#a88a2a" stroke-width="3"/>`);

window.ARTE={persona,F,I,PJ};
})();
