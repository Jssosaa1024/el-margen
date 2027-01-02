/* El margen — «La Jugada»: las apuestas por WhatsApp.
   Pones las cuotas en el tablero. Las apuestas llegan al grupo mientras el tablero está abierto
   y puedes mover las cuotas en caliente: cada apuesta queda con la cuota que tenía cuando entró.
   Después se juega el partido, minuto a minuto, y ves cuánto pagarías si terminara así.
   Al final de la semana se abre la cuenta de cincuenta partidos más. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const VIEJA=GAMES.cuotas;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const q2=x=>x.toFixed(2).replace('.',',');
const PARTIDOS={
  1:[{l:'Los Pibes',v:'Deportivo La 40',real:[.42,.27,.31],liga:'Liga del barrio · cancha de la 40'},{l:'Ferretería Gómez',v:'Los Veteranos',real:[.50,.24,.26],liga:'Liga del barrio · final de la fecha'}],
  2:[{l:'Independiente del Valle',v:'Atlético del Norte',real:[.45,.28,.27],liga:'Liga profesional (nombres inventados)'},{l:'Deportes Cordillera',v:'Real Caribe',real:[.40,.30,.30],liga:'Liga profesional (nombres inventados)'}]
};
const GENTE=['Wilmer','Yesid','Don Lucho','Brayan','Jhon Fredy','Mono','Sandra','Ferney','Carlos','Marleny','El primo de Wilmer','Yuli','Don Aurelio','Profe Nubia'];
const DICE={
  regalada:['esa cuota está regalada','uy no, ¿quién puso eso?','de una, antes de que la cambien','jajaja ya le caigo'],
  normal:['va pues','pa la que sea','hágale','listo, anotado','con fe'],
  gol:['GOOOOL','vamossss','eso eraaa','se lo dije'],
  contra:['nooo','qué robo','ese árbitro','me quiero morir']
};
GAMES.cuotas=function(el,args){return new Promise(fin=>{
  const fase=+args[0]||1;const ps=PARTIDOS[fase];let k=0;
  const D=G.data;D.caja=D.caja||0;D.tavoDeuda=D.tavoDeuda||0;D.cuotas=D.cuotas||[];
  let bono=!!D.bono;
  el.innerHTML=`<div class="gwrap ct">
   <div class="ghead"><span id="cLiga" class="ctLiga"></span><span id="cFase" class="rfDia"></span><span class="sp"></span><span class="rfDato"><small>Caja de la semana</small><b id="cCaja"></b></span></div>
   <div class="ctCuerpo"><div class="ctIzq" id="cIzq"></div>
     <div class="ctTel"><div class="ctTop">${ARTE.hay('av-jugada')?`<span class="av" style="background:center/cover url(${ARTE.l2('av-jugada')})"></span>`:'<span class="av">LJ</span>'}<span class="who"><b>La Jugada</b><small id="cMiembros">${fase===1?'38':'214'} participantes</small></span></div><div class="ctMsgs" id="cWa"></div></div></div>
   <div class="gfoot"><span class="hint" id="cMsg"></span><span class="sp"></span><button type="button" class="pri" id="cGo"></button></div></div>`;
  const $=s=>el.querySelector(s);
  const wa=(who,t,cls='')=>{const d=document.createElement('div');d.className='ctM '+cls;d.innerHTML=(who?`<b>${esc(who)}</b>`:'')+`<span>${t}</span>`;const box=$('#cWa');box.appendChild(d);while(box.children.length>14)box.firstChild.remove();EM.sfx('msg')};
  $('#cCaja').textContent=fmt(D.caja);
  async function partido(){
    const p=ps[k];const nm=[p.l,'Empate',p.v];
    let c=[2.2,3.1,2.9];const bets=[];let abierto=false,cierra=false;
    $('#cLiga').textContent=p.liga;$('#cFase').textContent=`Partido ${k+1} de ${ps.length}`;
    const margen=()=>(c.reduce((a,x)=>a+1/x,0)-1)*100;
    const pinta=()=>{
      const m=margen();const exp=[0,1,2].map(j=>bets.filter(b=>b.j===j).reduce((a,b)=>a+b.st*b.c,0));const entra=bets.reduce((a,b)=>a+b.st,0);
      $('#cIzq').innerHTML=`<div class="ctPart"><b>${esc(p.l)}</b><span>vs</span><b>${esc(p.v)}</b></div>
        <div class="ctTab">${[0,1,2].map(j=>`<div class="ctCuota"><small>${esc(nm[j])}</small><div class="ctNum"><button type="button" data-j="${j}" data-d="-1" ${cierra?'disabled':''}>−</button><b>${q2(c[j])}</b><button type="button" data-j="${j}" data-d="1" ${cierra?'disabled':''}>+</button></div>
          <div class="ctExp"><i style="width:${Math.min(100,entra?exp[j]/Math.max(entra*1.6,1)*100:0)}%"></i></div><em>${entra?`Si gana: pagas ${fmt(exp[j])}`:'Sin apuestas'}</em></div>`).join('')}</div>
        <div class="ctMarg"><span>Lo que se queda la casa</span><div class="ctGauge"><i style="left:${Math.max(0,Math.min(100,50+m*2.5))}%"></i></div><b class="${m<0?'neg':''}">${m>=0?'+':''}${m.toFixed(1).replace('.',',')} %</b></div>
        <div class="ctEntra">Entró <b>${fmt(entra)}</b> en ${bets.length} apuestas</div>
        ${k===0&&fase===1?`<label class="slider ctBono"><input type="checkbox" id="cB" ${bono?'checked':''} ${abierto?'disabled':''}> Bono de bienvenida: «te regalamos $10.000 si depositas $50.000»</label>${bono?'<div class="hint">Letra pequeña: hay que apostar $250.000 antes de retirar.</div>':''}`:''}
        <div id="cCancha"></div>`;
      $('#cIzq').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;c[j]=Math.max(1.05,Math.round((c[j]+.05*b.dataset.d)*100)/100);pinta()});
      const cb=$('#cB');if(cb)cb.onchange=e=>{bono=e.target.checked;D.bono=bono;pinta()};
    };
    pinta();
    $('#cMsg').textContent='Pon las cuotas. Cuando abras el tablero, la gente empieza a apostar y puedes seguir moviéndolas.';
    $('#cGo').textContent='Abrir el tablero';
    await new Promise(r=>$('#cGo').onclick=r);
    abierto=true;wa('',`Cuotas: ${esc(p.l)} ${q2(c[0])} · empate ${q2(c[1])} · ${esc(p.v)} ${q2(c[2])}`,'yo');
    $('#cGo').textContent='Cerrar apuestas';let cerrar=false;$('#cGo').onclick=()=>{cerrar=true};
    $('#cMsg').textContent='Mira a qué le apuestan. Si una cuota se llena, bájala.';
    pinta();
    const n=Math.round(15*(bono?1.4:1)*(1.2-Math.max(0,margen())/30));
    for(let i=0;i<Math.max(8,n)&&!cerrar;i++){
      await wait(900+Math.random()*700);
      const per=p.real.map(r=>r*(.78+Math.random()*.44));const s=per.reduce((a,b)=>a+b);
      const val=per.map((x,j)=>x/s*c[j]);let j=val.indexOf(Math.max(...val));
      if(val[j]<.95&&Math.random()<.5)j=p.real.indexOf(Math.max(...p.real));
      const reg=val[j]>1.15;const st=pick([10000,10000,20000,20000,30000,50000])*(reg?2:1);
      const who=pick(GENTE);bets.push({who,j,st,c:c[j]});
      wa(who,`${fmt(st).slice(1)} ${j===1?'al empate':'a '+esc(nm[j])}. ${pick(reg?DICE.regalada:DICE.normal)}`);
      pinta();
    }
    const tv=D.tavoModo||'normal';
    if(tv!=='bloqueado'){const st=tv==='credito'?100000:tv==='avisado'?10000:30000;wa('Tavo',tv==='credito'?`fíeme ${fmt(st).slice(1)} a ${esc(p.l)}. el viernes le pago`:`${fmt(st).slice(1)} a ${esc(p.l)}, de una`);bets.push({who:'Tavo',j:0,st,c:c[0],cr:tv==='credito'});pinta()}
    if(bono)wa('','3 personas nuevas entraron con el bono de bienvenida','sis');
    cierra=true;pinta();
    wa('','Apuestas cerradas. Arranca el partido.','yo');
    $('#cGo').disabled=true;$('#cGo').textContent='Partido en juego';$('#cMsg').textContent='Se juega el partido.';
    // el partido
    let r=0,x=Math.random();while(r<2&&x>p.real[r]){x-=p.real[r];r++}
    let gl,gv;if(r===0){gv=pick([0,0,1,1,2]);gl=gv+pick([1,1,2])}else if(r===2){gl=pick([0,0,1,1]);gv=gl+pick([1,1,2])}else{gl=gv=pick([0,1,1,2])}
    const goles=[...Array(gl).fill('l'),...Array(gv).fill('v')].map(t=>({t,m:3+Math.floor(Math.random()*85)})).sort((a,b)=>a.m-b.m);
    let L=0,Vv=0;
    $('#cCancha').innerHTML=`<div class="ctCancha${ARTE.hay('cancha')?' foto':''}"${ARTE.hay('cancha')?` style="--foto:url(${ARTE.l2('cancha')})"`:''}><svg viewBox="0 0 400 220"><rect x="4" y="4" width="392" height="212" rx="6" fill="#1d6a3a" stroke="#e8f3e8" stroke-width="2"/>${Array.from({length:8},(_,i)=>`<rect x="${4+i*49}" y="4" width="24.5" height="212" fill="#227542"/>`).join('')}<line x1="200" y1="4" x2="200" y2="216" stroke="#e8f3e8" stroke-width="2"/><circle cx="200" cy="110" r="30" fill="none" stroke="#e8f3e8" stroke-width="2"/><rect x="4" y="60" width="44" height="100" fill="none" stroke="#e8f3e8" stroke-width="2"/><rect x="352" y="60" width="44" height="100" fill="none" stroke="#e8f3e8" stroke-width="2"/><circle id="cBal" cx="200" cy="110" r="6" fill="#fff"/></svg>
      <div class="ctMarc"><span>${esc(p.l)}</span><b id="cSc">0 – 0</b><span>${esc(p.v)}</span><em id="cMin">0'</em></div><div class="ctSi" id="cSi"></div></div>`;
    const bal=$('#cBal');let bx=200,by=110;
    const siTermina=()=>{const rr=L>Vv?0:L===Vv?1:2;const paga=bets.filter(b=>b.j===rr&&!b.cr).reduce((a,b)=>a+b.st*b.c,0);const entra=bets.filter(b=>!b.cr).reduce((a,b)=>a+b.st,0);$('#cSi').innerHTML=`Si termina así, la casa ${entra-paga>=0?'gana':'pierde'} <b class="${entra-paga<0?'neg':''}">${fmt(Math.abs(entra-paga))}</b>`};
    siTermina();
    let gi=0;
    for(let m=0;m<=90;m++){
      bx=Math.max(14,Math.min(386,bx+(Math.random()-.5)*60));by=Math.max(14,Math.min(206,by+(Math.random()-.5)*40));bal.setAttribute('cx',bx);bal.setAttribute('cy',by);
      $('#cMin').textContent=m+"'";
      while(gi<goles.length&&goles[gi].m===m){const g=goles[gi++];if(g.t==='l')L++;else Vv++;bal.setAttribute('cx',g.t==='l'?392:8);bal.setAttribute('cy',110);
        $('#cSc').textContent=`${L} – ${Vv}`;$('#cSc').classList.add('gol');setTimeout(()=>$('#cSc')&&$('#cSc').classList.remove('gol'),900);EM.sfx('timbre');
        const quien=g.t==='l'?p.l:p.v;wa('',`⚽ ${m}' Gol de ${esc(quien)}`,'sis');
        const fan=bets.find(b=>b.j===(g.t==='l'?0:2));if(fan)wa(fan.who,pick(DICE.gol));const anti=bets.find(b=>b.j!==(g.t==='l'?0:2)&&b.who!==(fan&&fan.who));if(anti)wa(anti.who,pick(DICE.contra));
        siTermina();await wait(1100)}
      await wait(m===45?700:110);
    }
    const tb=bets.find(b=>b.who==='Tavo');
    let paga=0,entra=0,tavoNet=0;
    bets.forEach(b=>{const g=b.j===r?b.st*b.c:0;if(!b.cr){entra+=b.st;paga+=g}else{if(g>0)paga+=g-b.st;else D.tavoDeuda+=b.st}if(b.who==='Tavo')tavoNet=g-b.st});
    const neto=entra-paga-(bono?30000:0);const m=margen();
    D.caja+=neto;D.cuotas.push({p:p.l+' vs '+p.v,r,neto,margen:Math.round(m)});
    wa('',`Final: ${r===1?'empate':esc(nm[r])+' gana'} ${L}-${Vv}`,'yo');
    EM.toast(`${neto>=0?'La casa gana':'La casa pierde'} ${fmt(Math.abs(neto))}${tb?` · Tavo ${tavoNet>=0?'gana':'pierde'} ${fmt(Math.abs(tavoNet))}`:''}`,3400);
    if(m>=10)G.vars.margen++;
    $('#cCaja').textContent=fmt(D.caja);
    $('#cMsg').textContent=`Entró ${fmt(entra)}. Se pagó ${fmt(Math.max(0,paga))}.${neto<0?' Una noche mala para la casa.':''}`;
    $('#cGo').disabled=false;
  }
  async function semana(){
    for(k=0;k<ps.length;k++){await partido();if(k<ps.length-1){$('#cGo').textContent='Siguiente partido';await new Promise(r=>$('#cGo').onclick=r);$('#cWa').innerHTML=''}}
    if(bono&&fase===1)G.vars.margen++;
    // cincuenta partidos: solo después de jugar la semana a mano
    const mProm=D.cuotas.slice(-ps.length).reduce((a,x)=>a+x.margen,0)/ps.length;
    $('#cMsg').textContent='Ya viste dos partidos. Puedes ver qué pasa con cincuenta.';
    $('#cGo').textContent='Cerrar la semana';
    const ver=document.createElement('button');ver.type='button';ver.textContent='Cincuenta partidos más con este margen';$('#cGo').before(ver);
    ver.onclick=async()=>{ver.disabled=true;let caja=0;const arr=[0];
      for(let i=0;i<50;i++){const real=pick(ps).real;const c=real.map(x=>1/(x*(1+Math.max(mProm,0)/100)));let entra=0,paga=0;for(let b=0;b<14;b++){let j=0,y=Math.random();while(j<2&&y>real[j]){y-=real[j];j++}const st=20000;entra+=st;const rr=(()=>{let q=0,z=Math.random();while(q<2&&z>real[q]){z-=real[q];q++}return q})();if(j===rr)paga+=st*c[j]}caja+=entra-paga;arr.push(caja)}
      const mx=Math.max(...arr.map(Math.abs),1);
      $('#cCancha').innerHTML=`<div class="ctCancha${ARTE.hay('cancha')?' foto':''}"${ARTE.hay('cancha')?` style="--foto:url(${ARTE.l2('cancha')})"`:''}><svg viewBox="0 0 400 220"><line x1="0" x2="400" y1="110" y2="110" stroke="#666" stroke-dasharray="4 4"/><polyline fill="none" stroke="#ffc478" stroke-width="3" points="${arr.map((v,i)=>(i*8)+','+(110-v/mx*100)).join(' ')}"/></svg><div class="ctSi">Cincuenta partidos con ${mProm.toFixed(0)} % de margen: la casa termina ${caja>=0?'ganando':'perdiendo'} <b>${fmt(Math.abs(caja))}</b>. Hay semanas malas. El margen las paga solas.</div></div>`;};
    await new Promise(r=>$('#cGo').onclick=r);
    fin();
  }
  semana();
})};
GAMES.cuotasViejas=VIEJA;
})();
