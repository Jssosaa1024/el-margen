/* El margen — Modo Feria: de 2 a 6 jugadores en un mismo dispositivo. La casa rota. */
(function(){
const {GAMES,fmt,esc,wait}=EM;
const COMB=s=>6-Math.abs(7-s);
const MULT=[0,1,2,3,5,10];
const TIPOS={
  dados:{n:'Dos dados',keys:[2,3,4,5,6,7,8,9,10,11,12],P:k=>COMB(k)/36,ini:{2:4,12:4,3:2,11:2},
    cierre:'Las sumas del medio (6, 7, 8) salen mucho más que las de las puntas: el 7 tiene seis maneras de salir y el 2 solo una.'},
  rueda:{n:'La rueda',keys:[1,2,3,4,5,6,7,8,9,10,11,12],P:k=>1/12,ini:{1:4,7:2,4:1},
    cierre:'En la rueda las doce casillas salen igual de seguido: una de cada doce tiros. Aquí no hay sumas escondidas; la ventaja se ve en cuántas casillas pagan y cuánto.'}
};
const RCOL=['#c0303a','#1b1b1b'];
const COL=['#c0303a','#2a6ad0','#1f7a4f','#e8a020','#7a4aa0','#d96aa0'];
GAMES.feria=function(el){return new Promise(fin=>{
  let nombres=['Ana','Beto','Caro'],rondas=8;
  let J=[],casa=0,tablero={},ronda=0,hist={},stats=[],tipo='dados';
  const $=s=>el.querySelector(s);
  function shell(body,foot){el.innerHTML=`<div class="gwrap" style="background:#1b0f0c"><div class="ghead"><span>Modo Feria</span><span class="sp"></span><span id="fStat"></span><button type="button" id="fX" style="margin-left:14px">Salir</button></div><div style="flex:1;padding:16px 26px;overflow:auto;min-height:0">${body}</div><div class="gfoot">${foot}</div></div>`;$('#fX').onclick=()=>fin()}
  function inicio(){
    shell(`<h3 style="font:700 44px 'Barlow Condensed';margin:0">La feria, entre varios</h3>
     <p class="hint" style="max-width:900px">Una persona es la casa: escoge un juego (dos dados o la rueda) y decide cuánto paga cada casilla. Las demás juegan con 100 fichas cada una. Cada tiro cuesta 10 fichas. Después la casa rota, hasta que todos hayan sido la casa. Pásense el dispositivo.</p>
     <div class="lbl" style="margin-top:14px">Jugadores (de 2 a 6)</div><div id="fN" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"></div>
     <div class="slider" style="margin-top:14px">Rondas por casa <input id="fR" type="range" min="4" max="20" value="${rondas}"> <b id="fRv">${rondas}</b></div>`,
     `<span class="sp"></span><button type="button" id="fAdd">Agregar jugador</button><button type="button" class="pri" id="fGo">Empezar</button>`);
    const pinta=()=>{$('#fN').innerHTML=nombres.map((n,i)=>`<span style="display:flex;gap:4px;align-items:center"><input value="${esc(n)}" data-i="${i}" maxlength="12" style="width:150px;font-size:22px;padding:8px;border-radius:8px;border:2px solid ${COL[i]};background:#140e0d;color:#fff">${nombres.length>2?`<button type="button" data-q="${i}" aria-label="Quitar">×</button>`:''}</span>`).join('');
      $('#fN').querySelectorAll('input').forEach(x=>x.oninput=()=>nombres[+x.dataset.i]=x.value.trim()||('Jugador '+(+x.dataset.i+1)));
      $('#fN').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{nombres.splice(+b.dataset.q,1);pinta()});
      $('#fAdd').disabled=nombres.length>=6};
    pinta();
    $('#fAdd').onclick=()=>{if(nombres.length<6){nombres.push('Jugador '+(nombres.length+1));pinta()}};
    $('#fR').oninput=e=>{rondas=+e.target.value;$('#fRv').textContent=rondas};
    $('#fGo').onclick=()=>{J=nombres.map((n,i)=>({n,c:100,col:COL[i]}));casa=0;stats=[];diseno()};
  }
  function ventaja(){const T=TIPOS[tipo];let e=0;T.keys.forEach(k=>e+=T.P(k)*MULT[tablero[k]||0]*10);return 1-e/10}
  function diseno(t){
    if(t)tipo=t;const T=TIPOS[tipo];
    tablero={};T.keys.forEach(k=>tablero[k]=T.ini[k]||0);
    const C=J[casa];
    shell(`<div style="font:700 36px 'Barlow Condensed';color:${C.col}">${esc(C.n)} es la casa</div>
      <div style="display:flex;gap:8px;margin:6px 0">${Object.entries(TIPOS).map(([k,v])=>`<button type="button" data-t="${k}" class="${k===tipo?'pri':''}">${v.n}</button>`).join('')}</div>
      <p class="hint">Los demás no miren. Toca cada casilla para cambiar cuánto paga (por 10 fichas apostadas).</p>
      <div id="fT" style="display:grid;grid-template-columns:repeat(${T.keys.length},1fr);gap:6px;margin-top:8px"></div>
      <p class="hint" id="fV" style="margin-top:12px"></p>`,
      `<span class="sp"></span><button type="button" class="pri" id="fGo">Abrir el puesto</button>`);
    el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>diseno(b.dataset.t));
    const pinta=()=>{$('#fT').innerHTML=T.keys.map(s=>`<button type="button" data-s="${s}" style="min-height:120px;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:34px;background:${tablero[s]?'#7a3a1a':'#2a1e1a'}">${s}<small style="font-size:17px">${tablero[s]?'paga '+MULT[tablero[s]]*10:'nada'}</small></button>`).join('');
      $('#fT').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=+b.dataset.s;tablero[s]=(tablero[s]+1)%MULT.length;EM.sfx('ficha');pinta()});
      const v=ventaja();$('#fV').textContent=`Solo la casa ve esto: de cada 10 fichas que entran, la casa espera quedarse con ${(v*10).toFixed(1).replace('.',',')}.${v<0?' (Con este tablero la casa pierde a la larga.)':''}`};
    pinta();
    $('#fGo').onclick=()=>{ronda=0;hist={};T.keys.forEach(k=>hist[k]=0);stats.push({casa,tipo,v:ventaja(),tiros:0,posibles:0,neto:0});jugar()};
  }
  function ruedaSVG(ang){const n=12;let o='';for(let i=0;i<n;i++){const k=i+1,a0=(i/n)*2*Math.PI,a1=((i+1)/n)*2*Math.PI,x0=60*Math.sin(a0),y0=-60*Math.cos(a0),x1=60*Math.sin(a1),y1=-60*Math.cos(a1),am=(a0+a1)/2;
      o+=`<path d="M0 0 L${x0} ${y0} A60 60 0 0 1 ${x1} ${y1}Z" fill="${tablero[k]?'#b8862a':RCOL[i%2]}" stroke="#f3e6c8" stroke-width=".6"/><text x="${44*Math.sin(am)}" y="${-44*Math.cos(am)+4}" font-size="10" fill="#fff" text-anchor="middle" font-family="Barlow Condensed">${k}</text>`}
    return `<svg viewBox="-70 -78 140 150" style="height:150px;width:150px"><g transform="rotate(${ang})">${o}</g><path d="M-6 -74 L6 -74 L0 -60Z" fill="#f3e6c8"/></svg>`}
  function jugar(){
    const C=J[casa];const st=stats[stats.length-1];
    shell(`<div style="display:grid;grid-template-columns:1fr 420px;gap:20px;height:100%">
      <div><div class="lbl">Tablero de ${esc(C.n)} · ronda <b id="fRo"></b> de ${rondas}</div>
       <div style="display:grid;grid-template-columns:repeat(${Object.keys(tablero).length},1fr);gap:4px;margin-top:6px">${Object.keys(tablero).map(s=>`<div style="text-align:center;padding:6px 0;border-radius:6px;background:${tablero[s]?'#7a3a1a':'#2a1e1a'};font:700 26px 'Barlow Condensed'">${s}<br><small style="font-size:16px">${tablero[s]?MULT[tablero[s]]*10:'·'}</small></div>`).join('')}</div>
       <div class="lbl" style="margin-top:12px">¿Quién tira esta ronda? (10 fichas)</div><div id="fP" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"></div>
       ${tipo==='dados'?'<svg id="fD" viewBox="0 0 500 140" style="width:100%;height:140px;margin-top:10px"></svg>':`<div id="fDw" style="display:flex;justify-content:center;margin-top:6px">${ruedaSVG(0)}</div>`}</div>
      <div><div class="lbl">Lo que ha salido</div><div id="fH" style="display:flex;align-items:flex-end;gap:4px;height:180px;margin-top:8px"></div><div id="fC" style="margin-top:14px"></div></div></div>`,
      `<span class="hint" id="fM"></span><span class="sp"></span><button type="button" class="pri" id="fGo">Tirar</button>`);
    const sel={};J.forEach((j,i)=>{if(i!==casa)sel[i]=j.c>=10});
    const pinta=()=>{
      $('#fRo').textContent=ronda+1;
      $('#fP').innerHTML=J.map((j,i)=>i===casa?'':`<button type="button" data-i="${i}" ${j.c<10?'disabled':''} style="border-color:${j.col};${sel[i]?`background:${j.col}`:''}">${esc(j.n)} · ${j.c}</button>`).join('');
      $('#fP').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{sel[b.dataset.i]=!sel[b.dataset.i];pinta()});
      const mx=Math.max(1,...Object.values(hist));$('#fH').innerHTML=Object.entries(hist).map(([s,v])=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center"><div style="width:100%;height:${v/mx*150}px;background:${tablero[s]?'#e8b04a':'#6a5a50'};border-radius:3px 3px 0 0"></div><small style="font:600 16px 'Barlow Condensed'">${s}</small></div>`).join('');
      $('#fC').innerHTML=J.map((j,i)=>`<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:120px;color:${j.col}">${esc(j.n)}${i===casa?' (casa)':''}</span><div style="height:16px;width:${Math.max(2,j.c)}px;max-width:260px;background:${j.col};border-radius:3px"></div><b>${j.c}</b></div>`).join('');
    };
    pinta();
    $('#fGo').onclick=async()=>{
      const jug=Object.keys(sel).filter(i=>sel[i]&&J[i].c>=10).map(Number);
      st.posibles+=Object.keys(sel).length;
      $('#fGo').disabled=true;
      let s;
      if(tipo==='dados'){const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);s=a+b;
        for(let k=0;k<6;k++){$('#fD').innerHTML=EM.dado(1+Math.floor(Math.random()*6),150,20,100)+EM.dado(1+Math.floor(Math.random()*6),270,20,100);EM.sfx('dados');await wait(90)}
        $('#fD').innerHTML=EM.dado(a,150,20,100)+EM.dado(b,270,20,100);}
      else{s=1+Math.floor(Math.random()*12);const fin=360*4-((s-1)*30+15);
        for(let k=0;k<=20;k++){const t=k/20,e=1-Math.pow(1-t,3);$('#fDw').innerHTML=ruedaSVG(fin*e);if(k%3==0)EM.sfx('tic');await wait(45)}}
      hist[s]++;const pago=MULT[tablero[s]]*10;
      jug.forEach(i=>{J[i].c-=10;J[casa].c+=10;J[i].c+=pago;J[casa].c-=pago;st.neto+=10-pago});st.tiros+=jug.length;
      $('#fM').textContent=jug.length?`${tipo==='dados'?'Salió':'Cayó en el'} ${s}. ${pago?`La casa paga ${pago} a cada uno.`:'La casa recoge.'}`:`Salió ${s}. Nadie tiró.`;
      EM.sfx(pago?'gana':'ficha');
      ronda++;pinta();$('#fGo').disabled=false;
      if(ronda>=rondas){$('#fGo').textContent='Cerrar el puesto';$('#fGo').onclick=cierre}
    };
  }
  function cierre(){
    const C=J[casa],st=stats[stats.length-1];
    shell(`<div style="font:700 40px 'Barlow Condensed'">${esc(C.n)} cerró el puesto</div>
      <p style="font-size:26px">La casa ${st.neto>=0?'ganó':'perdió'} <b>${Math.abs(st.neto)}</b> fichas en ${st.tiros} tiros.</p>
      <p class="hint" style="max-width:900px">Con ese tablero, la casa esperaba quedarse con ${(st.v*10).toFixed(1).replace('.',',')} fichas de cada 10. ${TIPOS[st.tipo].cierre}</p>`,
      `<span class="sp"></span><button type="button" class="pri" id="fGo">${casa+1<J.length?'Siguiente casa':'Ver el final'}</button>`);
    $('#fGo').onclick=()=>{casa++;if(casa<J.length)diseno();else final()};
  }
  function final(){
    const orden=J.map((j,i)=>({...j,i})).sort((a,b)=>b.c-a.c);
    const cand=stats.filter(s=>s.posibles&&s.tiros/s.posibles>=.4).sort((a,b)=>Math.abs(a.v)-Math.abs(b.v));
    const lucia=cand[0];
    shell(`<div style="font:700 44px 'Barlow Condensed'">Fin de la feria</div>
      <div style="margin-top:10px">${orden.map((j,k)=>`<div style="display:flex;gap:12px;align-items:center;font-size:28px;margin:6px 0"><b style="width:40px">${k+1}.</b><span style="width:200px;color:${j.col}">${esc(j.n)}</span><div style="height:22px;width:${Math.max(2,j.c*2)}px;max-width:600px;background:${j.col};border-radius:4px"></div><b>${j.c}</b></div>`).join('')}</div>
      <p class="hint" style="margin-top:14px">Cómo le fue a cada casa: ${stats.map(s=>`${esc(J[s.casa].n)} (${TIPOS[s.tipo].n.toLowerCase()}) ${s.neto>=0?'+':''}${s.neto}`).join(' · ')}</p>
      ${lucia?`<p style="font-size:26px;margin-top:16px"><b style="color:#e8b04a">El puesto de Lucía:</b> ${esc(J[lucia.casa].n)}, el tablero más cercano a lo justo que igual llenó la fila.</p>`:''}
      <p class="hint">Las servilletas explican por qué.</p>`,
      `<button type="button" id="fNap">Servilleta de los dados</button><button type="button" id="fNap2">Servilleta del juego justo</button><span class="sp"></span><button type="button" id="fOtra">Otra feria</button><button type="button" class="pri" id="fFin">Terminar</button>`);
    $('#fNap').onclick=async()=>{const G=EM.G,f=G.data.feria;delete G.data.feria;await EM.showNap('dados');if(f)G.data.feria=f};
    $('#fNap2').onclick=()=>EM.showNap('justo');$('#fOtra').onclick=inicio;$('#fFin').onclick=()=>fin();
  }
  const hud=document.querySelector('#hud');if(hud)hud.hidden=true;
  inicio();
})};
})();
