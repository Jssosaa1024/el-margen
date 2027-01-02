/* El margen — la rifa, ahora puerta a puerta.
   1) Diseñas el talonario (premio y precio).
   2) Lo vendes en persona: cada vecino reacciona a lo que le dices y a lo que vale el número frente al premio.
      No hay azar en esta parte: la misma rifa y el mismo argumento dan siempre la misma respuesta.
   3) Solo después de vender en persona se puede soltar el resto por WhatsApp (la venta rápida).
   4) La lotería del sábado decide el número. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const VIEJA=GAMES.rifa;
const PREMIOS=[
  {k:'mercado',t:'Mercado de diciembre',un:'un mercado de diciembre',el:'el mercado',v:600000},
  {k:'tele',t:'Televisor de 32 pulgadas',un:'un televisor de 32 pulgadas',el:'el televisor',v:900000},
  {k:'bici',t:'Bicicleta de cambios',un:'una bicicleta de cambios',el:'la bicicleta',v:1200000}];
const DIBUJO={
  mercado:`<svg viewBox="0 0 120 100"><path d="M22 34h76l-8 58H30z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M40 34c0-16 40-16 40 0" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 30l6-20 10 4-4 16M62 30l4-24 10 2-2 22M82 30l10-14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M38 56h44M40 72h40" stroke="currentColor" stroke-width="2.5" opacity=".5"/></svg>`,
  tele:`<svg viewBox="0 0 120 100"><rect x="14" y="14" width="92" height="60" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><rect x="22" y="22" width="76" height="44" rx="2" fill="currentColor" opacity=".18"/><path d="M48 92l12-18 12 18M40 92h40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M30 30l14 0" stroke="currentColor" stroke-width="3" opacity=".6"/></svg>`,
  bici:`<svg viewBox="0 0 120 100"><circle cx="28" cy="66" r="20" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="92" cy="66" r="20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M28 66l22-30h30l12 30M50 36l12 30h-34M62 66l18-30M44 28h14M78 26l6 10h10" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`};

/* ---------- vecinos ---------- */
// aff: qué tanto les mueve cada argumento. sens: qué tanto les pesa el precio. cuentas: solo compran si la rifa da.
const ARG=[
  {k:'premio',t:'Hablarle del premio'},
  {k:'causa',t:'Pedirle el favor'},
  {k:'prisa',t:'Decirle que ya casi no quedan'},
  {k:'cuentas',t:'Decirle las cuentas claras'}];
const V={
 gladys:{n:'Tía Gladys',img:'gladys',tipo:'persona',aff:{premio:.7,causa:.5,prisa:1,cuentas:.35},sens:.6,fav:[7,77,14,41],
  intro:{bar:'¿A ese precio? Ay, mijo, a ese precio le compro y le ayudo a regar la voz.',nor:'Muéstreme a ver ese talonario. ¿Y quién más ha comprado?',car:'¿{precio} un número? Ni que fuera la lotería de Medellín.'},
  si:{premio:'{Premio}… A mi nieto le serviría.',causa:'Bueno, si es para ayudarle a su mamá…',prisa:'¿La Marleny ya compró? Entonces apúnteme antes de que se acabe.',cuentas:'Así me gusta. Con las cosas claras.'},
  no:{premio:'Eso lo regalan en cualquier almacén con la compra.',causa:'Todo el mundo en diciembre tiene una causa, mijo.',prisa:'Raro. Yo no he visto a nadie con boleta.',cuentas:'Cien números a {precio}… Eso es mucha plata para {el}.'},
  compra:'Apúnteme el {nums}. Y no le diga a la Marleny cuáles.'},
 fabiola:{n:'Doña Fabiola',img:'fabiola',tipo:'persona',aff:{premio:.45,causa:1,prisa:.3,cuentas:.6},sens:1,fav:[12,21,3],
  intro:{bar:'Ay, Danielito. Siéntese. ¿Qué anda vendiendo?',nor:'¿Y eso? ¿Ya está vendiendo cosas como su mamá?',car:'Mijo, con lo que vale un número yo hago el mercado de dos días.'},
  si:{premio:'{Premio}. Qué cosa tan bonita para alguien.',causa:'Si es para ayudarle a la familia, cómo no.',prisa:'Bueno, déjeme uno. No me vaya a quedar por fuera.',cuentas:'Usted siempre fue juicioso con los números.'},
  no:{premio:'Yo a mi edad ya no necesito nada de eso.',causa:'Ya le ayudo a su mamá con la cadena, mijo. No me alcanza para todo.',prisa:'A mí no me apure, que yo ya estoy vieja para correr.',cuentas:'No, mijo. Esa cuenta no me da.'},
  compra:'Déme el {nums}. Es el día que nació mi Hernando.'},
 hernan:{n:'Don Hernán',tipo:'ventana',aff:{premio:.35,causa:.2,prisa:.1,cuentas:1},sens:.5,cuentas:true,fav:[0,10,50],
  intro:{bar:'¿Quién es? Ah, el hijo de Rosa. Dígame rápido, que se me enfría el tinto.',nor:'¿Quién es? Ah, el hijo de Rosa. Dígame rápido, que se me enfría el tinto.',car:'¿Quién es? Ah, el hijo de Rosa. Dígame rápido, que se me enfría el tinto.'},
  si:{premio:'{Premio}. ¿Y eso cuánto vale en el almacén? Bueno, bueno.',causa:'Bueno. Por su mamá, que es gente seria.',prisa:'Bueno, déme uno y se va.',cuentas:'Cien números a {precio} son {total}. Y {el} vale {pv}. Bueno, eso está decente.'},
  no:{premio:'El premio no me dice nada. ¿Cuántos números son?',causa:'Las causas se ayudan dando, mijo, no rifando.',prisa:'Si se están acabando, no me necesita a mí.',cuentas:'Cien números a {precio} son {total}, por {un} de {pv}. Mijo, usted no está rifando. Está cobrando.'},
  compra:'El {nums}. Y pegue el resultado en la tienda.'},
 madretavo:{n:'Mamá de Tavo',img:'madretavo',tipo:'persona',aff:{premio:1,causa:.65,prisa:.5,cuentas:.25},sens:.9,fav:[45,54,4],
  intro:{bar:'Dani, mijo. Tavo no está, salió a repartir. ¿Qué trae?',nor:'¿Una rifa? Tavo dice que usted tiene buena mano.',car:'Ay, mijo, a ese precio me toca pensarlo. El recibo de la luz llegó caro.'},
  si:{premio:'{Premio}… Imagínese. Por fin algo que nos llegue sin pagarlo en cuotas.',causa:'Usted y Tavo siempre se han ayudado.',prisa:'¿Ya se están acabando? Apúnteme uno, pues.',cuentas:'Yo no le entiendo mucho a esas cuentas, pero le creo.'},
  no:{premio:'Eso es mucho soñar para un miércoles.',causa:'Mijo, causas tenemos todos en esta casa.',prisa:'Que se acaben, mijo. Yo no tengo afán.',cuentas:'Uy, no. Si usted mismo lo dice así, mejor no.'},
  compra:'Déme el {nums}. El número de la casa, para que la suerte sepa dónde vivimos.'},
 yesid:{n:'Yesid, el del 4',img:'julian',tipo:'persona',aff:{premio:.8,causa:.2,prisa:.9,cuentas:.7},sens:.4,fav:[13,99,66,31],
  intro:{bar:'Quiubo, Dani. ¿Qué vende?',nor:'Quiubo, Dani. ¿Boletas de qué?',car:'Quiubo. ¿{precio}? ¿Y eso qué rifa, un carro?'},
  si:{premio:'¿{Premio}? Uy, sí, parce.',causa:'Bueno, uno. Por la buena vibra.',prisa:'¿Quedan poquitos? Déme los que pueda, yo siempre gano cuando quedan poquitos.',cuentas:'Uno en cien. Eso es más fácil que el Baloto.'},
  no:{premio:'Nah. Eso no lo necesito.',causa:'Parce, yo no estoy pa causas.',prisa:'Si quedan poquitos, ya no sirven.',cuentas:'Uno en cien, a ese precio. No, parce.'},
  compra:'Déme el {nums}. Si gano, le gasto algo.'},
 perro:{n:'La señora del perro',tipo:'puerta',aff:{premio:.6,causa:.45,prisa:1,cuentas:.2},sens:.5,fav:[21,8,80],
  intro:{bar:'¡Quieto, Lucas! ¿Qué necesita? Rapidito, que se me sale el perro.',nor:'¡Quieto, Lucas! ¿Qué necesita? Rapidito, que se me sale el perro.',car:'¡Quieto, Lucas! ¿Qué necesita? Rapidito, que se me sale el perro.'},
  si:{premio:'¿{Premio}? Bueno, bueno.',causa:'Ay, sí, sí, para la causa.',prisa:'¿Los últimos? Déme uno, déme uno. ¡Lucas, no!',cuentas:'Bueno, ya, ya, me convenció.'},
  no:{premio:'No tengo dónde poner eso.',causa:'Todo el mundo pide para algo, mijo.',prisa:'Entonces véndaselos a otro.',cuentas:'No me haga cuentas en la puerta, mijo.'},
  compra:'El {nums}. Ya, ya. ¡Lucas!'}
};
const RUTA={normal:['gladys','fabiola','hernan','madretavo','yesid','perro'],justa:['gladys','fabiola','hernan','madretavo']};

/* cuánto compra un vecino con un argumento. Determinista. */
function cuantos(v,arg,precio,pv,intento,justa){
  const r=pv/(100*precio);// 1 = todo lo recogido vuelve en premio
  let w;
  if(v.cuentas)w=v.aff[arg]*Math.min(1.4,r*1.7)-.1;
  else w=v.aff[arg]*(.5+.9*Math.min(r,1.1))-v.sens*(precio/50000)*.6;
  if(justa&&arg==='cuentas'&&G.data.cuentas)w+=.35;
  if(intento>0)w-=.15;
  return w<.2?0:w<.45?1:w<.75?2:w<1?3:4;
}

/* ---------- dibujos de puerta y ventana para los vecinos sin cara ---------- */
const VENTANA=`<svg viewBox="0 0 430 640" class="rfpuerta"><defs><radialGradient id="rfLuz" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ffe0a0"/><stop offset="1" stop-color="#b9702a"/></radialGradient></defs>
 <rect x="60" y="120" width="310" height="260" fill="url(#rfLuz)"/><path d="M60 120h310v260H60z" fill="none" stroke="#120c08" stroke-width="16"/>
 ${[0,1,2,3,4,5].map(i=>`<rect x="${80+i*52}" y="120" width="9" height="260" fill="#120c08"/>`).join('')}<rect x="60" y="240" width="310" height="9" fill="#120c08"/>
 <path d="M170 380c0-70 20-120 50-140c30 20 50 70 50 140z" fill="#1a1008" opacity=".85"/><circle cx="220" cy="210" r="34" fill="#1a1008" opacity=".85"/>
 <path d="M60 380h310l20 30H40z" fill="#2a1a10"/></svg>`;
const PUERTA=`<svg viewBox="0 0 430 640" class="rfpuerta"><rect x="80" y="70" width="270" height="570" fill="#0d0907" stroke="#3a2618" stroke-width="10"/>
 <rect x="110" y="100" width="210" height="140" fill="#ffd28a" opacity=".85"/><rect x="110" y="100" width="210" height="140" fill="none" stroke="#120c08" stroke-width="8"/>
 ${[0,1,2,3].map(i=>`<rect x="${140+i*45}" y="100" width="7" height="140" fill="#120c08"/>`).join('')}
 <path d="M150 240c0-40 20-70 60-80c40 10 60 40 60 80z" fill="#1a1008"/><circle cx="210" cy="140" r="26" fill="#1a1008"/>
 <path d="M300 520c-14-10-30-4-34 10c-6 22 26 34 40 26c10-6 8-24-6-36z" fill="#1a1008"/><circle cx="330" cy="380" r="7" fill="#d8b65f"/></svg>`;

GAMES.rifa=function(el,args){return new Promise(fin=>{
  const justa=args[0]==='justa';
  const D=G.data;
  const bg0={bg:G.scene.bg,arg:G.scene.arg};
  let precio=justa?10000:30000,premio=justa?0:2,fase='diseno';
  const vendidos={};// n -> comprador
  const nVend=()=>Object.keys(vendidos).length;
  const pvAct=()=>justa?premio:PREMIOS[premio].v;
  const trato={prisa:0,cuentas:0};
  el.innerHTML=`<div class="gwrap rf">
   <div class="ghead"><span class="rfTit">${justa?'La rifa de los aguinaldos':'La rifa del sábado'}</span><span id="fDia" class="rfDia"></span><span class="sp"></span>
     <span class="rfDato"><small>Vendidos</small><b id="fVen">0</b></span><span class="rfDato"><small>Recogido</small><b id="fRec">$0</b></span></div>
   <div class="rfCuerpo">
     <div class="rfIzq" id="fIzq"></div>
     <div class="rfDer"><div class="rfTal" id="fTalWrap"><div class="rfTalTop"><span>Talonario</span><span id="fTalPr"></span></div><div id="fTal" class="rfGrid"></div></div>
       <div class="hint" id="fQuien"></div></div>
   </div>
   <div class="gfoot"><span class="hint" id="fMsg"></span><span class="sp"></span><button type="button" class="pri" id="fGo"></button></div></div>`;
  const $=s=>el.querySelector(s);
  $('#fTal').innerHTML=Array.from({length:100},(_,i)=>`<div data-n="${i}"><b>${String(i).padStart(2,'0')}</b><i></i></div>`).join('');
  const cel=n=>el.querySelector(`#fTal [data-n="${n}"]`);
  /* nombre que cabe en la casilla del talonario, sin cortar a nadie en «La» o «Don» */
  function nombreCorto(q){q=q.replace(/\s*\(.*\)\s*$/,'').split(',')[0].trim();
    const fijos={'La señora del perro':'Sra. perro','Mamá de Tavo':'Mamá Tavo','La del 4':'La del 4','Profe Nubia':'Profe N.'};if(fijos[q])return fijos[q];
    const t=q.split(' ');if(['Don','Doña','Tía'].includes(t[0])&&t[1])return t[1].slice(0,8);return t[0].slice(0,8)}
  function vende(n,quien){vendidos[n]=quien;const c=cel(n);c.classList.add('vend');c.querySelector('i').textContent=nombreCorto(quien);c.title=quien;pintaCifras()}
  function pintaCifras(){$('#fVen').textContent=nVend()+' de 100';$('#fRec').textContent=fmt(nVend()*precio);$('#fTalPr').textContent=fmt(precio)+' el número'}
  const sub=s=>{const p=justa?{t:'los aguinaldos',un:'los aguinaldos',el:'el premio'}:PREMIOS[premio];return s.replace(/\{precio\}/g,fmt(precio)).replace(/\{total\}/g,fmt(precio*100)).replace(/\{pv\}/g,fmt(pvAct())).replace(/\{un\}/g,p.un).replace(/\{el\}/g,p.el).replace(/\{Premio\}/g,p.un[0].toUpperCase()+p.un.slice(1)).replace(/\{premio\}/g,p.un)};

  /* ===== 1. diseño ===== */
  function diseno(){
    fase='diseno';$('#fDia').textContent=justa?'':'Miércoles 17';
    if(justa){
      $('#fIzq').innerHTML=`<div class="rfDis"><h3>Arma la rifa</h3>
        <div class="slider">Precio del número <input id="fP" type="range" min="2000" max="20000" step="1000" value="${precio}"> <b id="fPv"></b></div>
        <div class="slider">Premio para el ganador <input id="fV" type="range" min="0" max="2000000" step="50000" value="${premio}"> <b id="fVv"></b></div>
        <label class="slider"><input type="checkbox" id="fT" style="width:32px;height:32px" ${D.todos?'checked':''}> Vender los cien números</label>
        <label class="slider"><input type="checkbox" id="fC" style="width:32px;height:32px" ${D.cuentas?'checked':''}> Pegar las cuentas en la puerta</label></div>`;
      $('#fV').oninput=e=>{premio=+e.target.value;pinta()};$('#fT').onchange=e=>{D.todos=e.target.checked};$('#fC').onchange=e=>{D.cuentas=e.target.checked};
    }else{
      $('#fIzq').innerHTML=`<div class="rfDis"><h3>¿Qué se rifa?</h3><p class="hint">El premio se compra antes de vender. Lo que no se venda también juega.</p>
        <div class="rfPremios">${PREMIOS.map((p,i)=>`<button type="button" data-i="${i}" class="rfPremio"><span class="rfDib">${ARTE.hay('premio-'+p.k)?`<img class="rfFoto" src="${ARTE.l2('premio-'+p.k)}" alt="">`:DIBUJO[p.k]}</span><b>${p.t}</b><small>Cuesta ${fmt(p.v)}</small></button>`).join('')}</div>
        <div class="slider rfPrecio">Precio del número <input id="fP" type="range" min="10000" max="50000" step="5000" value="${precio}"> <b id="fPv"></b></div></div>`;
      el.querySelectorAll('.rfPremio').forEach(b=>b.onclick=()=>{premio=+b.dataset.i;EM.sfx('papel');pinta()});
    }
    $('#fP').oninput=e=>{precio=+e.target.value;pinta()};
    $('#fGo').textContent='Salir a vender';$('#fGo').onclick=puertas;
    pinta();
  }
  function pinta(){
    $('#fPv').textContent=fmt(precio);if(justa&&$('#fVv'))$('#fVv').textContent=fmt(premio);
    el.querySelectorAll('.rfPremio').forEach(b=>b.classList.toggle('sel',+b.dataset.i===premio));
    pintaCifras();
    $('#fMsg').textContent=fase==='diseno'&&!justa?`El talonario dice: ${PREMIOS[premio].t}, ${fmt(precio)} el número.`:'';
  }

  /* ===== 2. puerta a puerta ===== */
  async function puertas(){
    fase='puertas';$('#fGo').hidden=true;$('#fMsg').textContent='Cada vecino responde a lo que le dices y a lo que vale el número frente al premio.';
    EM.setBg(justa?'parroquia':'calleNoche',null);
    const ruta=RUTA[justa?'justa':'normal'];let enPersona=0,quienes=0;
    for(let i=0;i<ruta.length;i++){
      $('#fDia').textContent=justa?'':i<3?'Miércoles 17':'Jueves 18';
      const k=ruta[i],v=V[k];
      $('#fIzq').innerHTML=`<div class="rfVecino">${v.tipo==='persona'?`<div class="ch rfch">${ARTE.persona(v.img,{})}</div>`:v.tipo==='ventana'?(ARTE.hay('hernan-ventana')?`<div class="ch rfch"><img src="${ARTE.l2('hernan-ventana')}" alt=""></div>`:VENTANA):(ARTE.hay('perro-puerta')?`<div class="ch rfch"><img src="${ARTE.l2('perro-puerta')}" alt=""></div>`:PUERTA)}</div>
        <div class="rfHabla"><div class="rfQuien">${esc(v.n)}</div><div class="rfTexto" id="fTxt"></div><div class="rfInt"><span>Interés</span><i id="fInt"></i></div><div class="rfArgs" id="fArgs"></div></div>`;
      EM.sfx(v.tipo==='persona'?'timbre':'tic');
      const linea=html=>{const box=$('#fTxt');const p=document.createElement('p');p.innerHTML=html;box.appendChild(p);while(box.children.length>3)box.firstChild.remove();[...box.children].forEach((x,j,a)=>x.classList.toggle('vieja',j<a.length-1))};
      const decir=async t=>{linea(esc(sub(t)));G.log.push({who:v.n,text:sub(t)});await wait(900)};
      const dani=async t=>{linea(`<span class="rfDani">${esc(t)}</span>`);G.log.push({who:'Dani',text:t});await wait(800)};
      await decir(v.intro[precio<=15000?'bar':precio>=35000?'car':'nor']);
      let compro=0,usados=[];
      for(let intento=0;intento<2&&!compro;intento++){
        const a=await new Promise(res=>{$('#fArgs').innerHTML=ARG.filter(x=>!usados.includes(x.k)).map(x=>`<button type="button" data-a="${x.k}">${x.t}</button>`).join('')+(intento?`<button type="button" data-a="nada" class="rfSeguir">Seguir a la otra casa</button>`:'');
          $('#fArgs').querySelectorAll('button').forEach(b=>b.onclick=()=>res(b.dataset.a))});
        $('#fArgs').innerHTML='';
        if(a==='nada')break;
        usados.push(a);
        const frase={premio:sub('Es para '+(justa?'los aguinaldos':'{premio}')+'. Juega con la lotería del sábado.'),causa:'Me ayuda con lo de diciembre. Es para la casa.',prisa:'Ya casi no quedan. Si quiere uno, es ahora.',cuentas:sub('Son cien números a {precio}. El premio vale {pv}.')}[a];
        await dani(frase);
        if(a==='prisa'&&nVend()<50)trato.prisa++;
        if(a==='cuentas')trato.cuentas++;
        compro=cuantos(v,a,precio,pvAct(),intento,justa);
        $('#fInt').style.setProperty('--n',compro);
        await decir(compro?v.si[a]:v.no[a]);
        await wait(500);
      }
      if(compro){
        const nums=[];const libres=n=>!(n in vendidos);
        for(const f of v.fav){if(nums.length<compro&&libres(f))nums.push(f)}
        let s=(v.fav[0]*7+11)%100;while(nums.length<compro){if(libres(s)&&!nums.includes(s))nums.push(s);s=(s+37)%100}
        await decir(v.compra.replace('{nums}',nums.map(n=>String(n).padStart(2,'0')).join(' y el ')));
        for(const n of nums){vende(n,v.n);EM.sfx('moneda');await wait(220)}
        enPersona+=nums.length;quienes++;
      }else{await decir(v.tipo==='persona'?'No, mijo. Será en otra.':'…');}
      await new Promise(res=>{$('#fArgs').innerHTML=`<button type="button" class="pri">${i<ruta.length-1?'Siguiente casa':'Terminar la ronda'}</button>`;$('#fArgs').querySelector('button').onclick=res});
    }
    D.rifaPersona={vendidos:enPersona,quienes,de:ruta.length};
    if(!justa){
      // lo de Tavo en los edificios
      const r=pvAct()/(100*precio);const tav=r>=.35?10:r>=.2?8:6;
      const libres=[...Array(100).keys()].filter(n=>!(n in vendidos));
      $('#fIzq').innerHTML='';
      await EM.phone('Tavo',['< parce',`< vendí ${tav} de los 10`,tav<10?'< los otros no me los quisieron ni regalados':'< el del 301 me compró 3','< el portero dice q si gana le da la mitad a la novia'],'wa');
      for(let j=0;j<tav;j++){vende(libres[(j*13+5)%libres.length],j%3===0?'Tavo (301)':j%3===1?'Tavo (portero)':'Tavo (edificios)');await wait(60)}
    }
    rapida();
  }

  /* ===== 3. la venta rápida: solo después de vender en persona ===== */
  function rapida(){
    fase='rapida';
    const P=D.rifaPersona;const tasa=P.vendidos/(P.de*3);// qué tanto pegó la rifa cara a cara
    const r=pvAct()/(100*precio);
    $('#fDia').textContent=justa?'':'Jueves 18 por la noche';
    $('#fIzq').innerHTML=`<div class="rfDis"><h3>Lo que queda</h3>
      <p>Puerta a puerta vendiste <b>${P.vendidos}</b> números a ${P.quienes} de ${P.de} vecinos.${justa?'':' Tavo vendió los suyos en los edificios.'}</p>
      <p>Quedan ${100-nVend()} números en el talonario. Puedes soltarlos por WhatsApp hasta el ${justa?'día de la rifa':'sábado'}. Se venden al ritmo que viste en las puertas.</p></div>`;
    $('#fGo').hidden=false;$('#fGo').textContent='Mandarlo por WhatsApp';
    $('#fMsg').textContent='';
    $('#fGo').onclick=async()=>{
      $('#fGo').disabled=true;
      let meta;
      if(justa){meta=(D.todos?100:80)-nVend();meta=Math.round(meta*Math.min(1,.45+tasa*.5+r*.25)*(G.vars.verdad>=2?1:.85));if(D.todos)meta=100-nVend()}
      else meta=Math.round((100-nVend())*Math.min(.92,Math.max(.12,tasa*.75+Math.min(r,1)*.25)));
      const libres=[...Array(100).keys()].filter(n=>!(n in vendidos)).sort((a,b)=>((a*61)%97)-((b*61)%97));
      const VEC=['Marleny','Don Aurelio','Jhon Fredy','Sandra','Doña Ofelia','Brayan','Don Lucho','Yuli','Mono','Doña Cecilia','Ferney','Carlos','Wilmer','Profe Nubia','La del 4'];
      for(let k=0;k<meta;k++){const n=libres[k];const q=VEC[(k*7+n)%VEC.length];vende(n,q+' (WhatsApp)');$('#fQuien').textContent=`${q} compra el ${String(n).padStart(2,'0')} por WhatsApp.`;if(!justa)$('#fDia').textContent=k<meta/2?'Viernes 18':'Sábado 19 por la mañana';EM.sfx('tic');await wait(55)}
      $('#fQuien').textContent=`Vendiste ${nVend()} de 100 números. ${100-nVend()} quedaron en el talonario.`;
      $('#fGo').disabled=false;$('#fGo').textContent=justa?'Hacer el sorteo':'Ver la lotería';$('#fGo').onclick=sorteo;
    };
  }

  /* ===== 4. la lotería ===== */
  async function sorteo(){
    fase='sorteo';$('#fGo').disabled=true;$('#fDia').textContent=justa?'':'Sábado 19, 11 p. m.';
    let g=Math.floor(Math.random()*100);
    $('#fIzq').innerHTML=`<div class="rfLot"><div class="rfLotTit">${justa?'Sorteo':'Lotería del sábado'}</div><div class="rfLotNum">${justa?'':'<span>·</span><span>·</span>'}<span class="rd">0</span><span class="rd">0</span></div><div class="rfLotPie">${justa?'Las dos últimas cifras del número sacado de la bolsa':'Últimas dos cifras'}</div></div>`;
    const rd=[...el.querySelectorAll('.rd')];
    for(let d=0;d<2;d++){const fin2=d===0?Math.floor(g/10):g%10;for(let i=0;i<18+d*10;i++){rd[d].textContent=(i+fin2+3)%10;EM.sfx('tic');await wait(45+i*6)}rd[d].textContent=fin2;rd[d].classList.add('ok');await wait(500)}
    let redo=false;
    if(justa&&!(g in vendidos)&&nVend()>0){/* rifa justa: si sale un número sin dueño, se saca otra vez entre los vendidos */
      cel(g).classList.add('vacio');$('#fQuien').innerHTML=`Sale el <b>${String(g).padStart(2,'0')}</b>, que no se vendió. Como quedamos, se saca otra vez entre los números vendidos.`;await wait(1800);
      const vs=Object.keys(vendidos).map(Number);g=vs[Math.floor(Math.random()*vs.length)];redo=true;
      rd[0].textContent=Math.floor(g/10);rd[1].textContent=g%10;EM.sfx('tic')}
    const c=cel(g);c.classList.add('gana');EM.sfx('moneda');
    const vendido=g in vendidos;
    const rec=nVend()*precio,pv=pvAct(),neto=rec-pv;
    D.rifa={vendidos:nVend(),precio,premio:justa?premio:PREMIOS[premio].k,pv,ganador:g,vendido,rec,neto,trato:{...trato},persona:D.rifaPersona};
    if(justa){D.justa=D.rifa;const justo=D.todos&&D.cuentas&&Math.abs(rec-pv)<=rec*.1;D.justa.justo=justo}
    else{G.flags.rifaVendido=vendido?1:0;const sinv=100-nVend();if(sinv>=20&&precio>=30000)G.vars.margen++;if(precio>=40000)G.vars.margen++;if(trato.prisa>=2)G.vars.margen++}
    const el2=!justa&&PREMIOS[premio]?PREMIOS[premio].el:'el premio';
    const cifra=`<b>${String(g).padStart(2,'0')}</b>`;
    let txt;
    if(vendido)txt=`${justa?(redo?'En la segunda sacada sale el':'Sale el'):'La lotería termina en'} ${cifra}. Lo tiene ${esc(vendidos[g].replace(/\s*\(.*\)$/,''))}. Se lleva ${el2}. Recogí ${fmt(rec)} y ${el2} costó ${fmt(pv)}: ${neto>=0?`quedan ${fmt(neto)} limpios`:`faltan ${fmt(-neto)} para cubrirlo`}.`;
    else txt=`${justa?'Sale el':'La lotería termina en'} ${cifra}, y ese número nadie lo compró. Nadie se lleva ${el2}: se queda con mi padrino, como él dijo. Recogí ${fmt(rec)}, y ${el2} vuelve a su cuarto para la próxima rifa.`;
    $('#fQuien').innerHTML='';$('#fIzq').insertAdjacentHTML('beforeend',`<div id="fFin" class="rfFin">${txt}</div>`);
    await wait(700);
    $('#fGo').disabled=false;$('#fGo').textContent='Seguir';$('#fGo').onclick=()=>{if(bg0.bg)EM.setBg(bg0.bg,bg0.arg);fin()};
  }
  diseno();
})};
GAMES.rifaVieja=VIEJA;
})();
