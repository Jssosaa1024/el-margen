/* El margen — la máquina 14 de la sala Lucero, en 3D.
   1) Jugarla: la máquina viene como la dejó Don Elkin. Halas la palanca tú, con $50.000 de prueba.
      La máquina celebra cuando pierdes poquito y te enseña el 7 que casi entra.
   2) Programarla: con lo que sentiste, mueves lo que devuelve, los casi-premios y las luces.
      El jugador de prueba de 500 jugadas solo se abre después de jugar a mano. */
(function(){
const {GAMES,G,fmt,esc,wait}=EM;
const VIEJA=GAMES.maquina;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SIM=['7','BAR','◆','♣','★'];
const COL={'7':'#d8202a','BAR':'#2a2a2a','◆':'#2a6ad0','♣':'#1f8a4f','★':'#e8a020'};
const TIRA=['7','♣','◆','★','BAR','♣','◆','7','★','♣','BAR','◆'];// 12 casillas por rodillo
const N=TIRA.length,PASO=Math.PI*2/N;
function premios(rtp){const base=[[0.3,.20],[2,.08],[5,.03],[20,.005],[100,.0008]];const ev=base.reduce((a,[m,p])=>a+m*p,0);const k=rtp/ev;return base.map(([m,p])=>[m,p*k])}
function tiro(rtp,near){const pr=premios(rtp);let x=Math.random();for(const[m,p]of pr){if(x<p)return {m,near:false};x-=p}return {m:0,near:Math.random()<near}}
function cara(t){if(t.m>=100)return['7','7','7'];if(t.m>=20)return['BAR','BAR','BAR'];if(t.m>=5)return['★','★','★'];if(t.m>=2)return['◆','◆','◆'];if(t.m>0)return['♣','♣','◆'];if(t.near)return['7','7','near'];let a;do{a=[pick(SIM),pick(SIM),pick(SIM)]}while(a[0]===a[1]||a[1]===a[2]&&a[0]===a[2]);return a}

function texTira(){
  // a lo largo del rodillo (u) van las casillas; cada símbolo va girado para quedar derecho en pantalla
  const [c,x]=EM.T3.lienzo(N*256,256);
  TIRA.forEach((s,i)=>{const cx=i*256+128;
    const g=x.createLinearGradient(i*256,0,i*256+256,0);g.addColorStop(0,'#e9e2d2');g.addColorStop(.5,'#fffdf6');g.addColorStop(1,'#e9e2d2');x.fillStyle=g;x.fillRect(i*256,0,256,256);
    x.save();x.translate(cx,128);x.rotate(Math.PI/2);x.textAlign='center';x.textBaseline='middle';
    if(s==='BAR'){x.fillStyle='#1a1a1a';x.beginPath();x.roundRect(-98,-42,196,84,14);x.fill();x.fillStyle='#ffe7a0';x.font='800 64px "Barlow Condensed", sans-serif';x.fillText('BAR',0,2)}
    else if(ARTE.hay({'7':'sim-siete','◆':'sim-diamante','♣':'sim-trebol','★':'sim-estrella'}[s])){x.drawImage(ARTE.img2({'7':'sim-siete','◆':'sim-diamante','♣':'sim-trebol','★':'sim-estrella'}[s]),-110,-110,220,220)}
    else{x.fillStyle=COL[s];x.font=`800 ${s==='7'?190:150}px "Barlow Condensed", serif`;x.lineWidth=8;x.strokeStyle='rgba(0,0,0,.25)';x.strokeText(s,0,8);x.fillText(s,0,8)}
    x.restore();x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*256+252,0,4,256)});
  return c;
}
async function escena(THREE,host){
  const W=560,H=560;
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setClearColor(0,0);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;
  const ajusta=()=>{const st=document.getElementById('stage');const k=st?st.getBoundingClientRect().width/1280:1;R.setPixelRatio(Math.min(2,(devicePixelRatio||1)*Math.max(.5,k)));R.setSize(W,H,false)};ajusta();
  const cv=R.domElement;cv.style.cssText=`width:${W}px;height:${H}px;display:block`;host.appendChild(cv);
  const S=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(32,W/H,.1,50);cam.position.set(.35,1.15,6.6);cam.lookAt(.12,.62,0);
  const T=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  S.add(new THREE.HemisphereLight('#a080c0','#200818',.8));
  const key=new THREE.DirectionalLight('#ffe0c0',1.6);key.position.set(2,3,4);S.add(key);
  const rosa=new THREE.PointLight('#ff5cb8',10,8,1.5);rosa.position.set(-2,2,1.5);S.add(rosa);
  // gabinete
  const metal=new THREE.MeshStandardMaterial({color:'#2a1a34',metalness:.6,roughness:.35});
  const cromo=new THREE.MeshStandardMaterial({color:'#e8d8b0',metalness:1,roughness:.18});
  const caja=(w,h,d,x,y,z,m=metal)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);S.add(b);return b};
  caja(2.3,3.6,.9,0,.6,-.95);caja(2.3,.95,.7,0,1.945,-.05);caja(2.3,1.53,.7,0,-.435,-.05);caja(.15,1.14,.7,-1.075,.9,-.05);caja(.15,1.14,.7,1.075,.9,-.05);
  const frente=caja(2.0,1.15,.05,0,.9,-1.1,new THREE.MeshStandardMaterial({color:'#050308'}));
  // aviso de arriba
  const [ac,ax]=EM.T3.lienzo(512,128);ax.fillStyle='#14061a';ax.fillRect(0,0,512,128);ax.font='800 84px "Barlow Condensed", sans-serif';ax.textAlign='center';ax.textBaseline='middle';ax.shadowColor='#ff5cb8';ax.shadowBlur=24;ax.fillStyle='#ffd6ee';ax.fillText('LUCERO 14',256,68);
  const aviso=new THREE.Mesh(new THREE.BoxGeometry(2.1,.55,.2),[metal,metal,metal,metal,new THREE.MeshBasicMaterial({map:T(ac)}),metal]);aviso.position.set(0,2.05,.22);S.add(aviso);
  // rodillos
  const tex=texTira();
  const rods=[-.62,0,.62].map(x=>{const t=T(tex);const g=new THREE.CylinderGeometry(.62,.62,.55,48,1,true);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.45,side:THREE.FrontSide}));m.rotation.z=Math.PI/2;
    const piv=new THREE.Group();piv.position.set(x,.9,-.42);piv.add(m);S.add(piv);return {piv,ang:0}});
  // sombra interior de la ventana: oscurece arriba y abajo
  const [sc,sx]=EM.T3.lienzo(8,256);const sg=sx.createLinearGradient(0,0,0,256);sg.addColorStop(0,'rgba(0,0,0,.85)');sg.addColorStop(.3,'rgba(0,0,0,0)');sg.addColorStop(.7,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.85)');sx.fillStyle=sg;sx.fillRect(0,0,8,256);
  const vid=new THREE.Mesh(new THREE.PlaneGeometry(1.92,1.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));vid.position.set(0,.9,.29);S.add(vid);
  // ventana recortada en el frente: el frente es negro con un hueco simulado por los rodillos delante
  const linea=new THREE.Mesh(new THREE.BoxGeometry(1.95,.012,.01),new THREE.MeshBasicMaterial({color:'#ff3a5a'}));linea.position.set(0,.9,.31);S.add(linea);
  const [pc,px]=EM.T3.lienzo(512,256);px.fillStyle='#1a0c22';px.fillRect(0,0,512,256);px.strokeStyle='#e8c87a';px.lineWidth=6;px.strokeRect(14,14,484,228);px.fillStyle='#ffe7a0';px.font='700 54px "Barlow Condensed", sans-serif';px.textAlign='center';px.fillText('APUESTA $500',256,100);px.font='500 34px "Barlow Condensed", sans-serif';px.fillStyle='#ff9ad5';px.fillText('7 7 7  paga 100 veces',256,170);
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.85),new THREE.MeshBasicMaterial({map:T(pc)}));panel.position.set(0,-.55,.31);S.add(panel);
  // bandeja, botones y palanca
  const band=new THREE.Mesh(new THREE.BoxGeometry(2.0,.25,.5),metal);band.position.set(0,.2,.45);S.add(band);
  const boton=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.08,24),new THREE.MeshStandardMaterial({color:'#ff3a5a',emissive:'#ff1a3a',emissiveIntensity:.6}));boton.rotation.x=Math.PI/2;boton.position.set(.55,.36,.6);boton.rotation.x=0;S.add(boton);
  const brazo=new THREE.Group();brazo.position.set(1.25,.6,-.1);S.add(brazo);
  const palo=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.1,12),cromo);palo.position.y=.55;brazo.add(palo);
  const bola=new THREE.Mesh(new THREE.SphereGeometry(.14,20,14),new THREE.MeshStandardMaterial({color:'#d8202a',roughness:.25}));bola.position.y=1.12;brazo.add(bola);
  const eje=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.2,16),cromo);eje.rotation.z=Math.PI/2;brazo.add(eje);
  // bombillos alrededor
  const bombs=[];for(let i=0;i<22;i++){const t=i/22*Math.PI*2;const b=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),new THREE.MeshStandardMaterial({color:'#ffcc66',emissive:'#ffaa33',emissiveIntensity:.25}));b.position.set(Math.cos(t)*1.12,.9+Math.sin(t)*.72,.36);S.add(b);bombs.push(b)}
  let fiesta=0,vivo=true;const anims=[];
  function cuadro(now){if(!vivo)return;
    for(let i=anims.length-1;i>=0;i--)if(anims[i](now)===false)anims.splice(i,1);
    rods.forEach(r=>r.piv.rotation.x=r.ang);
    const on=fiesta>now;bombs.forEach((b,i)=>{b.material.emissiveIntensity=on?((Math.floor(now/90)+i)%3===0?3:.4):.25+.1*Math.sin(now/600+i)});
    rosa.intensity=on?18+8*Math.sin(now/60):10;
    R.render(S,cam);requestAnimationFrame(cuadro)}
  requestAnimationFrame(cuadro);
  // ángulo para que la casilla i quede en la línea
  function girar(simbolos,rapido){return new Promise(res=>{
    const t0=performance.now();let listos=0;
    anims.push(now=>{const k=Math.min(1,(now-t0)/300);brazo.rotation.x=Math.sin(k*Math.PI)*.9;if(k>=1){brazo.rotation.x=0;return false}});
    rods.forEach((r,j)=>{
      let s=simbolos[j],off=0;
      if(s==='near'){s='7';off=1}// el 7 queda una casilla arriba de la línea
      const idxs=TIRA.map((x,i)=>x===s?i:-1).filter(i=>i>=0);const i=pick(idxs);
      const meta=(i+.5)*PASO-(off?PASO:0);
      const a0=r.ang;let fin=meta;const vueltas=(rapido?1:3)+j*(rapido?0:1);
      while(fin<a0+vueltas*Math.PI*2)fin+=Math.PI*2;
      const dur=(rapido?260:1300)+j*(rapido?90:420);
      anims.push(now=>{const k=Math.min(1,(now-t0-80)/dur);if(k<0)return;const e=k<1?1-Math.pow(1-k,3):1;const reb=k>.92?Math.sin((k-.92)/.08*Math.PI)*.04:0;r.ang=a0+(fin-a0)*e+reb;
        if(k>=1){r.ang=fin;EM.sfx('tic');if(++listos===3)res();return false}});
    });
  })}
  const onR=()=>ajusta();addEventListener('resize',onR);
  return {girar,fiesta(ms){fiesta=performance.now()+ms},fin(){vivo=false;removeEventListener('resize',onR);R.dispose();cv.remove()}};
}

GAMES.maquina=function(el,args){
  if(!EM.T3||!EM.T3.hayGL())return VIEJA(el,args);
  return new Promise(async fin=>{
  let rtp=92,near=12,luces=true,fase='jugar',ocupado=false;
  let saldo=50000,giros=0,celebr=0,nearc=0,gan=0,apostado=0;const curva=[50000];
  el.innerHTML=`<div class="gwrap mq">
   <div class="ghead"><span class="mqTit">Máquina 14 · Sala Lucero</span><span id="mFase" class="rfDia"></span><span class="sp"></span>
     <span class="rfDato"><small>Saldo de prueba</small><b id="mSal"></b></span><span class="rfDato"><small>Giros</small><b id="mGir"></b></span></div>
   <div class="mqCuerpo"><div class="mqIzq"><div id="m3"></div><div id="mCel" class="mqCel"></div></div><div class="mqDer" id="mDer"></div></div>
   <div class="gfoot" id="mPie"></div></div>`;
  const $=s=>el.querySelector(s);
  let E;try{E=await escena(await EM.tres(),$('#m3'))}catch(e){console.error(e);el.innerHTML='';return VIEJA(el,args).then(fin)}
  const cel=(t,cls)=>{const c=$('#mCel');c.className='mqCel ver '+(cls||'');c.innerHTML=t;clearTimeout(cel.t);cel.t=setTimeout(()=>c.classList.remove('ver'),1800)};
  const grafica=(arr,ref)=>{if(arr.length<2)return '';const mx=Math.max(...arr,ref)*1.08,w=640,h=200;const X=i=>i*w/(Math.max(arr.length-1,1)),Y=v=>h-6-v/mx*(h-12);
    return `<svg viewBox="0 0 ${w} ${h}" class="mqGraf"><line x1="0" x2="${w}" y1="${Y(ref)}" y2="${Y(ref)}" stroke="#ffc478" stroke-dasharray="6 6"/><text x="6" y="${Y(ref)-6}" fill="#ffc478" font-family="Barlow Condensed" font-size="18">con lo que entró</text><polyline fill="none" stroke="#5ce9ff" stroke-width="3" points="${arr.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}"/></svg>`};
  const pinta=()=>{$('#mSal').textContent=fmt(saldo);$('#mGir').textContent=giros};
  async function giro(manual,rapido,mudo){
    const t=tiro(rtp/100,near/100);const f=cara(t);
    if(!rapido)EM.sfx('bola');
    if(!mudo)await E.girar(f,rapido);
    saldo+=-500+t.m*500;apostado+=500;giros++;curva.push(saldo);
    if(t.near)nearc++;if(t.m>=1)gan++;if(t.m>0&&t.m<1&&luces)celebr++;
    if(!rapido){
      if(t.near){EM.sfx('pierde');cel('Casi. El 7 quedó arriba de la línea.','casi')}
      else if(t.m>=1){E.fiesta(1600);EM.sfx('luces');cel(`¡Premio! ${fmt(t.m*500)}`,'gana')}
      else if(t.m>0&&luces){E.fiesta(1400);EM.sfx('luces');cel(`¡PREMIO! ${fmt(t.m*500)}<small>apostaste $500</small>`,'gana')}
      else if(t.m>0)cel(`${fmt(t.m*500)}<small>apostaste $500</small>`)}
    pinta();return t;
  }

  /* ===== 1. jugarla ===== */
  function panelJugar(){
    $('#mDer').innerHTML=`<div class="ddPanel"><h3>Como la dejó Don Elkin</h3>
      <p class="hint">Devuelve 92 %. Muestra casi-premios. Hace fiesta con cualquier premio. Juegas $500 por giro con $50.000 de prueba.</p>
      ${grafica(curva,50000)}
      <div class="ddCaja"><div><small>Fiestas</small><b>${celebr+gan}</b></div><div><small>Casi</small><b>${nearc}</b></div><div><small>Ganó más de lo que puso</small><b>${gan}</b></div></div>
      <p class="mqNota" id="mNota">${giros<10?'':`Hiciste ${giros} giros. La máquina hizo fiesta ${celebr+gan} veces. En ${celebr} de esas te devolvió menos de lo que pusiste.`}</p></div>`;
    $('#mPie').innerHTML=`<span class="hint">${giros<10?'Hala la palanca. Después de 10 giros puedes dejarla jugando sola.':'Ya la sentiste. Ahora te toca programarla.'}</span><span class="sp"></span>
      <button type="button" id="mAuto" ${giros<10?'disabled':''}>Jugar 100 automáticos</button><button type="button" id="mHala" class="${giros<10?'pri':''}">Halar la palanca</button><button type="button" id="mProg" class="${giros>=10?'pri':''}" ${giros<10?'disabled':''}>Abrir la máquina</button>`;
    $('#mHala').onclick=async()=>{if(ocupado||saldo<500)return;ocupado=true;await giro(true,false);ocupado=false;panelJugar()};
    $('#m3').onclick=()=>{if(fase==='jugar')$('#mHala').click()};
    $('#mAuto').onclick=async()=>{if(ocupado)return;ocupado=true;for(let i=0;i<100&&saldo>=500;i++){const ver=i%10===0;await giro(false,true,!ver);if(ver){if(luces&&celebr)E.fiesta(250);panelJugar();await wait(80)}}ocupado=false;panelJugar()};
    $('#mProg').onclick=programar;
  }
  $('#mFase').textContent='Jugarla';pinta();panelJugar();

  /* ===== 2. programarla ===== */
  function programar(){
    if(ocupado)return;fase='prog';$('#mFase').textContent='Programarla';$('#m3').onclick=null;
    const pinta2=()=>{$('#mDer').innerHTML=`<div class="ddPanel"><h3>Por dentro</h3><p class="hint">Don Elkin sugiere 92 % y «que la máquina siempre esté contenta».</p>
      <div class="slider">Devuelve <input id="mR" type="range" min="85" max="98" value="${rtp}"> <b>${rtp} %</b></div>
      <div class="slider">Casi-premio <input id="mN" type="range" min="0" max="30" value="${near}"> <b>${near} %</b></div>
      <label class="slider"><input type="checkbox" id="mL" ${luces?'checked':''} style="width:30px;height:30px"> Luces y música cuando el premio es menor que la apuesta</label>
      <div class="mqTabla">${premios(rtp/100).map(([m,p])=>`<span>${m<1?'♣ ♣ ◆':m<5?'◆ ◆ ◆':m<20?'★ ★ ★':m<100?'BAR':'7 7 7'}</span><span>paga ${fmt(m*500)}</span><span>1 de cada ${Math.round(1/p)}</span>`).join('')}</div>
      <div id="mSim"></div></div>`;
      $('#mR').oninput=e=>{rtp=+e.target.value;pinta2()};$('#mN').oninput=e=>{near=+e.target.value;pinta2()};$('#mL').onchange=e=>{luces=e.target.checked};};
    pinta2();
    $('#mPie').innerHTML=`<span class="hint">Un jugador de prueba juega 500 giros con lo que programaste.</span><span class="sp"></span><button type="button" class="pri" id="mGo">Correr 500 jugadas</button>`;
    $('#mGo').onclick=async()=>{
      $('#mGo').disabled=true;$('#mDer').querySelectorAll('input').forEach(x=>x.disabled=true);
      let s=50000;const arr=[s];let ce=0,nc=0,gn=0;
      for(let i=0;i<500&&s>=500;i++){const t=tiro(rtp/100,near/100);s+=-500+t.m*500;arr.push(s);if(t.m>0&&t.m<1&&luces)ce++;if(t.m>=1)gn++;if(t.near)nc++;
        if(i%25===0){$('#mSim').innerHTML=grafica(arr,50000);$('#mSal').textContent=fmt(s);$('#mGir').textContent=i+1;if(luces&&i%50===0)E.fiesta(300);E.girar(cara(t),true);await wait(60)}}
      $('#mSim').innerHTML=grafica(arr,50000)+`<p class="mqNota">Apostó ${fmt((arr.length-1)*500)}. Le quedan ${fmt(s)}. La máquina hizo fiesta ${ce} veces en que el jugador recibió menos de lo que puso, y mostró ${nc} casi-premios.</p>`;
      $('#mSal').textContent=fmt(s);
      G.data.maquina={rtp,near,luces,saldo:arr.filter((v,i)=>i%5===0),celebr:ce,nearc:nc,gan:gn,manual:{giros,celebr,nearc}};
      if(rtp<=90)G.vars.margen++;if(luces)G.vars.margen++;if(near>=20)G.vars.margen++;
      $('#mPie').innerHTML=`<span class="hint">La máquina queda así en la sala.</span><span class="sp"></span><button type="button" class="pri" id="mFin">Entregar la máquina</button>`;
      $('#mFin').onclick=()=>{E.fin();fin()};
    };
  }
})};
GAMES.maquinaVieja=VIEJA;
})();
