/* Capítulo 7: Novena, otra vez. Giro A, el tumbe largo, y los tres desenlaces. */
(function(){
const {HOOKS,G,fmt,esc,wait}=EM;
const abiertas=()=>Object.values(G.naps).filter(v=>v==='abierta'||v==='porque').length;
const ofrecidas=()=>Object.keys(G.naps).length;
/* La última página: nombres con cifras, con chulo o sin él. */
function lista(todo){
  const f=G.flags,v=G.vars,L=[];
  L.push(['Diciembre. La cadena de Rosa. Billetes nuevos.',1800000,1]);
  if(f.credito)L.push(['Tavo. Gota a gota.',2400000,1]);
  else if(f.ganchoMucho&&!f.bloqueado)L.push(['Tavo. Gota a gota.',2400000,1]);
  else if(f.avisado)L.push(['Tavo. Ahorros. La Jugada.',900000,1]);
  else if(!f.bloqueado)L.push(['Tavo. La Jugada.',1600000,1]);
  if((f.credito||f.ganchoMucho)&&!f.bloqueado||v.tavo<=-2)L.push(['Tavo. La moto.',null,0]);
  L.push([f.mirar?'Julián. Chaqueta azul. Sobre.':'Muchacho. Chaqueta azul. Sobre.',null,0]);
  if(f.prestoVale)L.push(['Valeria. 380.000.',null,0]);
  const extra=[['Wilmer. La Jugada.',340000],['Doña Ofelia. Rifa.',30000],['Los de la 40.',1100000],['Señor de la gorra. Dados.',85000],['Máquina 14. Junio.',2600000],['Don Lucho.',410000],['Yesid.',220000]];
  const n=Math.max(1,Math.min(extra.length,2+v.margen));
  extra.slice(0,n).forEach(e=>L.push([e[0],e[1],Math.random()<.5?1:0]));
  if(todo)L.forEach(l=>{if(l[1])l[2]=1});
  return L;
}
EM.listaCuaderno=lista;
async function pagina(lines){
  const c=EM.$('#cut');EM.sfx('papel');
  c.innerHTML=`<div class="ins" style="background:#141110;display:grid;place-items:center"><div style="width:600px;min-height:380px;border-left:16px solid #1b1b1b;padding:24px 34px;box-shadow:0 20px 50px rgba(0,0,0,.5);transform:rotate(1deg);background:repeating-linear-gradient(#efe8d8 0 35px,#c9d3e0 35px 36px)">${lines.join('')}</div></div>`;
  await EM.nextClick();c.innerHTML='';
}
const P=(t,st='')=>`<p style="font:500 29px/36px Caveat,cursive;color:#1d2a4a;margin:0;display:flex;gap:12px;${st}">${t}</p>`;
HOOKS.lista=async(a)=>{
  const todo=a[0]==='todo';const L=lista(todo);
  let tot=0;const rows=L.map(([t,m,ok])=>{if(m&&ok)tot+=m;return P(`<span style="flex:1">${esc(t)}</span><span>${m?fmt(m).slice(1):''}</span><span style="width:26px;color:#1f7a4f;font-weight:700">${ok?'✓':''}</span>`)});
  const total=L.reduce((s,l)=>s+(l[1]||0),0);
  const parcial=fmt(total).slice(1);const cortado=todo?parcial:parcial.slice(0,Math.max(3,parcial.length-4));
  rows.push(P(`<span style="flex:1;border-top:2px solid #1d2a4a;margin-top:6px">${todo?'':'= '}${cortado}${todo?' ✓':''}</span>`));
  G.data.listaTotal=total;G.data.listaPagado=tot;
  await pagina(rows);
};
HOOKS.ultima=async()=>{
  const muchas=abiertas()>=Math.max(3,Math.ceil(ofrecidas()*.6));
  const rows=[];
  if(G.flags.porque)rows.push(P('16 de diciembre. Preguntó por qué lo ayudaba. «Porque soy su padrino.»'));
  rows.push(P('Dani. La varianza. Se rió antes de que yo terminara.'));
  rows.push(P(' '));
  rows.push(P(muchas?'Dani. Preguntó por qué. Siempre preguntó por qué.':'Dani. Ya sabe dónde está el cero.'));
  await pagina(rows);
};
HOOKS.plan=async()=>{
  const S=(t,k)=>P(`<span style="${k==='tachado'?'text-decoration:line-through;text-decoration-thickness:3px;color:#7d7d7d':k==='tres'?'background:linear-gradient(transparent 40%,#1d2a4a 40%,#1d2a4a 44%,transparent 44%,transparent 52%,#1d2a4a 52%,#1d2a4a 56%,transparent 56%,transparent 64%,#1d2a4a 64%,#1d2a4a 68%,transparent 68%)':''}">${esc(t)}</span>`);
  await pagina([S('Paso 1. La rifa. Que gane al principio.','tachado'),S('Paso 2. La feria. Que vea que es fácil.','tachado'),S('Paso 3. La línea, a su nombre.','tachado'),S('Paso 4. La firma.','tachado'),S('Firma de la sala.','tres'),S('Paso 5. La caja.','tachado'),S('Paso 6. Diciembre.','tachado')]);
};
HOOKS.pistas=async()=>{
  const f=G.flags,a=[],b=[];
  a.push(P('14 dic. Lucero. Le sostuve la puerta al salir. No me miró.'));
  a.push(P(f.barra?'Se tomó la gaseosa. La moneda no se cayó.':'No vino a la barra. Fue derecho a la caja.'));
  if(f.fiado)a.push(P('Preguntó si fiaban. Lo mandaron arriba. Bien.'));
  a.push(P(f.prudente?'Volvió a la caja cuatro veces. Cuenta. Eso sirve.':'Puso todo de una. No cuenta. Eso también sirve.'));
  a.push(P(f.porque?'16 dic. Preguntó por qué. El buñuelo grande para él.':'16 dic. Se comió el buñuelo. No preguntó nada.'));
  b.push(P(f.rifaVendido?'Rifa. El número tenía dueño. Igual sirve.':'Rifa. No salió vendido. No hizo falta ayudarle.'));
  b.push(P(f.mintioNubia?'Le mintió a la de la tienda. Rápido. Tiene con qué.':'23 dic. Billetes nuevos. Que Rosa los cuente.'));
  if(f.gancho)b.push(P('Feria. Que Dani vea que Tavo gana.'));
  if(f.devolviCambio)b.push(P('Le devolvió el cambio a Elkin. Corregir eso.'));
  b.push(P('La Jugada. El bono lo diseñó él. Él cree que lo diseñó él.'));
  if(f.ayudaTarea)b.push(P('Valeria. Las rayitas. Él le enseñó. Yo le enseñé a él.'));
  await pagina(a);await pagina(b);
};
HOOKS.suma=async()=>{
  const t=G.data.listaTotal||1800000;const veces=Math.max(2,Math.round(t/1800000));
  await EM.say('n',`Sumo con el celular, renglón por renglón. Da ${fmt(t)}.`,'c7-suma1');
  await EM.say('n',`La primera línea es la plata del rojo. El total es ${veces} veces esa primera línea.`,'c7-suma2');
  await EM.say('n','La primera línea es la única que yo sabía.','c7-suma3');
};
HOOKS.fin=async(k)=>{
  const st=EM.$('#stage');EM.$('#hud').hidden=true;EM.hideBox();
  await wait(2500);EM.fx('negro');await wait(3500);
  const c=EM.$('#card');c.hidden=false;
  try{localStorage.setItem('elmargen-v1-fin-'+k,'1')}catch(e){}
  const NF={pagar:'Lo que se paga',servilleta:'La servilleta',aprendiz:'El aprendiz'};let nf=0;try{nf=Object.keys(NF).filter(x=>localStorage.getItem('elmargen-v1-fin-'+x)).length}catch(e){}
  c.innerHTML=`<div style="max-width:900px"><small class="cKick">Final · ${NF[k]||''}</small><h2>El margen</h2><p class="small" style="opacity:.7;margin-top:6px">Finales encontrados: ${nf} de 3</p><p style="margin-top:28px;font-size:26px;font-style:normal">Si apostar te está quitando más de lo que te da, a ti o a alguien cercano, hablarlo con alguien de confianza es un buen primer paso.</p><p style="font-size:22px;font-style:normal;margin-top:22px">Las servilletas quedan guardadas en el título. Puedes volver a cualquier capítulo y decidir distinto.</p><button type="button" id="finT" style="margin-top:30px">Volver al título</button></div>`;
  EM.fx('luz');
  await new Promise(r=>c.querySelector('#finT').onclick=r);
  c.hidden=true;c.innerHTML='';EM.hideChar();EM.setImg(null);
  try{localStorage.setItem('elmargen-v1-fin-'+k,'1')}catch(e){}
  EM.titulo();
};
})();

EM.cap(7,{titulo:'Novena, otra vez',fecha:'16 de diciembre',guion:`
@bg patio
@sfx luces
n: La novena empieza a las ocho. A las ocho y media todavía no ha empezado.
@show rosa:cr:n
n: Mi mamá corta la natilla en cuadritos iguales. El bombillo que parpadeaba el año pasado sigue parpadeando.
@if margen>=4 -> llamaTemprano
@goto espera
# llamaTemprano
@sfx timbre
n: El celular vibra en el bolsillo. Dice «Don Elkin». No contesto. Deja de vibrar. Vuelve a vibrar.
# espera
@show valeria:l:n
valeria: ¿Y el padrino?
rosa/l: Ya llegará. Siempre llega.
@hide rosa
n: Valeria se sienta a mi lado con el celular. En la pantalla brilla el mismo anuncio de siempre. Noche de Ámbar. Doble de estrellas, solo hasta las doce.
valeria: Me faltan dos tiros para la garantizada. ¿Usted qué haría?
@choice
- «Préstamelo. Te muestro algo.» -> v7m | verdad+1,v7mostro
- «Puede ser. Hay que tener fe.» -> v7f | margen+1
- No decir nada -> v7n
# v7m
n: Abro el menú que nadie abre. Letra gris, en una pestaña que dice Información.
n: Le señalo la línea de la estrella dorada. Tiene un cero, una coma y otro cero antes del primer número que no es cero.
valeria: ¿Eso es poquito?
dani: Es poquito.
n: Mira la pantalla un rato largo. No cierra el juego. Pero tampoco compra.
@goto v7fin
# v7f
valeria: Esa frase no es del padrino.
dani: ¿De quién es?
valeria: De Tavo. Él la dice cuando pierde.
n: Compra los dos tiros. Le salen dos estrellas grises.
@goto v7fin
# v7n
n: No digo nada. Ella decide sola. Se oye la musiquita de la ruleta del juego, que es igual a la de una ruleta de verdad.
# v7fin
@show rosa:cr:n
n: A las nueve no ha llegado. No se oye ningún carro toser.
n: Salgo a la calle a buscar señal. No necesito señal.
@hide
@bg calleNoche 1
n: Su carro está parqueado frente a la casa. Las llaves están puestas.
n: En el vidrio de atrás hay un letrero de cartulina.
@img cartel
n: El número es el mío. Escrito a mano.
@img
@choice
- Arrancar el letrero -> c7a | arranco
- Dejarlo donde está -> c7d
# c7a
n: Lo despego con la uña. La cinta deja dos cuadritos blancos en el vidrio. Doblo la cartulina en cuatro y me la meto en el bolsillo de atrás.
n: Abulta.
@goto c7b
# c7d
n: Lo dejo. Que lo vea el que pase. Es mi número y es mi nombre, y eso ya no lo arregla una uña.
# c7b
n: El carro huele a pino. Abro la guantera. El cuaderno negro está ahí, encima de los papeles del seguro.
@call cuaderno 14 de diciembre.|Rojo. Sobre de manila. 19 años. Ahijado.
n: La fecha es la de la noche del casino. Yo no le conté a nadie la fecha.
n: Las páginas que siguen son un plan. Paso por paso.
@call plan
n: Todos los pasos están tachados. Todos menos uno. Tiene encima tres rayas que no alcanzan a borrarlo.
n: Paso las hojas. Nombres de gente que no conozco. «Doña Marta. El 7. Lo dijo antes que yo.» Después, mi nombre, muchas veces.
n: Hay cosas que solo sabíamos él y yo. Hay cosas que creí que solo sabía yo.
@call pistas
n: No tachó ninguna de esas. No hacía falta. Ya habían pasado.
@call ultima
n: La última página es una lista.
@call lista
n: Abajo hay una suma sin terminar. El bolígrafo se quedó sin tinta, o él se quedó sin algo.
@choice
- Terminar la suma -> s7s | sumo
- Cerrar el cuaderno -> s7c
# s7s
@call suma
@goto s7f
# s7c
n: No la termino. Sé sumar. Por eso no la termino.
# s7f
@if curiosidad>=1 -> servilleta
@goto guarda
# servilleta
n: Entre las dos últimas hojas hay una servilleta doblada. Es nueva.
@nap justo
# guarda
n: El carro sigue oliendo a pino. Afuera, en la casa, alguien se equivoca en un villancico y todos se ríen.
@choice
- Guardarme el cuaderno en la chaqueta -> k7g | cuadernoMio
- Dejarlo en la guantera -> k7d
# k7g
n: Me lo meto en el bolsillo de adentro de la chaqueta. Donde iba el sobre. Cabe justo.
@goto vuelvo
# k7d
n: Lo dejo encima de los papeles del seguro, como estaba. Cierro la guantera despacio, para que no suene.
# vuelvo
@bg patio
@show rosa:cr:n valeria:l:n
@if tavo>=1 -> tavoviene
@goto mesa
# tavoviene
@show tavo:cl:n
n: Tavo está en el patio. Llegó caminando. Ayuda a mi tía a cargar sillas plásticas, de a cuatro.
n: Nadie le pregunta por la moto. Él tampoco la menciona.
@hide tavo
# mesa
n: Vuelvo a mi puesto. Al lado de mi plato de natilla hay una moneda de quinientos.
@img monedaNatilla
n: Nadie la vio llegar.
@img
~: Ven, ven, ven, ven a nuestras almas…
n: Empiezan los gozos. Mi mamá reparte las hojitas. En la mesa de al lado está el talonario de la rifa de los aguinaldos, que nadie ha querido organizar.
@if !arranco -> cartelLlama
@goto elkinVibra
# cartelLlama
@sfx timbre
n: El celular vibra. Un número que no tengo guardado. Contesto sin pensar.
n: Es un señor. Pregunta si el carro gris de la cuadra es mío. Que vio el letrero. Que cuánto.
n: Cuelgo. Mi mamá me mira desde la otra punta de la mesa. Sigue cantando.
# elkinVibra
@sfx timbre
n: En el bolsillo, el celular vuelve a vibrar. Don Elkin.
@choice
- Acercarme a mi mamá -> pagar
- Tomar el talonario de la rifa -> rifa
- Contestar el celular -> aprendiz
# pagar
@hide valeria
@show rosa:c:n
n: Me paro detrás de mi mamá. Ella sigue cantando. Le hablo bajito, debajo del villancico.
n: Le cuento todo. El sobre, el rojo, la rifa, los billetes nuevos, la sala, la firma.
n: No me interrumpe. Termina el gozo.
n: No dice nada. Va a la cocina y vuelve con la libreta de cuadritos.
n: Pasa las hojas hasta el final de la cadena. Escribe mi nombre debajo del de doña Fabiola. Al lado, una cuota mensual. La cuenta da para muchos años.
n: Me pasa el lápiz para que firme. Firmo.
@if cuadernoMio -> pCu
@goto pTa0
# pCu
n: Saco el cuaderno negro de la chaqueta y lo pongo al lado de la libreta. Ella lo mira. No lo abre. Lo empuja de vuelta hacia mí con dos dedos.
rosa: Eso no es de esta casa.
# pTa0
@if tavo>=1 -> pTavo
n: La silla plástica que mi tía guardó para Tavo sigue vacía al final de la noche.
@goto pFin
# pTavo
n: Tavo me ve firmar desde la puerta. No pregunta qué firmé.
# pFin
@game rifa justa
@show valeria:cl:s
valeria/s: Mire, ya me sale.
@sfx moneda
n: Valeria me pasa la mano junto a la oreja y saca la moneda de quinientos.
n: No miro la moneda. Miro la cara de ella.
@hide
@bg calle
n: En febrero empiezo a madrugar a la panadería. A las cuatro y media ya hay que tener el horno prendido.
n: El dueño me paga los sábados, en efectivo. Le paso la plata a mi mamá el mismo sábado, sin abrir el sobre.
n: Ella lo abre delante de mí y la cuenta despacio. Escribe la cifra en la línea de mi nombre y le pone la fecha.
n: Una vez le sobraron dos mil. Me los devolvió.
@if luciaSabe -> pLu
@goto pVa
# pLu
@show lucia:cr:n
n: Un sábado entra Lucía a comprar pan. Uniforme blanco, ojeras de turno.
lucia: ¿Usted trabaja aquí ahora?
dani: Desde febrero.
lucia/s: Aquí sí le creo.
n: Le empaco el pan. Le cobro lo que vale.
@hide lucia
# pVa
@if noPresto -> pVn
n: Valeria todavía juega Estrellas de Ámbar. Una noche la veo contar con los dedos antes de comprar. Compra igual. Pero contó.
@goto pPo
# pVn
n: En enero, Valeria vuelve a dejar los audífonos en la mesa del comedor. No hablamos de eso.
# pPo
n: En marzo llega una postal sin remitente. Es la foto de un pesebre en una iglesia de otra ciudad. Los Reyes Magos están detrás de una montaña de papel.
n: Mi mamá la mira por los dos lados. La mete en la libreta de cuadritos, en la página de la cadena.
n: No me la muestra otra vez. Yo tampoco le pregunto.
@fin pagar
# rifa
@hide
n: Tomo el talonario. Cien números, del 00 al 99.
n: Esta vez escribo en la portada para qué es. Con letra grande.
@game rifa justa
@if verdad<=0 -> pocos
@goto rifaTavo
# pocos
n: Pocos vecinos compran. Algunos me miran el talonario y después me miran a mí.
# rifaTavo
@if tavo<=-1 -> madreTavo
@goto rifaFin
# madreTavo
@show madretavo:cr:n
n: La mamá de Tavo trae una olla de natilla. La deja en la mesa y se va antes de los gozos. No saluda.
@hide madretavo
# rifaFin
n: Escribo lo que recogimos en el tablero de la tía, con tiza. Es una cifra honesta.
n: Está muy lejos de la suma del cuaderno.
@show valeria:cl:n
valeria: ¿Y eso qué es?
n: Tomo una servilleta. Dibujo un círculo y lo lleno de rayitas. Treinta y siete. Relleno una sola.
n: Se la paso a Valeria.
valeria: ¿Y la que está rellena?
dani: Esa es la de la casa.
valeria: Una sola.
dani: Una sola. No necesita más.
n: La dobla en cuatro y se la guarda en el bolsillo de la sudadera. Abulta un poquito.
@hide
@bg parroquia
n: En enero pego en la puerta de la parroquia las cuentas de la rifa, al lado de las de Lucía del año pasado. Las de ella ya están amarillas.
n: Lo recogido. Lo que costó el premio. Lo que falta. Lo que falta es la línea más larga.
@if cuadernoMio -> sCu
@goto sLe
# sCu
n: El cuaderno negro está en el cajón de mi mesa de noche, debajo de las medias. No lo he vuelto a abrir. Tampoco lo he botado.
# sLe
n: Un señor se para a leer. Lee hasta abajo. Se va sin decir nada. El domingo vuelve y compra dos números de la rifa siguiente.
@if luciaSabe -> sLu
@goto sFi
# sLu
@show lucia:cr:n
lucia: Le faltó una línea.
dani: ¿Cuál?
lucia: Lo que se quedó la casa.
dani: Nada.
lucia/s: Entonces escríbalo. Nada también es una cifra.
n: Saco el marcador. Escribo: «La casa: $0».
@hide lucia
# sFi
@fin servilleta
# aprendiz
@hide
@sfx timbre
n: Contesto.
elkin: Mijo. Me imagino que ya leyó el cuaderno.
n: No le pregunto cómo sabe.
elkin: La caja que se llevó Ramiro era de la sala. Y la sala está a su nombre.
elkin: Yo no le voy a cobrar eso. Usted sigue trabajando conmigo, y lo que falta se paga solo.
n: Al fondo, en el patio, siguen los gozos.
dani: Listo, don Elkin.
@call lista todo
n: En enero, la lista ya tiene chulos en todas las líneas que tienen cifra.
@bg mesa
n: En la barra del Lucero hay una butaca desde donde se ve toda la mesa.
n: Tengo una moneda de quinientos entre los dedos. La paso de un lado al otro sin mirarla.
n: Un muchacho cambia cien mil en fichas. El resto lo deja en un sobre, en el bolsillo de adentro de la chaqueta.
n: Pone veinte mil al rojo.
n: Gana. Vuelve a poner veinte mil. Gana otra vez. Se ríe solo, con la boca cerrada.
n: Mi mamá ya no me pregunta a qué horas llego. Me deja la comida en el horno, con un plato encima.
n: Valeria me dice «padrino» cuando me quiere molestar. Ya no lo dice para molestarme.
n: El muchacho pierde. Dobla. Pierde. Dobla.
n: Nadie en la mesa mira la cara de nadie. Todos miran la bola.
n: Yo no.
@if cuadernoMio -> aCu
n: Abro un cuaderno negro nuevo. Escribo la fecha.
@goto aFi
# aCu
n: Abro el cuaderno de Ramiro en la primera hoja en blanco. Su letra se acaba y empieza la mía. Se parecen más de lo que me gustaría.
n: Escribo la fecha.
# aFi
@fin aprendiz
`});
