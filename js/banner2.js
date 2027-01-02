/* El margen — «Estrellas de Ámbar»: el banner de diciembre.
   1) Probarlo: con gemas de prueba tiras tú, de a uno o de a diez, y ves cuánto cuesta un dorado.
      Tirar mil de una solo se abre después de gastar las gemas de prueba.
   2) Diseñarlo: probabilidad, lástima, paquetes y cuenta regresiva.
   3) Lanzarlo: las compras de la primera hora, en vivo. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const VIEJO=GAMES.banner;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const PAQ_NO=[[60,4000],[300,20000],[980,60000],[1980,120000],[3280,200000],[6480,400000]];
const PAQ_SI=[[160,10000],[480,30000],[960,60000],[1920,120000],[3200,200000],[6400,400000]];
const NOMBRES3=['Farol','Brújula','Gato de techo','Linterna','Paraguas rojo','Bus 14'];
const NOMBRES4=['Vigía menor','Cartógrafa','El del puente'];
const ESTRELLA='<svg viewBox="0 0 100 100"><polygon points="50,6 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38"/></svg>';
GAMES.banner=function(el,args){return new Promise(fin=>{
  let tasa=.6,pity=90,cuadra=false,cuenta=true;
  let gemas=3200,desde=0,tiros=0,dorados=0,gastoPrueba=0;const hastaDorado=[];
  el.innerHTML=`<div class="gwrap gb">
   <div class="ghead"><span class="gbTit">Estrellas de Ámbar</span><span id="gFase" class="rfDia"></span><span class="sp"></span>
     <span class="rfDato"><small>Gemas</small><b id="gGem"></b></span><span class="rfDato"><small>Tiros sin dorado</small><b id="gDes"></b></span></div>
   <div class="gbCuerpo"><div class="gbIzq" id="gIzq"></div><div class="gbDer" id="gDer"></div></div>
   <div class="gfoot" id="gPie"></div></div>`;
  const $=s=>el.querySelector(s);
  const cifras=()=>{$('#gGem').textContent=gemas.toLocaleString('es-CO');$('#gDes').textContent=desde};
  const bannerHTML=(mini)=>`<div class="gbBanner${mini?' mini':''}"><div class="gbHeroe">${ESTRELLA}</div><div><div class="gbNom">Ámbar, la última vigía</div><div class="gbPro">Probabilidad ${String(tasa).replace('.',',')} % · garantizada en el tiro ${pity}</div></div>${cuenta?'<div class="gbCd">Termina en <b id="gCd">05:59:12</b></div>':''}</div>`;
  function un(){const r=Math.random()*100;desde++;tiros++;
    if(desde>=pity||r<tasa){hastaDorado.push(desde);desde=0;dorados++;return 5}
    if(r<tasa+5.1)return 4;return 3}

  /* ===== 1. probarlo ===== */
  function probar(){
    $('#gFase').textContent='Probarlo';
    $('#gIzq').innerHTML=`${bannerHTML()}<div class="gbCartas" id="gCar"></div>`;
    pintaDer();pie();cifras();
  }
  function pintaDer(){
    $('#gDer').innerHTML=`<div class="ddPanel"><h3>Gemas de prueba</h3><p class="hint">El estudio te presta 3.200 gemas para que lo pruebes. Un tiro cuesta 160; diez cuestan 1.600.</p>
      <div class="ddCaja"><div><small>Tiros</small><b>${tiros}</b></div><div><small>Dorados</small><b>${dorados}</b></div><div><small>En plata</small><b>${fmt(Math.round(tiros*160/6480*400000))}</b></div></div>
      ${hastaDorado.length>3?hist():''}<p class="mqNota" id="gNota">${tiros>=20&&!dorados?'Veinte tiros y ningún dorado. Valeria va a sentir lo mismo, pero con plata de verdad.':tiros>=20?`Te salió un dorado en el tiro ${hastaDorado[0]}.`:''}</p></div>`;
  }
  function hist(){const B=10,mx=Math.max(pity,100);const h=Array(Math.ceil(mx/B)).fill(0);hastaDorado.forEach(x=>h[Math.min(h.length-1,Math.floor((x-1)/B))]++);const m=Math.max(...h);
    return `<div class="lbl" style="margin-top:10px">Cuántos tiros costó cada dorado (${hastaDorado.length} dorados)</div><div class="ddHist">${h.map((v,i)=>`<div><i style="height:${(v/m*100)|0}%;background:${(i+1)*B>=pity?'#ffc478':'#9a7cff'}"></i><small>${i*B+1}</small></div>`).join('')}</div>`}
  function pie(){
    const gasto=gemas<160;
    $('#gPie').innerHTML=`<span class="hint">${gasto?'Se acabaron las gemas de prueba.':'Tira y mira el contador de lástima arriba.'}</span><span class="sp"></span>
      ${gasto?`<button type="button" id="gMil" ${G.data.gbMil?'disabled':''}>Tirar mil de una</button><button type="button" class="pri" id="gDis">Diseñar el banner</button>`:`<button type="button" id="g1">Un tiro · 160</button><button type="button" class="pri" id="g10" ${gemas<1600?'disabled':''}>Diez tiros · 1.600</button>`}`;
    if(gasto){$('#gMil').onclick=()=>{G.data.gbMil=1;for(let i=0;i<1000;i++)un();pintaDer();pie();$('#gNota').textContent=`En mil tiros salieron ${dorados} dorados. La mayoría llegó cerca del tiro ${pity}: la lástima no es un regalo, es la cuenta.`};$('#gDis').onclick=disenar}
    else{$('#g1').onclick=()=>tirar(1);$('#g10').onclick=()=>tirar(10)}
  }
  let ocupado=false;
  async function tirar(n){
    if(ocupado||gemas<160*n)return;ocupado=true;gemas-=160*n;gastoPrueba+=160*n;cifras();
    const res=Array.from({length:n},un);
    const car=$('#gCar');car.className='gbCartas n'+n;
    car.innerHTML=res.map((r,i)=>`<div class="gbCarta r${r}" style="--d:${i*.12}s"><div class="gbDorso"${ARTE.hay('gacha-dorso')?` style="background:center/cover url(${ARTE.l2('gacha-dorso')})"`:''}>${ESTRELLA}</div><div class="gbFrente"${(()=>{const f=r>=5?'gacha-legendaria':r===4?(i%2?'gacha-epica':'gacha-rara'):'gacha-comun';return ARTE.hay(f)?` style="background:linear-gradient(transparent 45%,rgba(6,4,12,.88)),center/cover url(${ARTE.l2(f)})" data-foto="1"`:''})()}>${ESTRELLA}<b>${r===5?'Ámbar':r===4?pick(NOMBRES4):pick(NOMBRES3)}</b><small>${'★'.repeat(r)}</small></div></div>`).join('');
    EM.sfx('papel');
    await wait(80);car.querySelectorAll('.gbCarta').forEach(c=>c.classList.add('vuelta'));
    await wait(n*120+700);
    if(res.includes(5)){EM.sfx('luces');car.classList.add('dorado');EM.toast('¡Ámbar!')}else EM.sfx('tic');
    cifras();pintaDer();pie();ocupado=false;
  }

  /* ===== 2. diseñarlo ===== */
  function disenar(){
    $('#gFase').textContent='Diseñarlo';
    const pinta=()=>{
      const paqs=cuadra?PAQ_SI:PAQ_NO;
      $('#gIzq').innerHTML=`${bannerHTML()}<div class="gbPaqs">${paqs.map(([g,p])=>`<div class="gbPaq"><b>${g.toLocaleString('es-CO')}</b><small>gemas</small><span>${fmt(p)}</span>${g%160?`<em>sobran ${g%160}</em>`:''}</div>`).join('')}</div>`;
      $('#gDer').innerHTML=`<div class="ddPanel"><h3>El panel del estudio</h3>
        <div class="slider">Probabilidad del dorado <input id="bT" type="range" min="3" max="20" value="${Math.round(tasa*10)}"> <b>${String(tasa).replace('.',',')} %</b></div>
        <div class="slider">Lástima: llega seguro en el tiro <input id="bP" type="range" min="50" max="150" step="10" value="${pity}"> <b>${pity}</b></div>
        <div class="gbCosto">Un dorado seguro cuesta hasta <b>${(pity*160).toLocaleString('es-CO')}</b> gemas: unos <b>${fmt(Math.round(pity*160/6480*400000))}</b></div>
        <label class="slider"><input type="checkbox" id="bQ" ${cuadra?'checked':''} style="width:30px;height:30px"> Paquetes que cuadran exacto con los tiros</label>
        <label class="slider"><input type="checkbox" id="bC" ${cuenta?'checked':''} style="width:30px;height:30px"> Cuenta regresiva en el banner</label></div>`;
      $('#bT').oninput=e=>{tasa=e.target.value/10;pinta()};$('#bP').oninput=e=>{pity=+e.target.value;pinta()};$('#bQ').onchange=e=>{cuadra=e.target.checked;pinta()};$('#bC').onchange=e=>{cuenta=e.target.checked;pinta()};
    };
    pinta();
    $('#gPie').innerHTML=`<span class="hint">Lo que dejes aquí es lo que ve Valeria el viernes.</span><span class="sp"></span><button type="button" class="pri" id="bGo">Lanzar el banner</button>`;
    $('#bGo').onclick=lanzar;
  }

  /* ===== 3. lanzarlo ===== */
  async function lanzar(){
    $('#gFase').textContent='La primera hora';
    G.data.gacha={tasa,pity,paquete:400000,gemas:cuadra?6400:6480,cuadra,cuenta,prueba:{tiros,dorados}};
    const paqs=cuadra?PAQ_SI:PAQ_NO;
    $('#gIzq').innerHTML=`${bannerHTML(true)}<svg id="bMap" viewBox="0 0 640 330" class="gbMapa"><path d="M120 40 Q220 10 330 50 T520 70 Q600 140 560 230 T420 300 Q300 320 220 280 T90 200 Q60 120 120 40Z" fill="#1b1530" stroke="#3a2d5c" stroke-width="2"/></svg>`;
    $('#gDer').innerHTML=`<div class="ddPanel"><h3>Compras en vivo</h3><div class="ddLog" id="gLog"></div><p class="mqNota" id="gVal"></p><div class="ddCaja"><div><small>Compras</small><b id="gN">0</b></div><div><small>Plata</small><b id="gPl">$0</b></div><div><small>Paquete más vendido</small><b id="gTop">—</b></div></div></div>`;
    $('#gPie').innerHTML=`<span class="hint" id="bH"></span><span class="sp"></span><button type="button" class="pri" id="bFin" disabled>Cerrar el panel</button>`;
    const svg=$('#bMap');let plata=0,comp=0;const cnt={};
    const atr=(cuenta?1.3:1)*(cuadra?.9:1.1)*(tasa<1?1:.85);const N=Math.round(220*atr);
    let seg=21552;
    for(let i=0;i<N;i++){
      const x=110+Math.random()*440,y=50+Math.random()*240;const p=pick(paqs);plata+=p[1];comp++;cnt[p[0]]=(cnt[p[0]]||0)+1;
      const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',3+p[1]/80000);c.setAttribute('class','gbPunto');svg.appendChild(c);
      if(i===Math.round(N*.62)){const v=document.createElementNS('http://www.w3.org/2000/svg','g');v.innerHTML=`<circle cx="330" cy="170" r="14" fill="none" stroke="#5ce9ff" stroke-width="3"><animate attributeName="r" values="10;22;10" dur="1.4s" repeatCount="indefinite"/></circle><text x="352" y="176" font-family="Barlow Condensed" font-size="20" fill="#9ff3ff">980 gemas · ${fmt(60000)} · 2:04 a. m.</text>`;svg.appendChild(v);
        $('#gVal').innerHTML='<b>2:04 a. m.</b> 980 gemas, $60.000. Una cuenta nueva, del barrio.';await wait(1200)}
      if(i%6===0){$('#gN').textContent=comp;$('#gPl').textContent=fmt(plata);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];$('#gTop').textContent=top?(+top[0]).toLocaleString('es-CO'):'—';
        if(cuenta){seg-=37;const cd=$('#gCd');if(cd)cd.textContent=new Date(seg*1000).toISOString().slice(11,19)}
        if(i%24===0){const l=document.createElement('p');l.innerHTML=`<b>${p[0].toLocaleString('es-CO')} gemas</b> ${fmt(p[1])}`;$('#gLog').appendChild(l);while($('#gLog').children.length>6)$('#gLog').firstChild.remove()}
        EM.sfx('tic');await wait(30)}
    }
    $('#gN').textContent=comp;$('#gPl').textContent=fmt(plata);
    if(!cuadra)G.vars.margen++;if(cuenta)G.vars.margen++;if(tasa<=0.6&&pity>=90)G.vars.margen++;
    $('#bH').textContent=`Primera hora: ${comp} compras. El estudio se queda con la mitad. Don Elkin, con la mitad de esa mitad.`;
    $('#bFin').disabled=false;$('#bFin').onclick=()=>fin();
  }
  probar();
})};
GAMES.bannerViejo=VIEJO;
})();
