/* Prólogo: Rojo. */
EM.cap(0,{titulo:'Rojo',fecha:'14 de diciembre',guion:`
@bg calle
@sfx motor
n: El sobre es de manila. Tiene la letra de mi mamá: «Cadena. Diciembre».
@img sobre
n: Lo llevo en el bolsillo de adentro de la chaqueta. Abulta.
@img
n: Un millón ochocientos. Los conté dos veces en el bus.
n: El video dura cuatro minutos. Tavo me lo mandó once veces.
@wa Tavo
< parce
< ya está allá??
< acuérdese: rojo
< el sistema de doblar, el del video
< le mete 20 al rojo. si pierde, dobla: 40
< si vuelve a perder, 80. y así
< cuando por fin sale rojo recupera todo y queda 20 arriba
< y vuelve a empezar con 20
< el man del video lleva tres meses viviendo de eso
> ya voy entrando
< a mí la suerte me quiere, lo que pasa es que es tímida
< a usted le va a dar pena con ella pero hágale
@/wa
@show portero:cr:n
portero: Cédula.
n: Se la paso. La mira más tiempo que a mí.
portero/s: Bienvenido al Lucero.
@hide portero
@bg salon
n: Adentro no hay ventanas. No hay relojes.
n: Hay máquinas que suenan aunque nadie les esté jugando.
n: Una señora con un termo de tinto juega dos máquinas a la vez. Cuando una le paga, no la mira. Mira la otra.
n: Al fondo, en la barra, un señor de chaqueta clara le da vueltas a una moneda entre los dedos. No tiene trago al frente.
@choice
- Ir derecho a la caja -> caja0
- Pedir algo en la barra -> barra0 | barra
# barra0
@show mesero:cr:n
mesero: ¿Qué se toma?
dani: ¿Cuánto vale una gaseosa?
mesero/s: Aquí adentro, nada. Invita la casa.
n: Me la sirve con hielo, en vaso de vidrio, con servilleta. En la panadería de mi mamá la servilleta se cobra.
n: El señor de la chaqueta clara se para antes de que yo llegue a la butaca de al lado. Deja la moneda en el mostrador, parada de canto.
n: No se cae.
n: Cuando vuelvo a mirar, ya no está la moneda.
@hide mesero
# caja0
@show cajera:cr:n
cajera: ¿Cuánto le cambio?
@choice
- Cien mil. El resto se queda en el sobre. -> cien0 | prudente
- Doscientos. Para no estar volviendo. -> dos0
# cien0
n: Cambio cien mil. El resto se queda en el sobre, por si acaso.
@goto mesa0
# dos0
n: Cambio doscientos mil. La cajera los cuenta con una sola mano, sin mirarlos.
cajera/s: Para no estar volviendo.
n: Es lo que yo iba a decir.
# mesa0
@hide cajera
@bg mesa
@show bigote:l:n
n: Encima de la mesa hay una pantalla con los últimos números. Rojo, negro, negro, rojo, cero, rojo, rojo, rojo.
n: Un señor de bigote los copia en un papelito. Lleva tres hojas por los dos lados.
cliente: Ya le toca al negro. Mírelo. Le toca.
n: Me siento a su lado. A mí no me hace falta papelito.
@show crupier:c:n
crupier: Buenas noches. Mínimo diez mil, máximo doscientos mil por casilla.
n: Saco el celular. Tengo el sistema anotado, para que no se me olvide en la emoción.
@notas Sistema
| 1. Rojo, 20.000.
| 2. Si pierdo: doblo.
| 3. Si gano: vuelvo a 20.000.
| 4. No parar en una mala racha.
@/notas
crupier: Hagan sus apuestas.
@hide crupier
@hide bigote
@game ruleta
@show crupier:c:n
crupier: No va más.
n: El crupier recoge el paño con el palo. Las fichas no hacen ruido al irse.
@if vueltas>=2 -> vuelta0
n: Volví a la caja una vez. La cajera tenía el fajo listo antes de que yo llegara.
@goto sobre0
# vuelta0
n: Volví a la caja {vueltas} veces. La última, la cajera ya no me preguntó cuánto.
# sobre0
n: Saco el sobre. Lo abro. Lo vuelvo a cerrar.
cliente: Le dije. Le tocaba al negro.
n: El señor de bigote dobla sus tres hojas y se las mete en el bolsillo de la camisa. Él tampoco le apostó al negro.
@hide crupier
@choice
- Revisar la billetera -> billetera0
- Preguntar si fían -> fiado0 | fiado
# billetera0
n: Cuarenta y tres mil y la tarjeta del estudiante. La tarjeta del estudiante no sirve aquí.
n: El cajero automático de la entrada me la devuelve con un pitido.
@goto salida0
# fiado0
dani: ¿Aquí fían?
cajera: No, joven. Aquí no.
n: Me lo dice como si le hubiera preguntado por el baño.
cajera: Arriba hay un señor que sí. Pero usted no lo necesita. Usted está muy joven.
n: No sé qué hay arriba. El edificio tiene un solo piso.
# salida0
@bg pasillo
n: Para salir hay que pasar otra vez por la caja. La cajera me sonríe como si yo fuera a cambiar algo.
n: Alguien me sostiene la puerta. Solo le veo la manga. Clara.
@show portero:cr:n
portero/s: Que vuelva pronto.
@hide portero
@bg calle
n: Afuera ya cerraron la panadería. La reja tiene un aviso escrito a mano: «Hay pandebono caliente».
n: Hace dos horas olía a eso. Ahora huele a mojado.
@bg bus
n: El bus de las once va casi vacío.
@wa Vale
< mi mamá pregunta q a qué horas llega
< y q si se acordó de pasar por la plata de doña Nubia
< y yo pregunto si me presta 20 pa recargar el juego jajaja
< es broma
< no es broma
@/wa
@choice
- «Ya voy. Todo bien.» -> mentira0 | valeMentira, verdad-1
- «Voy en el bus.» -> bus0
- No contestar -> silencio0 | valeSilencio
# mentira0
@wa Vale
> ya voy. todo bien
< 👍
< y lo de la recarga?
@/wa
n: No contesto eso.
@goto tavo0
# bus0
@wa Vale
> voy en el bus
< ok
< tiene cara de q le fue mal
< es broma, no lo estoy viendo
@/wa
@goto tavo0
# silencio0
n: Lo dejo en visto. Pongo el celular boca abajo en la pierna.
n: Vibra dos veces más contra mi rodilla.
# tavo0
@wa Tavo
< parce??
< cuánto sacó
..
< ???
>~ todo
>~ lo perdí tod
@/wa
n: Guardo el celular sin contestar.
n: Doblo el sobre en cuatro y lo meto en el bolsillo de la camisa.
@img sobreVacio
n: Ya no abulta.
@img
@pause 1.5
@cap 1
`});
