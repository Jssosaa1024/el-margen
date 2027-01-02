/* El margen — el puesto de dados de la feria, con dados de verdad en 3D.
   1) Probar: tiras tú. Cada tiro prende su casilla en la cuadrícula de 6×6 y sube su barra.
      Tirar cien de una solo se abre después de tirar a mano.
   2) Armar el puesto: pintas qué paga cada suma, con lo que viste.
   3) La noche: los primeros clientes tiran uno por uno; después puedes acelerar el resto. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const VIEJO=GAMES.dados;
const COMB=s=>6-Math.abs(7-s);
const PREM=[{k:'nada',t:'Nada',c:0,col:'#3a2a2a'},{k:'pel',t:'Peluche',c:8000,col:'#d96aa0'},{k:'bot',t:'Botella',c:35000,col:'#5a8a3a'},{k:'rad',t:'Parlante',c:120000,col:'#2a6ad0'}];
const CLIENTES=['Un señor de sombrero','Una muchacha con un algodón de azúcar','Don Lucho','Dos pelados del colegio','La de las empanadas','Un policía de civil','Un abuelo con el nieto','Una pareja de novios','El de las argollas','Una señora con la cartera apretada','Un man en bicicleta','Yuli'];

/* ---------- escena 3D: tablero de triplex, vaso de cuero y dos dados ---------- */
function texCara(v){const [c,x]=EM.T3.lienzo(128,128);x.fillStyle='#f6f0e2';x.fillRect(0,0,128,128);
  const g=x.createRadialGradient(64,64,20,64,64,90);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(120,100,70,.25)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const P={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.24],[.73,.24],[.27,.5],[.73,.5],[.27,.76],[.73,.76]]}[v];
  for(const [a,b] of P){x.beginPath();x.arc(a*128,b*128,v===1?15:11,0,Math.PI*2);x.fillStyle=v===1?'#b3202b':'#1a1410';x.fill()}
  return c}
function cajaRedonda(THREE,s,r,seg){const g=new THREE.BoxGeometry(s,s,s,seg,seg,seg);const p=g.attributes.position,v=new THREE.Vector3(),h=s/2-r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=new THREE.Vector3(Math.max(-h,Math.min(h,v.x)),Math.max(-h,Math.min(h,v.y)),Math.max(-h,Math.min(h,v.z)));const d=v.clone().sub(c);if(d.lengthSq()>0)d.normalize().multiplyScalar(r);p.setXYZ(i,c.x+d.x,c.y+d.y,c.z+d.z)}
  g.computeVertexNormals();return g}
async function escena(THREE,host){
  const W=760,H=430;
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setClearColor(0x000000,0);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const ajusta=()=>{const st=document.getElementById('stage');const k=st?st.getBoundingClientRect().width/1280:1;R.setPixelRatio(Math.min(2,(devicePixelRatio||1)*Math.max(.5,k)));R.setSize(W,H,false)};ajusta();
  const cv=R.domElement;cv.style.cssText=`width:${W}px;height:${H}px;display:block;border-radius:16px`;host.appendChild(cv);
  const S=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(40,W/H,.05,50);cam.position.set(0,4.6,3.9);cam.lookAt(0,0,-.15);
  const T=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  S.add(new THREE.HemisphereLight('#7a6a9a','#1a0c06',.6));
  const foco=new THREE.SpotLight('#ffe2b0',55,14,.7,.5,1.5);foco.position.set(.5,5.5,1.5);foco.target.position.set(0,0,-.2);foco.castShadow=true;foco.shadow.mapSize.set(1024,1024);S.add(foco,foco.target);
  {const rel=new THREE.DirectionalLight('#ffd9b0',.9);rel.position.set(0,1.2,6);S.add(rel)} // luz de frente: sin franja negra en el borde
  [['#ff5cb8',-3,-1.8],['#5ce9ff',3,-1.8],['#ffd65a',0,-2.6]].forEach(([c,x,z])=>{const l=new THREE.PointLight(c,8,7,1.6);l.position.set(x,1.4,z);S.add(l)});
  // bombillos de colores de la feria
  for(let i=0;i<14;i++){const c=['#ff5a64','#ffd65a','#5ce9ff','#5cff9c','#ff5cb8'][i%5];const b=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:c}));b.position.set(-3.6+i*.55,2.3+Math.sin(i*.9)*.15,-2.2);S.add(b)}
  // tablero de triplex con bordes
  const [mc,mx]=EM.T3.lienzo(512,512);EM.T3.grano(mx,512,512,'#9a7650',20,120);
  const triplex=ARTE.hay('tex-madera')?T(ARTE.img2('tex-madera')):T(mc);triplex.wrapS=triplex.wrapT=THREE.RepeatWrapping;triplex.repeat.set(2,1);
  const matT=new THREE.MeshStandardMaterial({map:triplex,roughness:.8});
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(5,3),new THREE.MeshStandardMaterial({color:'#5a1a16',roughness:.95}));piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;S.add(piso);
  const pared=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.32,d),matT);m.position.set(x,.16,z);m.castShadow=m.receiveShadow=true;S.add(m)};
  pared(5.2,.12,0,1.56);pared(5.2,.12,0,-1.56);pared(.12,3.2,-2.56,0);pared(.12,3.2,2.56,0);
  const base=new THREE.Mesh(new THREE.BoxGeometry(6.4,.3,4.2),new THREE.MeshStandardMaterial({map:triplex,color:'#e0bf98',roughness:.8,emissive:'#2a1808',emissiveIntensity:.35}));base.position.y=-.16;base.receiveShadow=true;S.add(base);
  // vaso de cuero
  // vaso de cuero: pared por fuera y por dentro, fondo, borde enrollado y costura
  const [lc,lx]=EM.T3.lienzo(256,256);lx.fillStyle='#6a3d22';lx.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=Math.random();lx.fillStyle=v<.5?`rgba(30,14,6,${.12+v*.2})`:`rgba(160,110,70,${(v-.5)*.18})`;lx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}
  for(let i=0;i<40;i++){lx.strokeStyle=`rgba(25,10,4,${.15+Math.random()*.2})`;lx.lineWidth=1;lx.beginPath();const y=Math.random()*256;lx.moveTo(0,y);lx.bezierCurveTo(80,y+Math.random()*20-10,170,y+Math.random()*20-10,256,y+Math.random()*16-8);lx.stroke()}
  const cuero=ARTE.hay('tex-cuero')?T(ARTE.img2('tex-cuero')):T(lc);cuero.wrapS=cuero.wrapT=THREE.RepeatWrapping;cuero.repeat.set(3,1);
  const matV=new THREE.MeshStandardMaterial({map:cuero,color:'#d49a6a',roughness:.5,metalness:0,emissive:'#2a1206',emissiveIntensity:.4});
  const matIn=new THREE.MeshStandardMaterial({color:'#2a160c',roughness:.9,side:THREE.BackSide});
  const vaso=new THREE.Group();
  const afuera=new THREE.Mesh(new THREE.CylinderGeometry(.42,.34,.85,40,1,true),matV);afuera.castShadow=true;afuera.receiveShadow=true;vaso.add(afuera);
  const adentro=new THREE.Mesh(new THREE.CylinderGeometry(.39,.31,.83,40,1,true),matIn);adentro.position.y=.01;vaso.add(adentro);
  const fondo=new THREE.Mesh(new THREE.CircleGeometry(.34,40),matV);fondo.rotation.x=Math.PI/2;fondo.position.y=-.425;vaso.add(fondo);
  const fondoIn=new THREE.Mesh(new THREE.CircleGeometry(.31,40),matIn.clone());fondoIn.material.side=THREE.FrontSide;fondoIn.rotation.x=-Math.PI/2;fondoIn.position.y=-.4;vaso.add(fondoIn);
  const borde=new THREE.Mesh(new THREE.TorusGeometry(.405,.026,10,48),new THREE.MeshStandardMaterial({color:'#8a5532',roughness:.45}));borde.rotation.x=Math.PI/2;borde.position.y=.425;borde.castShadow=true;vaso.add(borde);
  const costura=new THREE.Mesh(new THREE.TorusGeometry(.36,.008,6,48),new THREE.MeshStandardMaterial({color:'#e8d2a8',roughness:.6}));costura.rotation.x=Math.PI/2;costura.position.y=-.3;vaso.add(costura);
  vaso.position.set(2.0,.44,1.05);S.add(vaso);
  // dados
  const mats=[3,4,1,6,2,5].map(v=>new THREE.MeshStandardMaterial({map:T(texCara(v)),roughness:.35}));
  const geo=cajaRedonda(THREE,.5,.08,6);
  const dados=[0,1].map(()=>{const d=new THREE.Mesh(geo,mats);d.castShadow=true;d.position.set(0,.25,0);S.add(d);return d});
  dados[0].position.set(-.4,.25,.2);dados[1].position.set(.35,.25,-.1);
  const NORM={3:[1,0,0],4:[-1,0,0],1:[0,1,0],6:[0,-1,0],2:[0,0,1],5:[0,0,-1]};
  const up=new THREE.Vector3(0,1,0);
  const qPara=v=>{const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...NORM[v]),up);const yaw=new THREE.Quaternion().setFromAxisAngle(up,Math.random()*Math.PI*2);return yaw.multiply(q)};
  dados[0].quaternion.copy(qPara(5));dados[1].quaternion.copy(qPara(2));
  let vivo=true;const anims=[];
  function cuadro(now){if(!vivo)return;for(let i=anims.length-1;i>=0;i--)if(anims[i](now)===false)anims.splice(i,1);R.render(S,cam);requestAnimationFrame(cuadro)}
  requestAnimationFrame(cuadro);
  function tirar(a,b,rapido){return new Promise(res=>{
    const dur=rapido?380:1500,t0=performance.now();let listos=0;
    [a,b].forEach((v,i)=>{const d=dados[i];
      const p0=new THREE.Vector3(1.9+(i?.15:-.1),.95,1.0),p1=new THREE.Vector3(i?(.25+Math.random()*1.2):(-1.45+Math.random()*1.2),.25,-.9+Math.random()*1.4);
      const q0=new THREE.Quaternion().random(),q1=qPara(v);const ax=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();const giros=6+Math.random()*4;
      const tmp=new THREE.Quaternion();
      anims.push(now=>{const s=Math.min(1,(now-t0)/dur);const e=1-Math.pow(1-s,2.3);
        d.position.lerpVectors(p0,p1,e);d.position.y=.25+Math.abs(Math.sin(s*Math.PI*3.2))*.9*Math.pow(1-s,1.8);
        tmp.setFromAxisAngle(ax,giros*e*Math.PI);const qs=q0.clone().multiply(tmp);const k=Math.max(0,Math.min(1,(s-.6)/.32));d.quaternion.slerpQuaternions(qs,q1,k*k*(3-2*k));
        if(s>=1){d.quaternion.copy(q1);if(++listos===2)res();return false}});
    });
    vaso.rotation.z=-.9;const t1=performance.now();anims.push(now=>{const k=Math.min(1,(now-t1)/600);vaso.rotation.z=-.9*(1-k);if(k>=1)return false});
  })}
  const onR=()=>ajusta();addEventListener('resize',onR);
  return {cv,tirar,fin(){vivo=false;removeEventListener('resize',onR);R.dispose();cv.remove()}};
}

/* ---------- el juego ---------- */
GAMES.dados=function(el,args){
  if(!EM.T3||!EM.T3.hayGL())return VIEJO(el,args);
  return new Promise(async fin=>{
  const asig={};for(let s=2;s<=12;s++)asig[s]=0;asig[2]=3;asig[12]=3;asig[3]=2;asig[11]=2;
  let gancho=1,precio=5000,fase='probar',ocupado=false;
  const mios={};for(let s=2;s<=12;s++)mios[s]=0;let nMios=0;const celdas=new Set();
  el.innerHTML=`<div class="gwrap dd">
   <div class="ghead"><span class="ddTit">El puesto de dados</span><span id="dFase" class="rfDia"></span><span class="sp"></span><span id="dStat" class="ddStat"></span></div>
   <div class="ddCuerpo">
     <div class="ddIzq"><div id="d3" class="dd3"></div><div id="dVoz" class="ddVoz"></div><div id="dRes" class="ddRes"></div></div>
     <div class="ddDer" id="dDer"></div>
   </div>
   <div class="gfoot" id="dPie"></div></div>`;
  const $=s=>el.querySelector(s);
  let E;
  try{E=await escena(await EM.tres(),$('#d3'))}catch(e){console.error(e);el.innerHTML='';return VIEJO(el,args).then(fin)}
  const voz=t=>{$('#dVoz').innerHTML=`<b>Ramiro</b> ${esc(t)}`;$('#dVoz').classList.add('ver');G.log.push({who:'Ramiro',text:t})};
  const dado=v=>`<span class="ddPip">${v}</span>`;

  /* ===== 1. probar ===== */
  const grid=()=>{let o='<div class="ddGrid"><span></span>';for(let b=1;b<=6;b++)o+=`<span class="ddH">${b}</span>`;for(let a=1;a<=6;a++){o+=`<span class="ddH">${a}</span>`;for(let b=1;b<=6;b++)o+=`<span class="ddC s${a+b}${celdas.has(a+'-'+b)?' on':''}" data-c="${a}-${b}">${a+b}</span>`}return o+'</div>'};
  const hist=(h,n,col)=>{const mx=Math.max(1,...Object.values(h));return `<div class="ddHist">${Object.entries(h).map(([s,v])=>`<div><i style="height:${(v/mx*100)|0}%;background:${col?PREM[asig[s]].col:'linear-gradient(0deg,#ff5cb8,#ffc478)'}"></i><small>${s}</small><em>${n?Math.round(v/n*100)+'%':''}</em></div>`).join('')}</div>`};
  function pintaProbar(){
    $('#dDer').innerHTML=`<div class="ddPanel"><h3>Lo que va saliendo</h3><p class="hint">Cada tiro prende su casilla: el primer dado es la fila y el segundo la columna.</p>${grid()}${hist(mios,nMios)}<p class="ddCuenta">${nMios} tiros</p></div>`;
    $('#dPie').innerHTML=`<span class="hint">${nMios<12?`Tira con la mano. Después de 12 tiros puedes tirar cien de una.`:'Ya sabes cómo caen. Puedes seguir tirando o armar el puesto.'}</span><span class="sp"></span>
      <button type="button" id="dCien" ${nMios<12?'disabled':''}>Tirar cien de una</button><button type="button" id="dTira" class="${nMios<12?'pri':''}">Tirar los dados</button><button type="button" id="dArmar" class="${nMios>=12?'pri':''}" ${nMios<12?'disabled':''}>Armar el puesto</button>`;
    $('#dTira').onclick=()=>tiroMio(false);$('#d3').onclick=()=>{if(fase==='probar')tiroMio(false)};
    $('#dCien').onclick=async()=>{if(ocupado)return;ocupado=true;for(let i=0;i<100;i++){const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);mios[a+b]++;nMios++;celdas.add(a+'-'+b)}await E.tirar(1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6),true);ocupado=false;pintaProbar();if(!G.data.ddCien){G.data.ddCien=1;voz('Cien tiros y el siete sigue arriba. Los dados no tienen memoria; la cuadrícula sí.')}};
    $('#dArmar').onclick=armar;
  }
  async function tiroMio(){
    if(ocupado)return;ocupado=true;EM.sfx('dados');
    const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);
    await E.tirar(a,b);mios[a+b]++;nMios++;celdas.add(a+'-'+b);
    $('#dRes').innerHTML=`${dado(a)}<span>+</span>${dado(b)}<span>=</span><b>${a+b}</b>`;$('#dRes').classList.add('ver');
    ocupado=false;pintaProbar();
    const c=el.querySelector(`[data-c="${a}-${b}"]`);if(c){c.classList.add('nuevo')}
    if(nMios===1)voz('Otra vez. Y mire dónde cae.');
    if(nMios===6)voz('¿Ya vio cuál sale más?');
    if(nMios===12)voz(`El siete se puede hacer de seis maneras. El dos, de una sola. Pinte el tablero con eso.`);
  }
  $('#dFase').textContent='Probar los dados';
  voz('Tire usted primero. Antes de pintar un tablero hay que saber cómo caen.');
  pintaProbar();

  /* ===== 2. armar el puesto ===== */
  function armar(){
    if(ocupado)return;fase='diseno';$('#dFase').textContent='Armar el puesto';$('#d3').onclick=null;
    voz('Pinte premio en las sumas que se vean muchas. La gente cuenta casillas, no maneras.');
    const pinta=()=>{
      const ganan=Object.values(asig).filter(v=>v>0).length;
      const pagoEsp=Object.entries(asig).reduce((a,[s,v])=>a+COMB(+s)/36*PREM[v].c,0);
      $('#dDer').innerHTML=`<div class="ddPanel"><h3>El tablero</h3><p class="hint">Toca una suma para cambiar lo que paga. La barra de atrás es lo que te salió a ti.</p>
        <div class="ddSumas">${Array.from({length:11},(_,i)=>{const s=i+2,p=PREM[asig[s]];const f=nMios?mios[s]/nMios:COMB(s)/36;return `<button type="button" data-s="${s}" title="${s}: ${p.t}" style="--c:${p.col}"><i style="height:${Math.min(100,f*500)|0}%"></i><b>${s}</b>${ARTE.hay({pel:'dado-peluche',bot:'dado-botella',rad:'dado-parlante'}[p.k])?`<img class="ddIco" src="${ARTE.l2({pel:'dado-peluche',bot:'dado-botella',rad:'dado-parlante'}[p.k])}" alt="">`:''}<small>${p.t}</small></button>`}).join('')}</div>
        <div class="ddVe">La gente ve <b>${ganan} de 11</b> sumas con premio</div>
        <div class="slider">Tiro <input id="dP" type="range" min="2000" max="10000" step="1000" value="${precio}"> <b>${fmt(precio)}</b></div>
        <div class="lbl">Tavo de gancho</div><div class="ddGancho">${['No','A ratos','Toda la noche'].map((t,i)=>`<button type="button" data-g="${i}" class="${i===gancho?'pri':''}">${t}</button>`).join('')}</div>
        <p class="hint">${['La gente juega cuando ve a otros ganar. Sin gancho, la fila se arma despacio.','Tavo gana un parlante cada tanto, con los dados que Ramiro le pasa por debajo de la mesa.','Tavo gana toda la noche, a la vista de todos.'][gancho]}</p></div>`;
      el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=+b.dataset.s;asig[s]=(asig[s]+1)%4;EM.sfx('ficha');pinta()});
      el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gancho=+b.dataset.g;pinta()});
      $('#dP').oninput=e=>{precio=+e.target.value;pinta()};
      $('#dStat').textContent=`Premios: peluche ${fmt(8000)} · botella ${fmt(35000)} · parlante ${fmt(120000)}`;
      void pagoEsp;
    };
    pinta();
    $('#dPie').innerHTML=`<span class="hint">Cuando abras, ya no se puede repintar.</span><span class="sp"></span><button type="button" class="pri" id="dAbrir">Abrir el puesto</button>`;
    $('#dAbrir').onclick=noche;
  }

  /* ===== 3. la noche ===== */
  async function noche(){
    fase='noche';$('#dFase').textContent='La noche';$('#dVoz').classList.remove('ver');
    const ganan=Object.values(asig).filter(v=>v>0).length;
    const atrae=Math.max(.15,Math.min(1.4,ganan/11*1.6*(1+gancho*.35)*(5000/precio)**.7));
    const tiros=Math.round(160*atrae);
    const h={};for(let s=2;s<=12;s++)h[s]=0;let cobro=0,pagado=0,t=0,rapido=false;
    const log=[];
    const pintaNoche=()=>{$('#dDer').innerHTML=`<div class="ddPanel"><h3>La fila</h3><div class="ddLog">${log.slice(-6).map(x=>`<p>${x}</p>`).join('')}</div>${hist(h,t,true)}
      <div class="ddCaja"><div><small>Cobrado</small><b>${fmt(cobro)}</b></div><div><small>Premios</small><b>${fmt(pagado)}</b></div><div><small>Queda</small><b>${fmt(cobro-pagado)}</b></div></div></div>`;
      $('#dStat').textContent=`Tiro ${t} de unos ${tiros}`};
    $('#dPie').innerHTML=`<span class="hint" id="dHint">Los primeros clientes tiran uno por uno.</span><span class="sp"></span><button type="button" id="dRap" disabled>Acelerar el resto de la noche</button>`;
    $('#dRap').onclick=()=>{rapido=true;$('#dRap').disabled=true};
    const gTiros=new Set();if(gancho){const cada=gancho===2?6:18;for(let k=4;k<tiros;k+=cada)gTiros.add(k)}
    let premiosTavo=0;
    for(;t<tiros;){
      let a,b,quien;
      if(gTiros.has(t)){let mej=12;for(let x=2;x<=12;x++)if(PREM[asig[x]].c>PREM[asig[mej]].c)mej=x;a=Math.min(6,mej-1);b=mej-a;quien='Tavo';premiosTavo++}else{a=1+Math.floor(Math.random()*6);b=1+Math.floor(Math.random()*6);quien=CLIENTES[(t*5+a)%CLIENTES.length]}
      const s=a+b;t++;h[s]++;cobro+=precio;const p=PREM[asig[s]];pagado+=p.c;
      const lento=!rapido&&t<=10;
      if(lento||t%7===0||quien==='Tavo'&&!rapido){EM.sfx('dados');await E.tirar(a,b,!lento);$('#dRes').innerHTML=`${dado(a)}<span>+</span>${dado(b)}<span>=</span><b>${s}</b>`;$('#dRes').classList.add('ver')}
      log.push(`<b>${esc(quien)}</b> saca ${s}. ${p.c?`<span class="g">Se lleva ${p.t.toLowerCase()}.</span>`:'Nada.'}${quien==='Tavo'?' <span class="t">La fila lo mira.</span>':''}`);
      if(lento||t%7===0){pintaNoche();await wait(lento?500:30)}
      if(t===10){$('#dRap').disabled=false;$('#dHint').textContent='Ya viste cómo va. Puedes acelerar el resto de la noche.'}
      if(t>10&&!rapido)await wait(350);
    }
    pintaNoche();
    const neto=cobro-pagado;
    G.data.feria={tiros,cobro,pagado,neto,gancho,ganan,asig:{...asig},precio,probados:nMios};
    G.vars.tavo-=gancho;if(gancho===2)G.flags.ganchoMucho=1;G.flags.gancho=gancho;
    const ventaja=1-Object.entries(asig).reduce((a,[s,v])=>a+COMB(+s)/36*PREM[v].c,0)/precio;
    if(ventaja>.4)G.vars.margen++;
    $('#dHint').textContent=gancho?`Tavo se llevó ${premiosTavo===1?'un parlante':premiosTavo+' parlantes'} a la vista de todos. Mañana los vuelve a traer por detrás.`:'Se acabó la noche.';
    $('#dRap').outerHTML=`<button type="button" class="pri" id="dFin">Cerrar el puesto</button>`;
    $('#dFin').onclick=()=>{E.fin();fin()};
  }
})};
GAMES.dadosViejo=VIEJO;
})();
