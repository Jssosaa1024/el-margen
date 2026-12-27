/* El margen — la ruleta del prólogo con render 3D (three.js).
   Misma lógica que la versión 2D de juegos1.js (giros dulces, sistema, narración);
   cambia todo lo que se ve: mesa, rueda, bola, fichas y cámara.
   Si el navegador no tiene WebGL, se usa la ruleta 2D de siempre. */
(function(){
const {GAMES,G,fmt,wait}=EM;
const RULETA2D=GAMES.ruleta;
const ORDEN=EM.ORDEN,ROJOS=EM.ROJOS,R0=EM.R0,FICHAS=EM.FICHAS;
const LIM=200000,MIN=10000;
const arriba=g=>g<1000000?`${Math.round(g/1000)} arriba`:g<1500000?'un palo arriba':`${(Math.round(g/100000)/10).toString().replace('.',',')} palos arriba`;
const colorDe=n=>n===0?'verde':ROJOS.has(n)?'rojo':'negro';
const corto=v=>v>=1000000?(v/1000000).toString().replace('.',',')+' M':(v/1000)+' mil';
const imgURL=p=>(window.__IMG&&window.__IMG[p])||p;
EM.imgURL=imgURL;
EM.tres=()=>window.THREE?Promise.resolve(window.THREE):new Promise((r,no)=>{addEventListener('three-listo',()=>r(window.THREE),{once:true});setTimeout(()=>window.THREE?r(window.THREE):no(new Error('three no cargó')),8000)});
const hayGL=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}};

/* ---------- texturas pintadas en canvas ---------- */
function lienzo(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
function grano(x,w,h,base,amp,n){
  x.fillStyle=base;x.fillRect(0,0,w,h);
  const id=x.getImageData(0,0,w,h),d=id.data;
  for(let i=0;i<d.length;i+=4){const r=(Math.random()-.5)*amp;d[i]+=r;d[i+1]+=r;d[i+2]+=r}
  x.putImageData(id,0,0);
  if(n){x.globalAlpha=.05;for(let i=0;i<n;i++){x.strokeStyle=Math.random()<.5?'#000':'#fff';x.beginPath();const y=Math.random()*h;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+Math.random()*20-10,w*.6,y+Math.random()*20-10,w,y+Math.random()*20-10);x.stroke()}x.globalAlpha=1}
}
// paño con el tablero de apuestas
const BW=2048,BH=940,M=40,Z0=130,CW=(BW-2*M-Z0)/12,RH=190,DH=140,OH=150;
function celdas(){
  const c=[];
  c.push({k:'n0',x:M,y:M,w:Z0,h:RH*3,t:'0',col:'verde'});
  for(let col=0;col<12;col++)for(let r=0;r<3;r++){const n=col*3+(3-r);c.push({k:'n'+n,x:M+Z0+col*CW,y:M+r*RH,w:CW,h:RH,t:String(n),col:ROJOS.has(n)?'rojo':'negro'})}
  ['1.ª docena','2.ª docena','3.ª docena'].forEach((t,i)=>c.push({k:'d'+(i+1),x:M+Z0+i*CW*4,y:M+RH*3,w:CW*4,h:DH,t}));
  [['bajo','1 a 18'],['par','PAR'],['rojo','◆'],['negro','◆'],['impar','IMPAR'],['alto','19 a 36']].forEach(([k,t],i)=>c.push({k,x:M+Z0+i*CW*2,y:M+RH*3+DH,w:CW*2,h:OH,t,col:k==='rojo'?'rojo':k==='negro'?'negro':null}));
  return c;
}
function texTablero(){
  const [cv,x]=lienzo(BW,BH);
  grano(x,BW,BH,'#0f4a33',14,0);
  const g=x.createRadialGradient(BW*.55,BH*.45,80,BW*.55,BH*.45,BW*.75);g.addColorStop(0,'rgba(255,230,160,.10)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,BW,BH);
  const oro='#e9cf8f';
  for(const c of celdas()){
    x.strokeStyle=oro;x.lineWidth=5;x.strokeRect(c.x,c.y,c.w,c.h);
    if(c.k.startsWith('n')){
      const n=+c.k.slice(1);
      x.save();x.translate(c.x+c.w/2,c.y+c.h/2);
      if(n!==0){x.beginPath();x.ellipse(0,0,46,58,0,0,Math.PI*2);x.fillStyle=ROJOS.has(n)?'#b3202b':'#141414';x.fill();x.lineWidth=3;x.strokeStyle='rgba(233,207,143,.7)';x.stroke()}
      x.rotate(n===0?0:-Math.PI/2);
      x.fillStyle=n===0?'#ffffff':'#f6ecd6';x.font=`700 ${n===0?96:58}px "Barlow Condensed", sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(c.t,0,4);x.restore();
    }else if(c.col==='rojo'||c.col==='negro'){
      x.save();x.translate(c.x+c.w/2,c.y+c.h/2);x.beginPath();x.moveTo(-110,0);x.lineTo(0,-52);x.lineTo(110,0);x.lineTo(0,52);x.closePath();
      x.fillStyle=c.col==='rojo'?'#b3202b':'#141414';x.fill();x.lineWidth=4;x.strokeStyle=oro;x.stroke();x.restore();
    }else{
      x.fillStyle='#f3e6c4';x.font=`600 ${c.k.startsWith('d')?66:62}px "Barlow Condensed", sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(c.t.toUpperCase(),c.x+c.w/2,c.y+c.h/2+3);
    }
  }
  // filo dorado exterior
  x.lineWidth=9;x.strokeStyle=oro;x.strokeRect(M-6,M-6,BW-2*M+12,RH*3+DH+OH+12);
  return cv;
}
function texPano(){const [cv,x]=lienzo(1024,512);grano(x,1024,512,'#0c3d2a',16,0);return cv}
function texMadera(base='#3b1a0b'){const [cv,x]=lienzo(512,512);grano(x,512,512,base,22,90);return cv}
function texAnillo(S,rIn,rOut,colores,numeros){
  const [cv,x]=lienzo(S,S);const c=S/2,a=Math.PI*2/37;
  ORDEN.forEach((n,i)=>{const f0=i*a-a/2-Math.PI/2,f1=i*a+a/2-Math.PI/2;
    x.beginPath();x.arc(c,c,rOut,f0,f1);x.arc(c,c,rIn,f1,f0,true);x.closePath();
    x.fillStyle=n===0?colores[2]:ROJOS.has(n)?colores[0]:colores[1];x.fill();
    x.strokeStyle='#d8b65f';x.lineWidth=S/420;x.stroke();
    if(numeros){x.save();x.translate(c,c);x.rotate(i*a);x.fillStyle='#fbf3df';x.font=`700 ${S*.042}px "Barlow Condensed", sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),0,-(rIn+rOut)/2);x.restore()}
  });
  x.beginPath();x.arc(c,c,rOut,0,Math.PI*2);x.lineWidth=S/160;x.strokeStyle='#d8b65f';x.stroke();
  return cv;
}
function texFichaCanto(col,raya){const [cv,x]=lienzo(256,32);x.fillStyle=col;x.fillRect(0,0,256,32);x.fillStyle=raya;for(let i=0;i<8;i++)x.fillRect(i*32+8,0,14,32);return cv}
function texFichaCara(col,raya,txt,tc){
  const [cv,x]=lienzo(256,256);x.fillStyle=col;x.fillRect(0,0,256,256);
  x.translate(128,128);
  for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4);x.fillStyle=raya;x.fillRect(-14,-128,28,34);x.restore()}
  x.beginPath();x.arc(0,0,82,0,Math.PI*2);x.lineWidth=6;x.strokeStyle=raya;x.setLineDash([10,8]);x.stroke();x.setLineDash([]);
  x.beginPath();x.arc(0,0,70,0,Math.PI*2);x.fillStyle=col;x.fill();
  x.fillStyle=tc;x.font='700 58px "Barlow Condensed", sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,4);
  return cv;
}
function texEtiqueta(t){const [cv,x]=lienzo(256,96);x.fillStyle='rgba(8,6,12,.82)';x.beginPath();x.roundRect(8,12,240,72,36);x.fill();x.strokeStyle='rgba(255,196,120,.85)';x.lineWidth=4;x.stroke();x.fillStyle='#ffe2b0';x.font='700 50px "Barlow Condensed", sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,50);return cv}

/* ---------- la escena ---------- */
async function escena(THREE,host){
  const W=EM.SW||1280,H=EM.SH||720;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const ajusta=()=>{const st=document.getElementById('stage');const k=st?st.getBoundingClientRect().width/1280:1;renderer.setPixelRatio(Math.min(2,(devicePixelRatio||1)*Math.max(.5,k)));renderer.setSize(W,H,false)};
  ajusta();
  const cv=renderer.domElement;cv.style.cssText=`position:absolute;inset:0;width:${W}px;height:${H}px;display:block;touch-action:none`;
  host.appendChild(cv);
  const scene=new THREE.Scene();scene.background=new THREE.Color('#06040a');scene.fog=new THREE.FogExp2('#06040a',.055);
  const cam=new THREE.PerspectiveCamera(36,W/H,.05,60);
  const T=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  // fondo pintado del salón, lejos y oscuro
  new THREE.TextureLoader().load(imgURL('img/bg/salon.webp'),t=>{t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(26,17.3),new THREE.MeshBasicMaterial({map:t,color:'#7a6a7a',fog:false}));m.position.set(0,3.2,-9.5);scene.add(m)});
  // luces
  scene.add(new THREE.HemisphereLight('#6a5a8a','#120a06',.55));
  const foco=new THREE.SpotLight('#ffd7a0',95,16,.62,.55,1.6);foco.position.set(-.4,6.2,1.2);foco.target.position.set(-.4,0,0);foco.castShadow=true;foco.shadow.mapSize.set(1024,1024);foco.shadow.bias=-.0004;scene.add(foco,foco.target);
  const rosa=new THREE.PointLight('#ff5cb8',14,9,1.8);rosa.position.set(-5.2,1.6,-2.4);scene.add(rosa);
  const ambar=new THREE.PointLight('#ffb35c',9,6,1.8);ambar.position.set(-2.9,1.5,1.4);scene.add(ambar);
  // lámpara colgante
  const lamp=new THREE.Mesh(new THREE.ConeGeometry(.75,.55,40,1,true),new THREE.MeshStandardMaterial({color:'#2a2018',metalness:.6,roughness:.4,side:THREE.DoubleSide}));lamp.position.set(-.4,4.4,1.0);scene.add(lamp);
  const bombillo=new THREE.Mesh(new THREE.SphereGeometry(.16,24,16),new THREE.MeshBasicMaterial({color:'#fff2d0'}));bombillo.position.set(-.4,4.18,1.0);scene.add(bombillo);
  // mesa
  const madera=T(texMadera());madera.wrapS=madera.wrapT=THREE.RepeatWrapping;madera.repeat.set(3,1);
  const matMadera=new THREE.MeshStandardMaterial({map:madera,roughness:.42,metalness:.05,color:'#c08a60'});
  const pano=T(texPano());pano.wrapS=pano.wrapT=THREE.RepeatWrapping;pano.repeat.set(4,2);
  const mesa=new THREE.Mesh(new THREE.PlaneGeometry(9,4.6),new THREE.MeshStandardMaterial({map:pano,roughness:.95}));mesa.rotation.x=-Math.PI/2;mesa.position.set(-.2,0,0);mesa.receiveShadow=true;scene.add(mesa);
  const borde=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.22,d),new THREE.MeshStandardMaterial({color:'#1e120c',roughness:.55,metalness:.1}));m.position.set(x,.08,z);m.castShadow=m.receiveShadow=true;scene.add(m);const f=new THREE.Mesh(new THREE.BoxGeometry(w+.02,.05,d+.02),matMadera);f.position.set(x,-.04,z);scene.add(f)};
  borde(9.4,.36,-.2,2.48);borde(9.4,.36,-.2,-2.48);borde(.36,5.3,-4.88,0);borde(.36,5.3,4.48,0);
  // tablero
  const tabW=4.95,tabH=tabW*BH/BW,tabX=1.45,tabZ=.1;
  const tab=new THREE.Mesh(new THREE.PlaneGeometry(tabW,tabH),new THREE.MeshStandardMaterial({map:T(texTablero()),roughness:.9}));tab.rotation.x=-Math.PI/2;tab.position.set(tabX,.004,tabZ);tab.receiveShadow=true;scene.add(tab);
  const CEL=celdas();
  const aMundo=(px,py)=>new THREE.Vector3(tabX-tabW/2+px/BW*tabW,0,tabZ-tabH/2+py/BH*tabH);
  const centro=c=>aMundo(c.x+c.w/2,c.y+c.h/2);
  const resalte=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#ffc478',transparent:true,opacity:.22,depthWrite:false}));resalte.rotation.x=-Math.PI/2;resalte.visible=false;scene.add(resalte);
  const marca=(c)=>{if(!c){resalte.visible=false;return}const p=centro(c);resalte.position.set(p.x,.008,p.z);resalte.scale.set(c.w/BW*tabW*.96,c.h/BH*tabH*.96,1);resalte.visible=true};
  // rueda
  const RX=-2.75,RZ=.05;
  const rueda=new THREE.Group();rueda.position.set(RX,0,RZ);scene.add(rueda);
  const caja=new THREE.Mesh(new THREE.CylinderGeometry(1.36,1.42,.34,72,1,true),matMadera);caja.position.y=.1;caja.castShadow=caja.receiveShadow=true;rueda.add(caja);
  const filo=new THREE.Mesh(new THREE.TorusGeometry(1.33,.035,12,96),new THREE.MeshStandardMaterial({color:'#d8b65f',metalness:.9,roughness:.25}));filo.rotation.x=Math.PI/2;filo.position.y=.275;rueda.add(filo);
  const prof=[[1.36,.27],[1.30,.27],[1.24,.28],[1.16,.27],[1.07,.23],[.88,.12],[.86,.10]].map(([r,y])=>new THREE.Vector2(r,y));
  const pista=new THREE.Mesh(new THREE.LatheGeometry(prof,96),new THREE.MeshStandardMaterial({color:'#1a0d07',roughness:.25,metalness:.15,side:THREE.DoubleSide}));pista.receiveShadow=true;rueda.add(pista);
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.OctahedronGeometry(.045),new THREE.MeshStandardMaterial({color:'#e8cf8a',metalness:.95,roughness:.2}));const f=i*Math.PI/4+.2;d.position.set(.98*Math.sin(f),.19,-.98*Math.cos(f));d.scale.set(1,.5,1.7);d.rotation.y=-f;rueda.add(d)}
  const rotor=new THREE.Group();rueda.add(rotor);
  const anillo=new THREE.Mesh(new THREE.RingGeometry(.73,.865,148,1),new THREE.MeshStandardMaterial({map:T(texAnillo(1024,1024/2*.73/.865,512,['#b3202b','#121212','#1d7a4b'],true)),roughness:.35,metalness:.1}));anillo.rotation.x=-Math.PI/2;anillo.position.y=.115;rotor.add(anillo);
  const bolsillos=new THREE.Mesh(new THREE.RingGeometry(.57,.73,148,1),new THREE.MeshStandardMaterial({map:T(texAnillo(1024,1024/2*.57/.73,512,['#7e141c','#0a0a0a','#13573a'],false)),roughness:.5}));bolsillos.rotation.x=-Math.PI/2;bolsillos.position.y=.085;rotor.add(bolsillos);
  const pared=new THREE.Mesh(new THREE.CylinderGeometry(.73,.73,.03,148,1,true),new THREE.MeshStandardMaterial({color:'#2a160b',side:THREE.DoubleSide}));pared.position.y=.1;rotor.add(pared);
  const metal=new THREE.MeshStandardMaterial({color:'#e3c77c',metalness:.95,roughness:.22});
  const a37=Math.PI*2/37;
  for(let i=0;i<37;i++){const f=i*a37+a37/2;const t=new THREE.Mesh(new THREE.BoxGeometry(.012,.04,.16),metal);t.position.set(.65*Math.sin(f),.1,-.65*Math.cos(f));t.rotation.y=-f;rotor.add(t)}
  const cono=new THREE.Mesh(new THREE.CylinderGeometry(.16,.57,.17,72),new THREE.MeshStandardMaterial({map:madera,color:'#9a6a40',roughness:.35}));cono.position.y=.17;cono.castShadow=true;rotor.add(cono);
  const torre=new THREE.Group();torre.position.y=.25;rotor.add(torre);
  torre.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.2,24),metal),{castShadow:true}));
  const punta=new THREE.Mesh(new THREE.SphereGeometry(.05,20,14),metal);punta.position.y=.13;torre.add(punta);
  for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.42,10),metal);b.rotation.z=Math.PI/2;b.position.y=.04;b.rotation.y=i*Math.PI/4;torre.add(b);[1,-1].forEach(s=>{const k=new THREE.Mesh(new THREE.SphereGeometry(.03,14,10),metal);k.position.set(s*.21*Math.cos(i*Math.PI/4),.04,-s*.21*Math.sin(i*Math.PI/4));torre.add(k)})}
  const bola=new THREE.Mesh(new THREE.SphereGeometry(.032,24,16),new THREE.MeshStandardMaterial({color:'#fbf8f0',roughness:.18,metalness:0}));bola.castShadow=true;rueda.add(bola);
  // fichas
  const FG=new THREE.CylinderGeometry(.125,.125,.03,40);
  const matF={};
  FICHAS.forEach(([v,col,tc])=>{const raya=v===10000?'#1f4fa0':'#f4efe4';const canto=T(texFichaCanto(col,raya));const cara=T(texFichaCara(col,raya,corto(v).replace(' mil',''),v===10000?'#1f4fa0':tc));
    matF[v]=[new THREE.MeshStandardMaterial({map:canto,roughness:.45}),new THREE.MeshStandardMaterial({map:cara,roughness:.4}),new THREE.MeshStandardMaterial({map:cara,roughness:.4})]});
  const pilas={};
  function quitaPila(k){const p=pilas[k];if(!p)return;scene.remove(p.g);p.g.traverse(o=>{if(o.material&&o.material.map&&o.isSprite){o.material.map.dispose();o.material.dispose()}});delete pilas[k]}
  function pila(k,monto){
    quitaPila(k);if(!monto)return;
    const c=CEL.find(c=>c.k===k);const p=centro(c);const g=new THREE.Group();g.position.set(p.x,0,p.z);
    let rest=monto;const lista=[];[...FICHAS].reverse().forEach(([v])=>{while(rest>=v&&lista.length<14){lista.push(v);rest-=v}});
    lista.reverse().forEach((v,i)=>{const m=new THREE.Mesh(FG,matF[v]);m.position.set((Math.random()-.5)*.014,.016+i*.031,(Math.random()-.5)*.014);m.rotation.y=Math.random()*6;m.castShadow=true;g.add(m)});
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T(texEtiqueta(corto(monto))),depthTest:false,transparent:true}));sp.scale.set(.5,.19,1);sp.position.y=.08+lista.length*.031+.14;sp.renderOrder=5;g.add(sp);
    scene.add(g);pilas[k]={g,monto};
  }
  const rc=new THREE.Raycaster(),pv=new THREE.Vector2();
  function celdaEn(cx,cy){const r=cv.getBoundingClientRect();pv.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);rc.setFromCamera(pv,cam);const h=rc.intersectObject(tab)[0];if(!h)return null;const px=h.uv.x*BW,py=(1-h.uv.y)*BH;return CEL.find(c=>px>=c.x&&px<c.x+c.w&&py>=c.y&&py<c.y+c.h)||null}
  // cámara
  const VISTA={pos:new THREE.Vector3(.1,6.3,4.5),mira:new THREE.Vector3(.2,-.7,-.05)};
  const CERCA={pos:new THREE.Vector3(RX+.15,2.35,RZ+2.05),mira:new THREE.Vector3(RX,.05,RZ-.05)};
  const camPos=VISTA.pos.clone(),camMira=VISTA.mira.clone();let camObj=VISTA;
  cam.position.copy(camPos);cam.lookAt(camMira);
  // estado de giro
  const S={theta:0,omega:.35,giro:null,bolaEn:null};
  const cosas=[];// animaciones sueltas
  let vivo=true,ult=performance.now();
  function cuadro(now){
    if(!vivo)return;const dt=Math.min(.05,(now-ult)/1000);ult=now;
    // rotor
    if(S.giro){const g=S.giro;const t=(now-g.t0)/1000;S.theta=g.th0+g.wi*t+g.B*g.tau*(1-Math.exp(-t/g.tau));
      if(t>=g.T){if(!g.listo){g.listo=1;g.res()}}
      ponerBola(t,g);
    }else{S.theta+=S.omega*dt;if(S.bolaEn!==null)bolaEnBolsillo(S.bolaEn,0)}
    rotor.rotation.y=S.theta;
    // cámara suave
    camPos.lerp(camObj.pos,1-Math.pow(.02,dt));camMira.lerp(camObj.mira,1-Math.pow(.02,dt));cam.position.copy(camPos);cam.lookAt(camMira);
    for(let i=cosas.length-1;i>=0;i--){if(cosas[i](now)===false)cosas.splice(i,1)}
    renderer.render(scene,cam);requestAnimationFrame(cuadro);
  }
  const yPista=r=>r>=.88?.12+(Math.min(r,1.07)-.88)/.19*.11:r>=.73?.115:.085;
  function bolaEnBolsillo(i,salto){const f=i*a37-S.theta;const r=.655;bola.position.set(r*Math.sin(f),.085+.032+salto,-r*Math.cos(f))}
  function ponerBola(t,g){
    if(t>=g.Tl){const k=t-g.Tl;bolaEnBolsillo(g.idx,Math.abs(Math.sin(k*14))*.02*Math.exp(-k*5));return}
    const s=t/g.Tl;const e=1-Math.pow(1-s,2.1);let beta=g.b0+g.tot*e;
    let r=1.035,y;
    if(s>.6){const q=Math.min(1,(s-.6)/.3);r=1.035-(1.035-.655)*(q*q*(3-2*q))}
    y=yPista(r)+.032;
    if(s>.62){const q=(s-.62)/.38;const amp=.06*Math.pow(1-q,1.4);y+=Math.abs(Math.sin(q*Math.PI*7))*amp;beta+=Math.sin(q*Math.PI*9)*.07*(1-q)}
    bola.position.set(r*Math.sin(beta),y,-r*Math.cos(beta));
  }
  function girar(n,rapido){
    return new Promise(res=>{
      const idx=ORDEN.indexOf(n);const T=rapido?.9:7.2,Tl=rapido?.8:6.1;
      const wi=.35,B=rapido?2:3.2,tau=2.6,th0=S.theta;
      const thL=th0+wi*Tl+B*tau*(1-Math.exp(-Tl/tau));
      const b0=bola.position.length()>0?Math.atan2(bola.position.x,-bola.position.z):0;
      const meta=idx*a37-thL;let tot=((meta-b0)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);tot+=Math.PI*2*(rapido?1:5);
      S.bolaEn=null;S.giro={t0:performance.now(),th0,wi,B,tau,T,Tl,b0,tot,idx,res:()=>{S.giro=null;S.omega=wi;S.bolaEn=idx;res()}};
    });
  }
  bolaEnBolsillo(0,0);bola.position.set(1.035*Math.sin(.4),yPista(1.035)+.032,-1.035*Math.cos(.4));
  // fichas que se van o llegan
  function barrer(k,haciaJugador){const p=pilas[k];if(!p)return;delete pilas[k];const g=p.g;const z0=g.position.z,x0=g.position.x,t0=performance.now();
    const zf=haciaJugador?3.4:-3.2,xf=haciaJugador?x0:x0-1.2;
    cosas.push(now=>{const k2=Math.min(1,(now-t0)/700);const e=k2*k2;g.position.z=z0+(zf-z0)*e;g.position.x=x0+(xf-x0)*e;if(k2>=1){scene.remove(g);return false}})}
  function marcador(n){const c=CEL.find(c=>c.k==='n'+n);const p=centro(c);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.16,24),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.55,roughness:.1,emissive:'#ffc478',emissiveIntensity:.6}));m.position.set(p.x,.4,p.z);scene.add(m);const t0=performance.now();
    cosas.push(now=>{const k=(now-t0)/1000;m.position.y=Math.max(.08,.4-k*1.2);if(k>3.2){scene.remove(m);return false}})}
  requestAnimationFrame(cuadro);
  const onR=()=>ajusta();addEventListener('resize',onR);
  return {cv,celdaEn,marca,pila,quitaPila,barrer,marcador,girar,
    cerca(on){camObj=on?CERCA:VISTA},
    fin(){vivo=false;removeEventListener('resize',onR);renderer.dispose();cv.remove()}};
}

/* ---------- el juego ---------- */
GAMES.ruleta=function(el,args){
  if(!hayGL())return RULETA2D(el,args);
  return new Promise(async fin=>{
  const D=G.data;
  D.sobre=D.sobre??1800000;D.cambio=D.cambio||(G.flags.prudente?100000:200000);D.fichas=D.fichas??Math.min(D.cambio,D.sobre);D.vueltas=D.vueltas||0;D.giros=D.giros||0;D.racha=D.racha||0;D.noche=D.noche||[1800000];D.marcador=D.marcador||[];D.sis=D.sis||20000;D.ev=D.ev||{};
  let apuestas={},ficha=20000,girando=false,ultima={};
  el.innerHTML=`<div class="gwrap r3">
   <div id="r3Host" class="sangre"></div>
   <div class="ghead r3head"><div class="r3dato"><small>Fichas</small><b id="rFic"></b></div><div class="r3dato"><small>En la mesa</small><b id="rMesa"></b></div><div class="r3dato r3sobre"><small>En el sobre</small><b id="rSob"></b></div><span class="sp"></span>
     <div class="r3tote" aria-label="Últimos números"><small>Últimos</small><div id="rMarc"></div></div></div>
   <div id="rRes" class="r3res" aria-live="polite"></div>
   <div id="rTip" class="r3tip">Toca una ficha y después una casilla del paño, o arrástrala.</div>
   <div class="gfoot r3foot"><div id="rChips" class="r3chips"></div><span class="sp"></span>
     <button type="button" id="rCaja"></button><button type="button" id="rSis"></button><button type="button" id="rRep">Repetir</button><button type="button" id="rQuita">Quitar</button><button type="button" id="rIr">Irme</button><button type="button" id="rAuto" hidden>Seguir con el sistema</button><button type="button" class="pri" id="rGo">Girar</button></div></div>`;
  const $=s=>el.querySelector(s);
  let R;
  try{const THREE=await EM.tres();R=await escena(THREE,$('#r3Host'))}catch(e){console.error(e);el.innerHTML='';return RULETA2D(el,args).then(fin)}
  $("#rChips").innerHTML=FICHAS.filter(f=>f[0]<=LIM).map(([v,c,t])=>`<button type="button" class="chip chip3" data-v="${v}" style="--c:${c};--t:${v===10000?'#1f4fa0':t}" aria-label="Ficha de ${corto(v)}"><span>${corto(v).replace(' mil','')}</span><i>${v>=1000000?'':'mil'}</i></button>`).join('');
  const chips=[...el.querySelectorAll('.chip')];
  const selChip=v=>{ficha=v;chips.forEach(c=>c.classList.toggle('sel',+c.dataset.v===v))};selChip(20000);
  const total=()=>Object.values(apuestas).reduce((a,b)=>a+b,0);
  function pinta(){
    $('#rFic').textContent=fmt(D.fichas-total());$('#rMesa').textContent=fmt(total());$('#rSob').textContent=fmt(D.sobre-D.fichas);
    const enSobre=D.sobre-D.fichas,lote=Math.min(D.cambio,enSobre);
    $('#rCaja').textContent=lote>=MIN?`Ir a la caja (+${corto(lote)})`:'El sobre está vacío';$('#rCaja').disabled=girando||lote<MIN||D.forzado;
    $('#rRep').disabled=girando||D.forzado||!Object.keys(ultima).length||total()>0;
    $('#rAuto').hidden=D.giros<12||D.forzado;$('#rAuto').disabled=girando;
    $('#rMarc').innerHTML=D.marcador.slice(-10).reverse().map((n,i)=>`<span class="${colorDe(n)}${i===0?' ult':''}">${n}</span>`).join('');
    const s=D.sis;const nope=s>LIM||s>D.fichas;
    $('#rSis').textContent=s>LIM?'Sistema: pasa el máximo':s>D.fichas?'Sistema: faltan fichas':`Sistema: rojo ${corto(s)}`;$('#rSis').disabled=girando||nope||D.forzado;
    $('#rGo').disabled=girando||total()<MIN||D.forzado&&!apuestas.rojo&&total()<D.sobre;$('#rQuita').disabled=girando||!total()||D.forzado;
    $('#rIr').disabled=girando||D.irse||D.racha>0;$('#rIr').hidden=!!D.irse||D.racha>0;
    chips.forEach(c=>c.disabled=girando||D.forzado);
  }
  function pon(k,v){
    if(girando||D.forzado)return;
    const disp=D.fichas-total();if(v>disp){v=disp}
    if(v<=0){EM.toast(D.sobre-D.fichas>=MIN?'Se acabaron las fichas. Puedes ir a la caja.':'No quedan fichas ni plata en el sobre.');return}
    if((apuestas[k]||0)+v>LIM){v=LIM-(apuestas[k]||0);if(v<=0){EM.toast('Máximo de la mesa: doscientos mil por casilla.');return}}
    apuestas[k]=(apuestas[k]||0)+v;EM.sfx('ficha');$('#rRes').className='r3res';R.pila(k,apuestas[k]);$('#rTip').classList.add('oculto');pinta();
  }
  // tocar el paño
  const cv=R.cv;
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!girando)R.marca(R.celdaEn(e.clientX,e.clientY))});
  cv.addEventListener('pointerleave',()=>R.marca(null));
  cv.addEventListener('click',e=>{const c=R.celdaEn(e.clientX,e.clientY);if(c)pon(c.k,ficha)});
  chips.forEach(c=>{
    c.addEventListener('click',()=>selChip(+c.dataset.v));
    c.addEventListener('pointerdown',e=>{
      if(c.disabled)return;const v=+c.dataset.v;let ghost=null,moved=false;const sx=e.clientX,sy=e.clientY;
      const mv=ev=>{if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8){moved=true;ghost=c.cloneNode(true);ghost.classList.add('fantasma');document.body.appendChild(ghost)}if(ghost){ghost.style.left=ev.clientX-34+'px';ghost.style.top=ev.clientY-34+'px';R.marca(R.celdaEn(ev.clientX,ev.clientY))}};
      const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(ghost){ghost.remove();R.marca(null);const cel=R.celdaEn(ev.clientX,ev.clientY);if(cel)pon(cel.k,v)}};
      addEventListener('pointermove',mv);addEventListener('pointerup',up);
    });
  });
  $('#rCaja').onclick=()=>{const lote=Math.min(D.cambio,D.sobre-D.fichas);if(lote<MIN||girando)return;D.fichas+=lote;D.vueltas++;EM.sfx('moneda');EM.toast(`Cambias ${fmt(lote)} más. Vas ${D.vueltas} ${D.vueltas===1?'vez':'veces'} a la caja.`);pinta()};
  $('#rRep').onclick=()=>{for(const[k,v]of Object.entries(ultima))pon(k,v)};
  $('#rAuto').onclick=()=>noche();
  $('#rQuita').onclick=()=>{Object.keys(apuestas).forEach(k=>R.quitaPila(k));apuestas={};EM.sfx('ficha');pinta()};
  $('#rSis').onclick=()=>{const s=D.sis;if(apuestas.rojo){R.quitaPila('rojo');delete apuestas.rojo}pon('rojo',s)};
  $('#rIr').onclick=async()=>{
    D.irse=1;pinta();girando=true;
    if(D.sobre>1800000){await EM.phone('Tavo',['< ¿y si sigue un rato?','< la racha está caliente','< no la deje enfriar'],'wa');await R0.irmeBien()}
    else{await R0.irmeMal1();await R0.irmeMal2()}
    D.racha=Math.max(D.racha,0);D.honeyFin=1;EM.hideBox();girando=false;pinta();
  };
  function pago(n){let p=0;for(const[k,v]of Object.entries(apuestas)){if(k==='n'+n)p+=v*36;else if(n!==0){if(k==='rojo'&&ROJOS.has(n)||k==='negro'&&!ROJOS.has(n)||k==='par'&&n%2===0||k==='impar'&&n%2===1||k==='bajo'&&n<=18||k==='alto'&&n>=19)p+=v*2;if(k==='d1'&&n<=12||k==='d2'&&n>12&&n<=24||k==='d3'&&n>24)p+=v*3}}return p}
  const gana=(k,n)=>k==='n'+n||n!==0&&(k==='rojo'&&ROJOS.has(n)||k==='negro'&&!ROJOS.has(n)||k==='par'&&n%2===0||k==='impar'&&n%2===1||k==='bajo'&&n<=18||k==='alto'&&n>=19||k==='d1'&&n<=12||k==='d2'&&n>12&&n<=24||k==='d3'&&n>24);
  function elige(quiere){
    const T=total(),nets=[];for(let n=0;n<=36;n++)nets.push([n,pago(n)-T]);
    if(quiere==='cero'&&nets[0][1]<0)return 0;
    if(quiere==='gana'){const g=nets.filter(x=>x[1]>0).sort((a,b)=>a[1]-b[1]);if(g.length){const m=g[0][1];const c=g.filter(x=>x[1]===m);return c[Math.floor(Math.random()*c.length)][0]}}
    let p=nets.filter(x=>x[1]<0);
    if(p.length){const lo=Math.min(...p.map(x=>x[1]));let c=p.filter(x=>x[1]===lo&&x[0]!==0);if(!c.length)c=p.filter(x=>x[1]===lo);if(apuestas.rojo){const neg=c.filter(x=>x[0]!==0&&!ROJOS.has(x[0]));if(neg.length)c=neg}return c[Math.floor(Math.random()*c.length)][0]}
    const m=Math.min(...nets.map(x=>x[1]));const c=nets.filter(x=>x[1]===m);return c[Math.floor(Math.random()*c.length)][0];
  }
  async function girar(){
    girando=true;R.marca(null);pinta();D.giros++;
    const n=Math.floor(Math.random()*37); /* ruleta honesta: 37 casillas, todas igual de probables */
    ultima={...apuestas};
    const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    $('#rRes').innerHTML='<span class="pal">No va más</span>';$('#rRes').className='r3res ver aviso';
    R.cerca(true);EM.sfx('bola');
    const tk=setInterval(()=>EM.sfx('tic'),260);setTimeout(()=>clearInterval(tk),rm?700:5600);
    await R.girar(n,rm);clearInterval(tk);
    await wait(rm?100:500);
    const T=total(),P=pago(n);
    D.sobre=D.sobre-T+P;D.fichas=D.fichas-T+P;D.marcador.push(n);D.noche.push(D.sobre);
    const col=colorDe(n);
    $('#rRes').innerHTML=`<span class="num ${col}">${n}</span><span class="pal">${col}</span>`;$('#rRes').className='r3res ver '+col;
    const neto=P-T;EM.sfx(neto>0?'gana':'pierde');
    await wait(rm?200:900);
    R.cerca(false);R.marcador(n);
    await wait(rm?100:700);
    Object.keys(apuestas).forEach(k=>R.barrer(k,gana(k,n)));
    EM.toast(neto>0?`Ganas ${fmt(neto)}`:neto<0?`Pierdes ${fmt(-neto)}`:'Quedas igual');
    if(apuestas.rojo){D.sis=ROJOS.has(n)?20000:apuestas.rojo*2}
    if(neto<0)D.racha++;else if(neto>0)D.racha=0;
    apuestas={};pinta();
    await wait(600);
    const ev=D.ev;
    if(neto>0&&!ev.g1){ev.g1=1;await R0.gana1()}
    else if(neto>0&&D.noche.length>2&&D.noche[D.noche.length-2]<D.noche[D.noche.length-3]&&!ev.rec){ev.rec=1;await R0.recupera()}
    if(n===0&&!ev.c0){ev.c0=1;await EM.say('crupier','Cero.','c0-r13');await R0.cero()}
    if(D.sobre>=1900000&&!ev.tv){ev.tv=1;EM.hideBox();await EM.phone('Tavo',['< y qué??','< cuánto va','> '+arriba(D.sobre-1800000),'< VE','< se lo dije','< a mí la suerte me quiere, lo que pasa es que es tímida','< a usted ni siquiera le da pena'],'wa')}
    if(D.racha===2&&!ev.r2){ev.r2=1;EM.hideBox();await EM.phone('Tavo',['< y???','< mande foto'],'wa');await R0.r2()}
    if(D.racha===4&&!ev.r4){ev.r4=1;await R0.r4()}
    if((D.sis>LIM)&&!ev.lim){ev.lim=1;await R0.limite();await R0.limite2()}
    else if(D.sis>D.sobre&&D.sobre>=MIN&&!ev.sp){ev.sp=1;await R0.sinPlata()}
    EM.hideBox();girando=false;
    if(D.sobre<MIN){return terminar()}
    if(D.fichas<MIN&&!ev.caja){ev.caja=1;EM.toast('Se acabaron las fichas. La caja está a diez pasos.',3200)}
    if(D.racha>=9&&!D.forzado){D.forzado=1;await R0.todo();EM.hideBox();apuestas={};if(D.sobre>D.fichas){D.vueltas++;D.fichas=D.sobre}let rest=D.fichas;const ks=['rojo','impar','bajo','d1','d2','d3'];for(const k of ks){if(rest<=0)break;const v=Math.min(rest,LIM);apuestas[k]=v;R.pila(k,v);rest-=v}pinta();await wait(900);return girar()}
    if(D.forzado){D.forzado=0;D.racha=0;D.sis=20000;if(D.sobre<MIN)return terminar()}
    EM.save();pinta();
  }
  /* La noche sigue sola con el sistema de Dani, con la misma ruleta honesta, hasta que no queda nada.
     Dani no se va: es la historia. Lo que cambia según la suerte es cuánto dura la noche. */
  async function noche(){
    if(girando)return;girando=true;Object.keys(apuestas).forEach(k=>R.quitaPila(k));apuestas={};pinta();
    $('#rTip').classList.remove('oculto');let k=0;
    while(D.sobre>=MIN&&k<20000){
      k++;D.giros++;
      if(D.fichas<Math.min(D.sis,LIM)&&D.sobre>D.fichas){const l=Math.min(D.cambio,D.sobre-D.fichas);D.fichas+=l;D.vueltas++}
      let ap={};
      if(D.sis<=LIM&&D.sis<=D.fichas)ap.rojo=D.sis;
      else{let r=D.sobre;if(D.sobre>D.fichas){D.fichas=D.sobre;D.vueltas++}for(const c of ['rojo','impar','bajo','d1','d2','d3']){if(r<=0)break;const v=Math.min(r,LIM);ap[c]=v;r-=v}}
      const n=Math.floor(Math.random()*37);apuestas=ap;const T=total(),P=pago(n);apuestas={};
      D.sobre+=P-T;D.fichas+=P-T;D.marcador.push(n);if(k%3===0)D.noche.push(D.sobre);
      if(ap.rojo&&Object.keys(ap).length===1)D.sis=ROJOS.has(n)?20000:ap.rojo*2;else D.sis=20000;
      if(k%4===0||D.sobre<MIN){$('#rTip').textContent=`La noche sigue. Giro ${D.giros}. En total: ${fmt(D.sobre)}.`;pinta();await wait(D.sobre>3000000?8:40)}
    }
    D.noche.push(D.sobre);D.sobre=Math.max(0,D.sobre);D.fichas=Math.max(0,D.fichas);pinta();await wait(900);return terminar();
  }
  async function terminar(){
    const c=['ninguna','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte'];
    G.data.txt=Object.assign(G.data.txt||{},{vueltas:D.vueltas<c.length?c[D.vueltas]:String(D.vueltas),giros:String(D.giros)});
    G.flags.vueltas=D.vueltas;G.flags.giros=D.giros;
    EM.save();await wait(900);G.flags.prologo=1;R.fin();fin()}
  $('#rGo').onclick=()=>{if(!girando&&total()>=MIN)girar()};
  pinta();
  if(D.forzado&&D.sobre<MIN)terminar();
})};
GAMES.ruleta2d=RULETA2D;
EM.T3={lienzo,grano,texMadera,hayGL};
})();
