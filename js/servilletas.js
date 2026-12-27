/* El margen — las servilletas de Ramiro: la matemática que viene al rescate, siempre opcional. */
(function(){
const {NAPS,fmt}=EM;
const pct=(x,d=1)=>(x*100).toFixed(d).replace('.',',')+' %';
const num=(x,d=0)=>x.toLocaleString('es-CO',{maximumFractionDigits:d,minimumFractionDigits:d});
const btn=(id,t)=>`<button type="button" id="${id}" style="margin-top:6px">${t}</button>`;

/* barras pequeñas: lista de [etiqueta, valor, color] */
function barras(rows,max,w=520){max=max||Math.max(...rows.map(r=>r[1]),1);return `<svg viewBox="0 0 ${w} ${rows.length*30+6}" style="width:100%;max-width:${w}px">${rows.map((r,i)=>`<text x="0" y="${i*30+21}" font-family="Caveat" font-size="22" fill="#1d2a4a">${r[0]}</text><rect x="150" y="${i*30+6}" width="${Math.max(2,(w-240)*r[1]/max)}" height="20" rx="3" fill="${r[2]||'#1d2a4a'}"/><text x="${156+(w-240)*r[1]/max}" y="${i*30+22}" font-family="Barlow Condensed" font-size="18" fill="#1d2a4a">${r[3]??r[1]}</text>`).join('')}</svg>`}
/* línea de una plata a lo largo del tiempo */
function linea(arr,w=520,h=170,ref){
  if(!arr||arr.length<2)return '';
  const mx=Math.max(...arr,ref||0),mn=Math.min(0,...arr);const X=i=>10+i*(w-20)/(arr.length-1),Y=v=>h-14-(v-mn)/(mx-mn||1)*(h-28);
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px;background:#fffdf6;border:1px solid #cdbfa0">${ref?`<line x1="0" x2="${w}" y1="${Y(ref)}" y2="${Y(ref)}" stroke="#b8222c" stroke-dasharray="5 5"/><text x="6" y="${Y(ref)-5}" font-family="Caveat" font-size="18" fill="#b8222c">lo que traía</text>`:''}<polyline fill="none" stroke="#1d2a4a" stroke-width="2.5" points="${arr.map((v,i)=>X(i)+','+Y(v)).join(' ')}"/></svg>`;
}

/* ---------- 1. La ruleta ---------- */
NAPS.ruleta={t:'La ruleta',fr:'Dieciocho rojas, dieciocho negras y una de la casa. Con esa le basta.',
 dib:()=>{let o='';for(let i=0;i<37;i++){const a=i/37*2*Math.PI;o+=`<line x1="${100+70*Math.sin(a)}" y1="${100-70*Math.cos(a)}" x2="${100+90*Math.sin(a)}" y2="${100-90*Math.cos(a)}" stroke="${i===0?'#1f7a4f':'#1d2a4a'}" stroke-width="${i===0?7:2}"/>`}return `<svg viewBox="0 0 200 200" width="190">${`<circle cx="100" cy="100" r="90" fill="none" stroke="#1d2a4a" stroke-width="2"/>`+o}</svg>`},
 why:G=>{const n=G.data.noche;return `<p>Apostarle al rojo parece una moneda al aire. No lo es: de las 37 casillas, 18 son rojas. Ganas 18 de cada 37 veces, un poquito menos de la mitad.</p>
 <p>Ese poquito es la casa. De cada $100.000 que pasan por la mesa, a la larga se quedan unos <b>$2.700</b> (1 de cada 37). No hace falta hacer trampa.</p>
 <p>El sistema de doblar casi siempre gana $20.000. Pero si salen seis no-rojas seguidas, ya perdiste ${fmt(20000+40000+80000+160000+320000+640000)} y la siguiente apuesta sería de ${fmt(1280000)}, por encima del máximo de la mesa. Seis seguidas pasan menos de 2 veces de cada 100. Para ganar en una noche lo que ganaría un sueldo tendrías que completar el sistema unas 60 veces, y con 60 vueltas del sistema la racha mala llega en casi dos de cada tres noches.</p>
 ${n&&n.length>2?`<p>Así se movió el sobre esa noche, vuelta por vuelta:</p>${linea(n,520,170,1800000)}`:''}
 <p>¿Una sola noche no dice nada? Juega cien noches con el mismo sistema, cada una de 60 vueltas del sistema:</p>${btn('sim100','Simular 100 noches')}<div id="simR"></div>`},
 init:el=>{const b=el.querySelector('#sim100');if(!b)return;b.onclick=()=>{let quiebra=0,gan=0;const res=[];for(let k=0;k<100;k++){let plata=1800000,ok=0,bet=20000;while(ok<60&&plata>=bet){if(bet>1000000)break;const r=Math.random()<18/37;if(r){plata+=bet;ok++;bet=20000}else{plata-=bet;bet*=2}}if(ok<60){quiebra++}else gan++;res.push(plata)}
  el.querySelector('#simR').innerHTML=`<p>De 100 noches: <b>${gan}</b> terminaron con ${fmt(1200000)} de ganancia. <b>${quiebra}</b> terminaron en la racha mala, casi siempre con el sobre a la mitad o vacío.</p>${barras([['Ganó la noche',gan,'#1f7a4f'],['Racha mala',quiebra,'#b8222c']],100)}<p>Suma de las 100 noches: <b>${fmt(res.reduce((a,b)=>a+b,0)-180000000)}</b>. Vuelve a apretar: el número cambia, el signo casi nunca.</p>`}}};

/* ---------- 2. La rifa ---------- */
NAPS.rifa={t:'La rifa',fr:'Lo que no se vende también juega. Juega para usted.',
 dib:()=>`<svg viewBox="0 0 200 140" width="200">${Array.from({length:40},(_,i)=>`<rect x="${10+(i%10)*18}" y="${10+Math.floor(i/10)*30}" width="14" height="22" fill="${i%3?'#1d2a4a':'none'}" stroke="#1d2a4a"/>`).join('')}</svg>`,
 why:G=>{const r=G.data.rifa;const v=r?r.vendidos:70,p=r?r.precio:30000,pv=r?r.pv:900000;return `<p>En una rifa de 100 números alguien con número vendido gana solo si la lotería cae en un número vendido. Si vendes ${v}, la probabilidad de que el premio salga de la casa es ${pct(v/100,0)}. El resto de las veces el premio se queda contigo.</p>
 <p>Tus cuentas: recoges ${fmt(v*p)} pase lo que pase. El premio cuesta ${fmt(pv)}, pero en promedio solo lo entregas ${v} de cada 100 sábados, o sea unos ${fmt(pv*v/100)}.</p>
 <p>Cada comprador pone ${fmt(p)} para una oportunidad de 1 en 100 de ganar algo que vale ${fmt(pv)}. Su número vale, en promedio, ${fmt(pv/100)}. La diferencia es lo que la rifa le cobra por la ilusión.</p>
 <p>Una rifa honrada vende los cien números, o devuelve la plata de los que no vendió, y dice en voz alta cuánto recogió.</p>`}};

/* ---------- 3. Los dados ---------- */
const PREMIOV=[0,8000,35000,120000],PREMION=['nada','peluche','botella','parlante'];
NAPS.dados={t:'Los dos dados',fr:'El siete sale seis veces. El doce, una. La gente cuenta sumas, no maneras.',
 dib:()=>{let o='';for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const s=a+b;o+=`<text x="${a*28}" y="${b*22}" font-family="Caveat" font-size="18" fill="${s===7?'#b8222c':'#1d2a4a'}" text-anchor="middle">${s}</text>`}return `<svg viewBox="0 0 196 140" width="200">${o}</svg>`},
 why:G=>{const f=G.data.feria;const asig=f&&f.asig;let ev='';if(asig){let e=0;const rows=[];for(let s=2;s<=12;s++){const c=6-Math.abs(7-s);e+=c/36*PREMIOV[asig[s]];rows.push([`suma ${s}`,c,asig[s]?['#fff','#d96aa0','#5a8a3a','#2a6ad0'][asig[s]]:'#cdbfa0',`${c} de 36 · ${PREMION[asig[s]]}`])}
   ev=`<p>Tu tablero, con las maneras que tiene cada suma de salir:</p>${barras(rows,6)}<p>Cada tiro de ${fmt(f.precio||5000)} devuelve en premios, en promedio, ${fmt(e)}. La casa se queda con ${pct(1-e/(f.precio||5000),0)} de cada tiro.</p>`}
  return `<p>Dos dados tienen 36 caras juntas posibles. Al siete se llega de 6 maneras (1+6, 2+5, 3+4 y al revés). Al dos y al doce, de una sola.</p>
  <p>Por eso un tablero con premios en el 2, el 3, el 11 y el 12 se ve generoso: cuatro sumas de once tienen premio. Pero esas cuatro salen solo 6 de cada 36 tiros.</p>${ev}
  ${btn('sim1k','Tirar mil veces')}<div id="dR"></div>`},
 init:el=>{const b=el.querySelector('#sim1k');if(!b)return;b.onclick=()=>{const h={};for(let s=2;s<=12;s++)h[s]=0;for(let i=0;i<1000;i++)h[2+Math.floor(Math.random()*6)+Math.floor(Math.random()*6)]++;el.querySelector('#dR').innerHTML=barras(Object.entries(h).map(([s,v])=>[`suma ${s}`,v,s==7?'#b8222c':'#1d2a4a']))}}};

/* ---------- 4. Las cuotas ---------- */
NAPS.cuotas={t:'Las cuotas',fr:'La casa no adivina quién gana. Le cobra un poquito a cada resultado.',
 dib:()=>`<svg viewBox="0 0 200 120" width="200"><text x="10" y="40" font-family="Caveat" font-size="26" fill="#1d2a4a">2,10</text><text x="78" y="40" font-family="Caveat" font-size="26" fill="#1d2a4a">3,40</text><text x="146" y="40" font-family="Caveat" font-size="26" fill="#1d2a4a">3,45</text><path d="M20 60 Q100 110 180 60" fill="none" stroke="#b8222c" stroke-width="3"/><text x="82" y="108" font-family="Caveat" font-size="24" fill="#b8222c">1,06</text></svg>`,
 why:G=>`<p>Si un resultado tiene 45 % de probabilidad, la cuota justa es 1 ÷ 0,45 = 2,22: con eso, a la larga, ni el apostador ni la casa ganan. La casa paga 2,10.</p>
 <p>Haz lo mismo con los tres resultados (local, empate, visitante) y suma los inversos de las cuotas. Si fueran justas, la suma daría 1. Da 1,06. Ese 6 % es el margen, y la casa lo cobra gane quien gane, siempre que la gente apueste a los dos lados.</p>
 <p>Mueve la cuota del local y mira cuánto se queda la casa (con empate 3,40 y visitante 3,45):</p>
 <div class="slider">Cuota del local <input id="cq" type="range" min="190" max="240" value="210"> <b id="cqv"></b></div><div id="cqr"></div>
 <p>El bono: «te regalamos $10.000 si depositas $50.000», con la condición de apostar $250.000 antes de retirar. Con un margen de 6 %, la casa espera quedarse con unos $15.000 de esos $250.000. Más que los $10.000 que regaló.</p>`,
 init:el=>{const r=el.querySelector('#cq');const f=()=>{const q=r.value/100;el.querySelector('#cqv').textContent=q.toFixed(2).replace('.',',');const s=1/q+1/3.4+1/3.45;el.querySelector('#cqr').innerHTML=`<p>Suma de inversos: <b>${s.toFixed(3).replace('.',',')}</b>. ${s>1?`La casa se queda con cerca de ${((1-1/s)*100).toFixed(1).replace('.',',')} % de lo que entra.`:'Con esta cuota la casa pierde dinero a la larga. Ninguna casa la ofrece mucho tiempo.'}</p>`};r.oninput=f;f()}};

/* ---------- 5. La máquina ---------- */
NAPS.maquina={t:'La máquina',fr:'La máquina no se acuerda. El que juega, sí.',
 dib:()=>`<svg viewBox="0 0 200 120" width="200"><rect x="20" y="20" width="160" height="70" rx="8" fill="none" stroke="#1d2a4a" stroke-width="3"/><text x="40" y="70" font-family="Caveat" font-size="38" fill="#1d2a4a">7 7</text><text x="120" y="70" font-family="Caveat" font-size="38" fill="#b8222c">6</text></svg>`,
 why:G=>{const m=G.data.maquina;return `<p>El porcentaje de retorno (RTP) dice cuánto devuelve la máquina, a la larga, de cada peso que recibe. Una máquina al ${m?m.rtp:92} % se queda con ${m?100-m.rtp:8} pesos de cada 100. Cada giro, sin falta.</p>
 <p>Los casi-premios (7, 7 y el tercero un poquito corrido) no están más cerca de nada. Cada giro es nuevo. Pero el cuerpo los siente como «ya casi», y sigue.</p>
 <p>Cuando la máquina celebra con luces un premio de $300 en una jugada de $1.000, el que juega perdió $700. Se llama pérdida disfrazada de premio.</p>
 ${m&&m.saldo?`<p>El jugador de prueba empezó con $50.000 y jugó 500 giros. Así le fue:</p>${linea(m.saldo,520,160,50000)}`:''}`}};

/* ---------- 6. El gacha ---------- */
NAPS.gacha={t:'Estrellas de Ámbar',fr:'Cero coma seis por ciento. Escrito chiquito, en una pantalla que nadie abre.',
 dib:()=>`<svg viewBox="0 0 200 120" width="200">${Array.from({length:10},(_,i)=>`<polygon points="${20+i*17},40 ${25+i*17},55 ${15+i*17},55" fill="${i===9?'#e8b04a':'none'}" stroke="#1d2a4a"/>`).join('')}<text x="20" y="95" font-family="Caveat" font-size="26" fill="#1d2a4a">0,6 % · 90</text></svg>`,
 why:G=>{const g=G.data.gacha||{};const p=(g.tasa||0.6)/100,pity=g.pity||90;let e=0,s=1;for(let k=1;k<=pity;k++){const q=k===pity?1:p;e+=k*s*q;s*=1-q}
 return `<p>Con ${pct(p,1)} por tiro, sacar el personaje de cinco estrellas antes del tiro ${pity} es difícil. Por eso existe la «misericordia»: el tiro ${pity} lo da seguro.</p>
 <p>En promedio se necesitan unos <b>${num(e)}</b> tiros. Cada tiro cuesta 160 gemas; el paquete de 6.480 gemas vale ${fmt(g.paquete||400000)}. Un personaje sale, en promedio, en ${fmt(e*160/6480*(g.paquete||400000))}.</p>
 <p>Nadie lo ve así, porque las gemas no parecen plata y el precio está repartido en diez «tiros gratis», bonos diarios y ofertas que vencen esta noche.</p>${btn('tir','Tirar hasta que salga')}<div id="gR"></div>`},
 init:el=>{const b=el.querySelector('#tir');if(!b)return;const g=G=>EM.G.data.gacha||{};b.onclick=()=>{const p=(g().tasa||.6)/100,pity=g().pity||90;let k=0;for(;k<pity;){k++;if(k===pity||Math.random()<p)break}el.querySelector('#gR').innerHTML=`<p>Salió en el tiro <b>${k}</b>: ${num(k*160)} gemas, unos ${fmt(k*160/6480*(g().paquete||400000))}.</p>`}}};

/* ---------- 7. El juego justo ---------- */
NAPS.justo={t:'El juego justo',fr:'Un juego justo es aburrido. Nadie se hace rico. Por eso existen los otros.',
 dib:()=>`<svg viewBox="0 0 200 120" width="200"><path d="M30 80 L100 30 L170 80" fill="none" stroke="#1d2a4a" stroke-width="3"/><line x1="100" y1="30" x2="100" y2="100" stroke="#1d2a4a" stroke-width="3"/><circle cx="30" cy="80" r="14" fill="none" stroke="#1d2a4a" stroke-width="3"/><circle cx="170" cy="80" r="14" fill="none" stroke="#1d2a4a" stroke-width="3"/></svg>`,
 why:G=>`<p>Un juego es justo cuando lo que se espera ganar es igual a lo que se pone. Una rifa de cien números a $10.000 con un premio de $1.000.000 es justa si se venden los cien: entra un millón y sale un millón.</p>
 <p>Que sea justo no quiere decir que no se pierda. Noventa y nueve personas pierden $10.000. Lo que cambia es que nadie se queda con la diferencia, y todos saben las cuentas.</p>
 <p>En todos los juegos de este diciembre había una casilla de más, una suma escondida, una cuota corrida o un porcentaje en letra chiquita. Ese pedazo tiene nombre: el margen.</p>`};
})();
