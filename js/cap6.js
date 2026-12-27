/* Capítulo 6: Estrellas de Ámbar. */
EM.cap(6,{titulo:'Estrellas de Ámbar',fecha:'Agosto a noviembre',guion:`
@bg casa
@show valeria:cl:d
n: Valeria juega en el celular en la mesa del comedor. Yo trabajo en el portátil, enfrente. A veces levantamos la cabeza al mismo tiempo.
n: Su juego se llama Estrellas de Ámbar. Tiene una música que se queda pegada.
valeria/d: Me faltan treinta tiros para la lástima.
dani: ¿Para qué?
valeria/u: Así le dicen: si uno tira muchas veces sin que le salga, el juego le tiene lástima y se la da segura. Ámbar. La dorada.
@if ayudaTarea -> v6a
@goto v6b
# v6a
valeria/d: Hice la cuenta con las rayitas, como usted me enseñó. Casi seguro llego primero a la lástima que a la suerte.
n: Tiene la cartilla abierta al lado del celular. Hay un árbol de rayitas que se sale de la hoja.
# v6b
n: No le explico qué es la lástima. Yo tengo abierto el panel que decide en qué tiro llega.
@wa Andrés (estudio)
< Dani, buenas. Soy el sobrino de don Elkin.
< Mi tío dice que usted es bueno con los números.
< Le paso el panel del banner de diciembre. Lo lanzamos el viernes.
> listo
< Ojo con la cuenta regresiva. Eso vende solo.
@/wa
@game banner
@bg casa
@show valeria:cl:s
n: El viernes en la noche Valeria grita desde su cuarto. No grita de susto.
valeria/u: ¡Salió un banner nuevo! ¡Termina en seis horas!
@hide
n: A las dos de la mañana hay luz en la cocina.
@show valeria:cl:d
n: Valeria está sentada en el piso, contra la nevera, con el celular y la calculadora del colegio.
valeria: ¿Cuánta plata cree que son seis mil cuatrocientas ochenta gemas?
n: Lo sé al peso. Yo armé los paquetes.
@choice
- Decirle cuánto es en plata -> g6v | verdad+1, dijoPrecio
- «Son gemas. No son plata.» -> g6m | margen+1
# g6v
dani: Unos cuatrocientos mil. Y no alcanzan justo para cuarenta tiros. Sobran.
valeria: ¿Sobran?
dani: Siempre sobran. Para que compre el otro paquete.
n: Valeria apaga la calculadora. Se queda mirándola apagada.
valeria/d: ¿Y usted cómo sabe eso?
n: No contesto. Me sirvo un vaso de agua. No tengo sed.
@goto g6f
# g6m
valeria/s: Eso dice el juego. Que son gemas.
n: Vuelve a la calculadora. Suma con el pulgar, rápido. Le da una cifra que no me dice.
# g6f
@hide
@sfx motor
@bg casa
@show ramiro:cr:s valeria:cl:n
n: El domingo llega mi padrino con buñuelos. Es agosto. Nadie trae buñuelos en agosto.
valeria/s: Padrino, la de la moneda.
@sfx moneda
n: Le pasa la mano por la oreja. Saca la moneda. Valeria se ríe.
n: Esta vez él no mira para otro lado. Se queda mirándola reír.
ramiro: ¿Quiere saber cómo se hace?
valeria/u: ¿En serio?
n: Mi padrino le abre la mano despacio. La moneda está ahí, en la otra mano, desde el principio. Le enseña a esconderla entre dos dedos. Se le cae tres veces.
ramiro/s: Otra vez. No mire la moneda. Mire la cara del otro.
n: A la cuarta le sale. Valeria se ríe antes de que él termine de decirle que le salió.
n: Mi padrino saca el cuaderno negro. Escribe algo. Esta vez no lo cierra rápido.
valeria: Padrino, ¿y por qué nunca me sale la dorada en el juego?
@sfx papel
n: Él busca una servilleta en la bolsa de los buñuelos. Se la dibuja a ella, no a mí.
@nap gacha
@hide
@bg sala
n: Desde agosto, la caja de la sala pesa menos de lo que dicen las cuentas. Poquito. Lo suficiente para notarlo cuando uno cuenta dos veces.
n: Se lo atribuyo a Don Elkin. No le pregunto a nadie.
@bg carro 1
@show ramiro:cr:n
n: Mi padrino maneja más despacio que antes. Para en los semáforos en amarillo.
ramiro: ¿Cuánto debe Tavo?
dani: No sé bien. Ya no me contesta.
n: Pasa una cuadra.
ramiro: ¿Cuánto debe Tavo, Dani?
dani: Con el gota a gota, más de dos millones. Eso dicen.
n: Para el carro debajo de un poste. Saca el cuaderno y lo anota. No arranca hasta que termina.
@show ramiro:cr:cara
n: La luz del poste le cae de lado por la ventanilla. Es la primera vez en todo el año que le veo bien la cara. Es más vieja de lo que yo creía.
@hide
@if tavo>=1 -> conmoto
@bg tavo
@goto casatavo
# conmoto
@bg tavo 1
# casatavo
@wa Tavo
> parce todo bien?
> le escribí el lunes
> voy a pasar por su casa
= Entregado
@/wa
n: Dos chulitos grises. No se ponen azules en toda la semana.
@show madretavo:cr:n
n: Voy a la casa de Tavo un martes. Me abre la mamá.
madretavo: Salió, mijo. No sé a qué hora vuelve.
n: Detrás de ella, en el gancho de la entrada, está colgado el casco.
@img casco
@img
madretavo/d: Si lo ve, dígale que coma.
@hide
@bg casa
@show valeria:cl:n
n: En noviembre, Valeria me espera en la puerta del cuarto con las manos atrás.
@if dijoPrecio -> vp6
valeria: ¿Me presta trescientos ochenta? Es para una cosa del colegio.
@goto vp6f
# vp6
valeria: Ya sé que sobran gemas. Ya sé todo. ¿Me presta trescientos ochenta?
n: No me dice para qué. No hace falta.
# vp6f
n: Sé exactamente qué cosa. Yo puse el precio.
@choice
- Prestarle los trescientos ochenta -> presta | prestoVale
- No prestarle -> nopresta | noPresto
- «Sé para qué es. No te voy a prestar.» -> dice | noPresto, verdad+1
# presta
n: Se los paso. Me abraza rápido, de lado, como cuando era chiquita.
valeria/s: Usted es el mejor hermano del mundo.
n: Esa noche le sale la dorada en el tiro ochenta y uno. La oigo gritar a través de la pared.
@goto fin
# nopresta
valeria/f: Bueno.
n: Al otro día sus audífonos ya no están en la mesa del comedor. No me habla en tres semanas.
@goto fin
# dice
valeria/f: ¿Y usted qué sabe?
dani: Más de lo que quisiera.
n: Me mira un rato largo. Se va. Al otro día sus audífonos ya no están en la mesa del comedor.
n: No me habla en tres semanas.
# fin
@hide
@card Diciembre
@cap 7
`});
