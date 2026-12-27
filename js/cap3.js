/* Capítulo 3: La feria. */
EM.cap(3,{titulo:'La feria',fecha:'Enero',guion:`
@bg feria
@sfx luces
n: Las fiestas del barrio son tres noches de papayera, pólvora y gente que se encuentra después de un año.
@show ramiro:cr:s
n: Mi padrino alquiló un puesto entre el de las empanadas y el de las argollas. Trajo un vaso de cuero, dos dados del tamaño de una mandarina y un tablero de triplex sin pintar.
ramiro: La gente no juega a los dados. Juega a las sumas que usted le pinte.
dani: ¿Y cuáles pinto?
ramiro/s: Las que se vean muchas.
n: Me pasa un tarro de pintura roja y una brocha. Se queda mirando cómo la abro.
@hide
@sfx motor
@bg tavo 1
@show tavo:cl:s
tavo: ¡Parce! ¡Mi socio de la ruleta!
n: Llega en la moto, con el casco en el codo. La parquea en el andén, al lado del puesto, como si el andén fuera suyo.
tavo/s: Me dijo su padrino que necesitaban a alguien con suerte.
n: Mi padrino le da la mano. Le deja algo en la palma. Tavo se lo mete al bolsillo sin mirarlo.
@hide
@bg feria
@game dados
@if gancho>=2 -> mucho
@if gancho>=1 -> poco
# nada
n: Sin nadie que gane adelante, la fila tarda en armarse. Pero se arma.
@goto noche
# poco
n: Cada tanto Tavo gana un parlante y lo levanta por encima de la cabeza. La fila crece detrás de él.
@goto noche
# mucho
n: Tavo gana toda la noche. La gente le aplaude. Una señora le pide que le sople los dados.
tavo/s: A mí la suerte me quiere. Lo que pasa es que es tímida.
# noche
@show lucia:r:n
n: Al lado, Lucía atiende las argollas. Sus premios valen lo que recoge: cuando se le acaban, cierra.
n: Tiene menos fila.
lucia/l: ¿Su puesto es de su padrino o suyo?
dani: De los dos.
lucia: Ese señor no deja de mirar a la gente justo antes de que tire.
n: Miro a mi padrino. Está mirando a un niño que sacude el vaso. No mira los dados.
@hide lucia
@show valeria:cl:s
valeria: ¡Una foto del puesto! Padrino, venga, salga.
@show ramiro:cr:n
ramiro/s: Yo salgo feo en las fotos.
n: Se agacha a buscar algo debajo del tablero hasta que Valeria baja el celular.
@hide valeria
@show elkin:c:n
n: Un señor de guayabera se acerca al puesto. No juega. Pide una cerveza del balde de las empanadas.
elkin: ¿Tiene cambio de cien?
@choice
- Pedirle cambio a Lucía -> e3c | verdad+1, devolviCambio
- «No tengo, don.» -> e3n | margen+1
# e3c
n: Lucía abre una caja de galletas. Tiene los billetes ordenados por color, los de dos mil aparte. Me cambia sin preguntar para quién.
n: Le doy noventa y cinco mil exactos. Los cuenta. Es el primero en toda la noche que cuenta lo que le dan.
elkin/s: Mire. Gente que da las vueltas completas.
n: Se guarda los billetes en el bolsillo de la guayabera, sin doblarlos. Mira los dados un rato largo.
@goto e3f
# e3n
n: Nadie tiene cambio de cien en una feria. Yo tengo, en el bolsillo de atrás. No los saco.
elkin/s: Entonces quédese con eso. Ya me lo devuelve en otra cosa.
n: Pone el billete encima del tablero, entre el siete y el ocho. Mira los dados un rato largo.
# e3f
elkin/s: Bonitos dados. ¿Son suyos, Ramiro?
ramiro: Son del puesto, don Elkin.
n: Mi padrino no se agacha esta vez.
@hide elkin
@hide ramiro
@show lucia:cr:n
n: A las once, Lucía ya no tiene premios. Desarma el puesto antes que todos.
n: Mete los palos de las argollas en un costal y saca una libreta del bolsillo del delantal.
lucia: Doscientas catorce argollas, a mil. Doscientos diez mil en premios.
dani: ¿Y para qué monta un puesto que no le deja?
lucia/s: Me dejó cuatro mil. Y doscientas catorce personas que vuelven mañana.
n: Anota la cifra. Subraya el cuatro mil dos veces, como si fuera mucho.
@choice
- «¿Y la cirugía de su abuela?» -> l3a | lucAbuela
- Comprarle la última argolla -> l3r | argolla
# l3a
lucia/d: En marzo. Si alcanzo.
n: No dice cuánto le falta. Mira mi tablero. Mira la pila del lado de la casa.
lucia: Su puesto deja más, ¿cierto?
dani: Más o menos.
lucia/s: No. Más.
n: No lo dice con rabia. Lo dice como quien lee una báscula.
@goto l3f
# l3r
dani: Véndame una.
lucia/s: Ya no tengo premios. Le estaría vendiendo aire.
dani: Igual.
n: Me pasa una argolla verde, de plástico. No me cobra.
lucia/s: Esa no la tire. Esa es la que no se pierde.
n: Me la guardo en la chaqueta. No sé por qué se la recibo.
# l3f
@hide lucia
@bg feria
@show ramiro:cr:n
n: A las doce cierran la papayera. Contamos sobre el tablero.
dani: No entiendo. Ganó gente toda la noche y la pila es más alta de este lado.
@sfx papel
n: Saca una servilleta del balde de las empanadas.
@nap dados
ramiro/s: El siete, mijo. El siete trabaja para nosotros y nadie le paga.
n: Abre el cuaderno negro y escribe algo. Lo cierra antes de que yo lea. Alcanzo a ver la primera página.
@call cuaderno Doña Marta. El 7. Lo dijo antes que yo.|Señor de la gorra. Sopló los dados. Volvió tres veces.
@hide
@bg tavo 1
@show tavo:cl:s
n: Tavo me espera en la moto. Le paso su parte en un fajo doblado.
tavo/s: Parce. Por fin la suerte me está mirando.
@choice
- «Tavo, esos dados no eran los suyos.» -> verdad | tavo+1, verdad+1
- «Me alegra, parce.» -> alegra
# verdad
tavo/s: ¿Y qué? Igual gané. Usted vio cómo me aplaudían.
n: Se ríe. Se pone el casco.
tavo: Eso no lo hace cualquiera, parce. Que le aplaudan a uno.
@goto fin
# alegra
tavo/s: Ya era hora. Me debía una.
# fin
@sfx motor
n: Arranca. La moto tose dos veces antes de agarrar.
@hide
@card Febrero
@cap 4
`});
