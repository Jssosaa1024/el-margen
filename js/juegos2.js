/* El margen — minijuegos 4 a 6 y el cuaderno negro: cuotas, máquina, banner. */
(function(){
const {GAMES,HOOKS,G,fmt,esc,wait}=EM;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const q2=x=>x.toFixed(2).replace('.',',');

/* =================== el cuaderno negro =================== */
/* @call cuaderno línea|línea|~línea tachada */
HOOKS.cuaderno=async(args)=>{
  const lines=args.join(' ').split('|').map(s=>s.trim()).filter(Boolean);
  const c=EM.$('#cut');EM.sfx('papel');
  c.innerHTML=`<div class="ins" style="background:#141110;display:grid;place-items:center"><div style="width:540px;min-height:340px;border-left:16px solid #1b1b1b;padding:30px 38px;box-shadow:0 20px 50px rgba(0,0,0,.5);transform:rotate(-1.5deg);background:repeating-linear-gradient(#efe8d8 0 39px,#c9d3e0 39px 40px)">${lines.map(l=>{const t=/^~/.test(l);return `<p style="font:500 32px/40px Caveat,cursive;color:${t?'#8a8a8a':'#1d2a4a'};margin:0;${t?'text-decoration:line-through;text-decoration-thickness:3px':''}">${esc(l.replace(/^~/,''))}</p>`}).join('')}</div></div>`;
  await EM.nextClick();c.innerHTML='';
};

/* =================== 4. PON LAS CUOTAS =================== */
const PARTIDOS={
  1:[{l:'Los Pibes',v:'Deportivo La 40',real:[.42,.27,.31],liga:'Liga del barrio · cancha de la 40'},{l:'Ferretería Gómez',v:'Los Veteranos',real:[.50,.24,.26],liga:'Liga del barrio · final de la fecha'}],
  2:[{l:'Independiente del Valle',v:'Atlético del Norte',real:[.45,.28,.27],liga:'Liga profesional (nombres inventados)'},{l:'Deportes Cordillera',v:'Real Caribe',real:[.40,.30,.30],liga:'Liga profesional (nombres inventados)'}]
};
const APOSTADORES=['Wilmer','Yesid','Don Lucho','Brayan','Jhon Fredy','Mono','Sandra','Ferney','Carlos','Marleny','El primo de Wilmer','Yuli','Don Aurelio','Profe Nubia'];
GAMES.cuotas=function(el,args){return new Promise(fin=>{
  const fase=+args[0]||1;const ps=PARTIDOS[fase];let k=0;
  const D=G.data;D.caja=D.caja||0;D.tavoDeuda=D.tavoDeuda||0;D.cuotas=D.cuotas||[];
  let probs=[40,30,30],margen=6,bono=!!D.bono;
  el.innerHTML=`<div class="gwrap" style="background:rgba(10,14,20,.6)">
   <div class="ghead"><span id="cLiga"></span><span class="sp"></span><span>Caja</span><span class="big" id="cCaja"></span><span style="margin-right:330px"></span></div>
   <div style="flex:1;display:grid;grid-template-columns:1fr 440px;gap:20px;padding:14px 24px;min-height:0">
     <div id="cTab"></div>
     <div id="cWa" style="background:#0b141a;border-radius:16px;padding:12px;overflow:hidden;display:flex;flex-direction:column;gap:6px;justify-content:flex-end"></div>
   </div>
   <div class="gfoot"><span class="hint" id="cMsg"></span><span class="sp"></span><button type="button" class="pri" id="cGo">Publicar cuotas</button></div></div>`;
  const $=s=>el.querySelector(s);
  const wa=(who,t,out)=>{const d=document.createElement('div');d.style.cssText=`align-self:${out?'flex-end':'flex-start'};background:${out?'#005c4b':'#202c33'};color:#e9edef;border-radius:10px;padding:6px 12px;font-size:20px;max-width:90%`;d.innerHTML=`${who?`<b style="color:${who==='Tavo'?'#ff9a64':'#53bdeb'};font:600 17px 'Barlow Condensed'">${esc(who)}</b><br>`:''}${esc(t)}`;$('#cWa').appendChild(d);while($('#cWa').children.length>11)$('#cWa').firstChild.remove();EM.sfx('msg')};
  const cuotas=()=>probs.map(p=>1/((p/100)*(1+margen/100)));
  function tab(){
    const p=ps[k];$('#cLiga').textContent=p.liga;$('#cCaja').textContent=fmt(D.caja);
    const c=cuotas();const nm=[p.l,'Empate',p.v];
    $('#cTab').innerHTML=`<div style="font:700 40px 'Barlow Condensed';margin:6px 0 4px">${esc(p.l)} <span style="color:#999">vs</span> ${esc(p.v)}</div>
     <div class="hint">Mueve las barras: qué tan probable crees cada resultado. El juego lo vuelve cuota.</div>
     ${[0,1,2].map(i=>`<div class="slider" style="margin-top:10px"><span style="width:250px;display:inline-block">${esc(nm[i])}</span><input type="range" min="5" max="80" value="${probs[i]}" data-i="${i}"><b style="width:80px;display:inline-block">${probs[i]} %</b><span style="font:700 36px 'Barlow Condensed';color:#e8b04a;margin-left:10px">${q2(c[i])}</span></div>`).join('')}
     <div class="slider" style="margin-top:18px"><span style="width:250px;display:inline-block">Margen de la casa</span><input type="range" min="0" max="15" value="${margen}" id="cM"><b>${margen} %</b></div>
     <label class="slider" style="margin-top:8px"><input type="checkbox" id="cB" style="width:30px;height:30px" ${bono?'checked':''}> Bono de bienvenida: «te regalamos $10.000 si depositas $50.000»</label>
     ${bono?`<div class="hint">Letra pequeña: hay que apostar $250.000 antes de retirar.</div>`:''}`;
    $('#cTab').querySelectorAll('[data-i]').forEach(r=>r.oninput=()=>{const i=+r.dataset.i;probs[i]=+r.value;const rest=100-probs[i];const o=[0,1,2].filter(j=>j!==i);const s=probs[o[0]]+probs[o[1]]||1;probs[o[0]]=Math.max(5,Math.round(rest*probs[o[0]]/s));probs[o[1]]=100-probs[i]-probs[o[0]];tab()});
    $('#cM').oninput=e=>{margen=+e.target.value;tab()};
    $('#cB').onchange=e=>{bono=e.target.checked;D.bono=bono;tab()};
    $('#cMsg').textContent=`Suma de los inversos de las cuotas: ${q2(c.reduce((a,b)=>a+1/b,0))}. Lo que pasa de 1 se lo queda la casa.`;
  }
  tab();
  async function jugar(){
    $('#cGo').disabled=true;$('#cTab').querySelectorAll('input').forEach(x=>x.disabled=true);
    const p=ps[k];const c=cuotas();const nm=[p.l,'empate',p.v];
    const n=Math.round(14*(bono?1.5:1)*(1.25-margen/30));
    let entra=0;const bets=[];
    for(let i=0;i<n;i++){
      const w=p.real.map((r,j)=>r*(0.7+Math.random()*.6)*Math.pow(c[j]/3,0.5));const s=w.reduce((a,b)=>a+b);let x=Math.random()*s,j=0;while(j<2&&x>w[j]){x-=w[j];j++}
      const st=pick([10000,10000,20000,20000,30000,50000]);bets.push([pick(APOSTADORES),j,st]);entra+=st;
      wa(bets[i][0],`${fmt(st).slice(1)} ${j===1?'al empate':'a '+nm[j]}`);await wait(220);
    }
    const tv=D.tavoModo||'normal';
    if(tv!=='bloqueado'){
      const st=tv==='credito'?100000:tv==='avisado'?10000:30000;const j=D.cuotas.length===0?-1:0;
      wa('Tavo',tv==='credito'?`fíeme ${fmt(st).slice(1)} a ${p.l}. el viernes le pago`:`${fmt(st).slice(1)} a ${p.l}, de una`);
      bets.push(['Tavo',j,st,tv==='credito']);if(tv!=='credito')entra+=st;await wait(500);
    }
    if(bono){wa('','3 personas nuevas entraron con el bono de bienvenida',false)}
    await wait(400);
    let r=0,x=Math.random();while(r<2&&x>p.real[r]){x-=p.real[r];r++}
    const tb=bets.find(b=>b[0]==='Tavo');if(tb&&tb[1]===-1){tb[1]=r}
    let paga=0,tavoNet=0;
    bets.forEach(([w,j,st,cr])=>{const g=j===r?st*c[j]:0;paga+=g;if(w==='Tavo'){tavoNet=g-st;if(cr){if(g>0)paga-=st;else D.tavoDeuda+=st}}});
    const neto=entra-paga-(bono?30000:0);
    D.caja+=neto;D.cuotas.push({p:p.l+' vs '+p.v,r,neto,margen});
    EM.sfx('timbre');
    wa('',`Final: ${r===1?'empate':nm[r]+' gana'}`,true);
    await wait(500);
    EM.toast(`${neto>=0?'La casa gana':'La casa pierde'} ${fmt(Math.abs(neto))}${tb?` · Tavo ${tavoNet>=0?'gana':'pierde'} ${fmt(Math.abs(tavoNet))}`:''}`,3400);
    if(margen>=10)G.vars.margen++;
    $('#cCaja').textContent=fmt(D.caja);
    $('#cMsg').textContent=`Entró ${fmt(entra)}. Se pagó ${fmt(Math.max(0,paga))}.${neto<0?' Una noche mala para la casa. A la larga, el margen las paga solas.':''}`;
    $('#cGo').disabled=false;
    k++;
    if(k<ps.length){$('#cGo').textContent='Siguiente partido';$('#cGo').onclick=()=>{$('#cGo').textContent='Publicar cuotas';$('#cGo').onclick=jugar;probs=[40,30,30];tab()}}
    else{if(bono&&fase===1)G.vars.margen++;$('#cGo').textContent='Cerrar la semana';$('#cGo').onclick=()=>fin()}
  }
  $('#cGo').onclick=jugar;
})};

/* =================== 5. PROGRAMA LA MÁQUINA =================== */
const SIM=['7','BAR','◆','♣','★'];
const SIMC={'7':'#d22','BAR':'#333','◆':'#2a6ad0','♣':'#1f7a4f','★':'#e8a020'};
const symHTML=s=>`<span style="font:800 ${s==='BAR'?52:76}px 'Barlow Condensed';color:${SIMC[s]}">${s}</span>`;
function premios(rtp){const base=[[0.3,.20],[2,.08],[5,.03],[20,.005],[100,.0008]];const ev=base.reduce((a,[m,p])=>a+m*p,0);const k=rtp/ev;return base.map(([m,p])=>[m,p*k])}
function tiro(rtp,near){const pr=premios(rtp);let x=Math.random();for(const[m,p]of pr){if(x<p)return {m,near:false};x-=p}return {m:0,near:Math.random()<near}}
EM.premiosMaquina=premios;
GAMES.maquina=function(el){return new Promise(fin=>{
  let rtp=92,near=12,luces=true;
  el.innerHTML=`<div class="gwrap" style="background:rgba(18,8,20,.6)">
   <div class="ghead"><span>Máquina 14 · Sala Lucero</span><span class="sp"></span><span id="mStat" style="margin-right:330px"></span></div>
   <div style="flex:1;display:grid;grid-template-columns:520px 1fr;gap:22px;padding:14px 24px;min-height:0">
     <div><div id="mRod" style="display:flex;gap:10px;background:#1a0f1c;border:6px solid #e8b04a;border-radius:18px;padding:14px;justify-content:center"></div>
       <div id="mLuz" style="height:22px;margin:8px 0;border-radius:10px;background:#2a1a2c"></div>
       <div class="slider">Devuelve <input id="mR" type="range" min="85" max="98" value="92"> <b id="mRv"></b></div>
       <div class="slider">Casi-premio <input id="mN" type="range" min="0" max="30" value="12"> <b id="mNv"></b></div>
       <label class="slider"><input type="checkbox" id="mL" checked style="width:30px;height:30px"> Luces y música cuando el premio es menor que la apuesta</label>
       <div style="display:flex;gap:10px;margin-top:8px"><button type="button" id="mT">Probar un giro</button></div></div>
     <div><div class="lbl">Jugador de prueba: empieza con $50.000 y juega $500 por giro</div><svg id="mG" viewBox="0 0 640 300" style="width:100%;height:300px;background:#120a14;border-radius:10px;margin-top:8px"></svg><div class="hint" id="mH" style="margin-top:8px"></div></div>
   </div>
   <div class="gfoot"><span class="hint" id="mMsg">Don Elkin sugiere 92 % y «que la máquina siempre esté contenta».</span><span class="sp"></span><button type="button" class="pri" id="mGo">Correr 500 jugadas</button></div></div>`;
  const $=s=>el.querySelector(s);
  const rod=(s,extra='')=>`<div style="width:140px;height:170px;background:#fbf7ee;border-radius:10px;display:grid;place-items:center;position:relative;overflow:hidden">${symHTML(s)}${extra}</div>`;
  const pinta=(a,b,c,ex)=>{$('#mRod').innerHTML=rod(a)+rod(b)+rod(c,ex||'')};
  pinta('7','◆','BAR');
  const upd=()=>{$('#mRv').textContent=rtp+' %';$('#mNv').textContent=near+' %'};upd();
  $('#mR').oninput=e=>{rtp=+e.target.value;upd()};$('#mN').oninput=e=>{near=+e.target.value;upd()};$('#mL').onchange=e=>{luces=e.target.checked};
  function cara(t){if(t.m>=100)return['7','7','7'];if(t.m>=20)return['BAR','BAR','BAR'];if(t.m>=5)return['★','★','★'];if(t.m>=2)return['◆','◆','◆'];if(t.m>0)return['♣','♣','◆'];if(t.near)return['7','7','near'];let a;do{a=[pick(SIM),pick(SIM),pick(SIM)]}while(a[0]===a[1]);return a}
  const luz=ms=>{$('#mLuz').style.background='linear-gradient(90deg,#e33,#e8b04a,#4ae,#e33)';setTimeout(()=>$('#mLuz').style.background='#2a1a2c',ms)};
  async function giro(){
    const t=tiro(rtp/100,near/100);const f=cara(t);
    for(let i=0;i<8;i++){pinta(pick(SIM),pick(SIM),pick(SIM));EM.sfx('tic');await wait(60)}
    if(f[2]==='near'){pinta('7','7','♣',`<div style="position:absolute;bottom:-62px;opacity:.9">${symHTML('7')}</div>`);EM.sfx('pierde');EM.toast('Casi.')}
    else{pinta(f[0],f[1],f[2]);
      if(t.m>=1){luz(900);EM.sfx('luces');EM.toast(`Premio de ${fmt(t.m*500)}`)}
      else if(t.m>0&&luces){luz(900);EM.sfx('luces');EM.toast(`¡Premio! ${fmt(t.m*500)} (apostó $500)`)}
      else if(t.m>0)EM.toast(fmt(t.m*500))}
    return t;
  }
  $('#mT').onclick=()=>giro();
  $('#mGo').onclick=async()=>{
    $('#mGo').disabled=true;['#mR','#mN','#mL','#mT'].forEach(s=>$(s).disabled=true);
    let s=50000;const arr=[s];let celebr=0,nearc=0,gan=0;
    const svg=$('#mG');
    for(let i=0;i<500&&s>=500;i++){
      const show=i<5;const t=show?await giro():tiro(rtp/100,near/100);
      s+=-500+t.m*500;arr.push(s);if(t.m>0&&t.m<1&&luces)celebr++;if(t.m>=1)gan++;if(t.near)nearc++;
      if(i%10===0||show){const mx=Math.max(...arr,50000)*1.05;svg.innerHTML=`<line x1="0" x2="640" y1="${290-50000/mx*280}" y2="${290-50000/mx*280}" stroke="#e8b04a" stroke-dasharray="6 6"/><polyline fill="none" stroke="#9fd0ff" stroke-width="3" points="${arr.map((v,j)=>(j*640/500).toFixed(1)+','+(290-v/mx*280).toFixed(1)).join(' ')}"/>`;
        $('#mStat').textContent=`Giro ${i+1} · Saldo ${fmt(s)}`;
        if(!show&&luces&&i%30===0)luz(150);
        await wait(show?250:35)}
    }
    G.data.maquina={rtp,near,luces,saldo:arr.filter((v,i)=>i%5===0),celebr,nearc,gan};
    if(rtp<=90)G.vars.margen++;if(luces)G.vars.margen++;if(near>=20)G.vars.margen++;
    $('#mH').innerHTML=`Apostó ${fmt((arr.length-1)*500)}. Le quedan ${fmt(s)}.<br>La máquina celebró con luces ${celebr} veces en que el jugador recibió menos de lo que apostó. Mostró ${nearc} casi-premios.`;
    $('#mGo').disabled=false;$('#mGo').textContent='Entregar la máquina';$('#mGo').onclick=()=>fin();
  };
})};

/* =================== 6. DISEÑA EL BANNER =================== */
const PAQ_NO=[[60,4000],[300,20000],[980,60000],[1980,120000],[3280,200000],[6480,400000]];
const PAQ_SI=[[160,10000],[480,30000],[960,60000],[1920,120000],[3200,200000],[6400,400000]];
GAMES.banner=function(el){return new Promise(fin=>{
  let tasa=0.6,pity=90,cuadra=false,cuenta=true;
  el.innerHTML=`<div class="gwrap" style="background:rgba(14,10,26,.65)">
   <div class="ghead"><span>Estrellas de Ámbar · banner «Noche de Ámbar»</span><span class="sp"></span><span id="bStat" style="margin-right:330px"></span></div>
   <div style="flex:1;display:grid;grid-template-columns:540px 1fr;gap:22px;padding:14px 24px;min-height:0">
     <div>
       <div style="height:150px;border-radius:14px;background:linear-gradient(120deg,#3a1d5c,#e8b04a);display:flex;align-items:center;gap:16px;padding:16px;position:relative">
         <svg viewBox="0 0 100 100" width="110"><polygon points="50,6 61,38 95,38 67,58 78,92 50,72 22,92 33,58 5,38 39,38" fill="#ffe7a0" stroke="#fff" stroke-width="2"/></svg>
         <div><div style="font:700 36px 'Barlow Condensed';color:#fff">Ámbar, la última vigía</div><div id="bTxt" style="font-size:18px;color:#fff"></div></div>
         <div id="bCd" style="position:absolute;top:10px;right:12px;background:#b8222c;color:#fff;font:700 22px 'Barlow Condensed';padding:2px 10px;border-radius:8px"></div></div>
       <div class="slider" style="margin-top:12px">Probabilidad del dorado <input id="bT" type="range" min="3" max="20" value="6"> <b id="bTv"></b></div>
       <div class="slider">Lástima: llega seguro en el tiro <input id="bP" type="range" min="50" max="150" step="10" value="90"> <b id="bPv"></b></div>
       <label class="slider"><input type="checkbox" id="bQ" style="width:30px;height:30px"> Paquetes que cuadran exacto con los tiros</label>
       <label class="slider"><input type="checkbox" id="bC" checked style="width:30px;height:30px"> Cuenta regresiva en el banner</label>
       <div id="bPaq" class="hint"></div>
     </div>
     <div><div class="lbl">Compras en vivo</div><svg id="bMap" viewBox="0 0 640 330" style="width:100%;height:330px;background:#0d0a18;border-radius:12px;margin-top:6px"></svg><div class="hint" id="bH"></div></div>
   </div>
   <div class="gfoot"><span class="hint" id="bMsg">Un tiro cuesta 160 gemas.</span><span class="sp"></span><button type="button" class="pri" id="bGo">Lanzar el banner</button></div></div>`;
  const $=s=>el.querySelector(s);
  const paqs=()=>cuadra?PAQ_SI:PAQ_NO;
  function upd(){
    const t=tasa.toFixed(1).replace('.',',');
    $('#bTv').textContent=t+' %';$('#bPv').textContent=pity;
    $('#bTxt').textContent=`Probabilidad: ${t} % · garantizado en el tiro ${pity}`;
    $('#bCd').hidden=!cuenta;$('#bCd').textContent='Termina en 05:59:12';
    $('#bPaq').innerHTML='Paquetes: '+paqs().map(([g,p])=>`${g} gemas ${fmt(p)}${g%160?` <span style="color:#e8b04a">(sobran ${g%160})</span>`:''}`).join(' · ');
  }
  upd();
  $('#bT').oninput=e=>{tasa=e.target.value/10;upd()};$('#bP').oninput=e=>{pity=+e.target.value;upd()};$('#bQ').onchange=e=>{cuadra=e.target.checked;upd()};$('#bC').onchange=e=>{cuenta=e.target.checked;upd()};
  $('#bGo').onclick=async()=>{
    $('#bGo').disabled=true;el.querySelectorAll('input').forEach(x=>x.disabled=true);
    G.data.gacha={tasa,pity,paquete:400000,gemas:cuadra?6400:6480,cuadra,cuenta};
    const svg=$('#bMap');
    svg.innerHTML=`<path d="M120 40 Q220 10 330 50 T520 70 Q600 140 560 230 T420 300 Q300 320 220 280 T90 200 Q60 120 120 40Z" fill="#1b1530" stroke="#3a2d5c" stroke-width="2"/>`;
    let plata=0,comp=0;const atr=(cuenta?1.3:1)*(cuadra?.9:1.1)*(tasa<1?1:.85);
    const N=Math.round(220*atr);
    for(let i=0;i<N;i++){
      const x=110+Math.random()*440,y=50+Math.random()*240;const p=pick(paqs());plata+=p[1];comp++;
      const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',3+p[1]/80000);c.setAttribute('fill','#e8b04a');c.setAttribute('opacity','.75');svg.appendChild(c);
      if(i===Math.round(N*.62)){const v=document.createElementNS('http://www.w3.org/2000/svg','g');v.innerHTML=`<circle cx="330" cy="170" r="12" fill="none" stroke="#b9adf0" stroke-width="3"/><text x="350" y="176" font-family="Barlow Condensed" font-size="20" fill="#b9adf0">980 gemas · ${fmt(60000)} · a dos cuadras de aquí</text>`;svg.appendChild(v);EM.sfx('msg');await wait(1600)}
      if(i%6===0){$('#bStat').textContent=`${comp} compras · ${fmt(plata)}`;EM.sfx('tic');await wait(25)}
    }
    $('#bStat').textContent=`${comp} compras · ${fmt(plata)}`;
    if(!cuadra)G.vars.margen++;if(cuenta)G.vars.margen++;if(tasa<=0.6&&pity>=90)G.vars.margen++;
    $('#bH').textContent=`Primera hora: ${comp} compras. El estudio se queda con la mitad. Don Elkin, con la mitad de esa mitad.`;
    $('#bGo').disabled=false;$('#bGo').textContent='Cerrar el panel';$('#bGo').onclick=()=>fin();
  };
})};
})();
