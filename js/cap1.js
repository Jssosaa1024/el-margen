/* Capítulo 1: Novena. Escena del documento de diseño, con las acotaciones vueltas narración o movimiento. */
EM.cap(1,{titulo:'Novena',fecha:'16 de diciembre',guion:`
@bg patio
@sfx luces
n: La novena empieza a las ocho. A las ocho y media todavía no ha empezado.
@show rosa:cr:n
n: Mi mamá corta la natilla a ojo, y todos los cuadritos le salen del mismo tamaño. Lleva doce años administrando la cadena y nunca le ha faltado un peso.
n: El sobre sigue en el armario, detrás de las cobijas. Lo revisé esta mañana. Sigue siendo un sobre.
rosa: ¿Usted no va a comer?
dani: Ahorita.
rosa/f: Ahorita se acaba.
n: Me pone un plato en la mano. No se va enseguida. Me arregla el cuello de la camisa. No estaba torcido.
rosa: ¿Pasó donde doña Nubia?
@choice
- «Sí. Ya está con lo demás.» -> n1m | verdad-1, mintioNubia
- «Mañana paso.» -> n1v
# n1m
rosa/l: Bueno.
n: Mi mamá cuenta las tazas de chocolate con el dedo. Cuenta dos veces la misma.
@goto n1f
# n1v
rosa/f: Mañana es diecisiete. Usted sabe que el veinticuatro es el veinticuatro.
dani: Sí, señora.
# n1f
gladys: ¡Rosa! ¿El 24 le toca a Fabiola?
rosa/l: Le toca a Fabiola.
gladys: Esa ya debe tener la lista del mercado hecha.
rosa/l: Desde noviembre.
n: Mi mamá no me mira. Yo miro la natilla.
@show valeria:l:n
@if valeMentira -> v1m
@if valeSilencio -> v1s
valeria: Anoche llegó a las doce. Yo estaba despierta.
dani: ¿Y?
valeria: Nada. Que yo estaba despierta.
@goto v1f
# v1m
valeria: Usted me escribió que todo bien.
dani: Todo bien.
valeria: Entonces por qué se acostó vestido, con chaqueta y zapatos. Usted nunca hace eso.
@goto v1f
# v1s
valeria: Anoche me dejó en visto.
dani: No tenía batería.
valeria/s: Tenía una rayita. Yo vi.
# v1f
@hide valeria
@sfx motor
@beat 1.6
@show valeria:l:s
valeria: Llegó el padrino.
n: Nadie lo invitó. Nadie se sorprende.
@show ramiro:cl:s
n: Camisa planchada, chaqueta clara. Demasiado elegante para ese carro tan viejo.
ramiro: Rosita. Traje buñuelos.
rosa: Usted siempre trae buñuelos.
ramiro/s: Y usted siempre los recibe. Somos gente de costumbres.
n: Mi mamá recibe la bolsa de papel, manchada de aceite, y se la lleva a la cocina sin abrirla.
@hide rosa
valeria/s: Padrino, hágame la de la moneda.
ramiro: Usted ya está muy grande para eso.
valeria/u: Hágamela.
@sfx moneda
n: Se agacha. Le pasa la mano junto a la oreja y saca una moneda de quinientos. Valeria tiene catorce años y se ríe igual.
@show ramiro:cl:l
n: Cuando ella se ríe, él ya está mirando para otro lado.
n: Saca del bolsillo de atrás un cuaderno negro, pequeño, de los que venden en la papelería de la esquina. Anota algo sin mirar la hoja y lo guarda.
n: Nadie le pregunta qué anota. En esta familia nadie le pregunta nada a mi padrino.
@hide
@bg pesebre
@show ramiro:cr:d
n: Junto al pesebre. Al fondo, mi tía reparte las hojitas de la novena. El rezo se oye lejos.
ramiro/d: Ese pesebre tiene un problema.
dani: ¿Cuál?
ramiro/d: Los Reyes Magos. Faltan veinte días y ya llegaron, con los regalos en la mano.
@bg pesebre 1
n: Toma un rey con dos dedos y lo lleva al borde de la mesa, detrás de una montaña de papel.
ramiro/d: El que llega antes de que lo esperen pierde la gracia.
@pause 1.6
ramiro/n: ¿Rojo?
@pause 1.4
n: No contesto. Él asiente, como si le hubieran dicho la hora.
ramiro: Todo el mundo empieza por el rojo.
n: No le pregunto cómo sabe.
ramiro: ¿Cuánto?
dani: Un millón ochocientos.
n: No silba. No dice «uy». Oye la cifra como quien oye el precio de un arriendo.
ramiro: ¿Suyos?
~: Ven, ven, ven, ven a nuestras almas…
dani: De la cadena.
ramiro/l: Ah.
n: Mira hacia la mesa grande. Mi mamá sirve chocolate, taza por taza.
ramiro/l: Doce familias.
ramiro: ¿Y cómo perdió?
dani: Mala suerte. Salía negro justo cuando yo había doblado.
ramiro: Siempre sale justo ahí. ¿Y antes?
dani: Iba ganando.
ramiro/s: Claro. Eso es lo que venden.
@sfx papel
n: Saca un bolígrafo del bolsillo de la camisa y una servilleta de la bandeja. Dibuja un círculo y lo llena de rayitas, rápido, sin contarlas. Rellena una sola. Aprieta hasta que la tinta traspasa el papel.
ramiro/d: Esa es la que usted no vio.
n: Dobla la servilleta y me la mete en el bolsillo de la camisa.
@nap ruleta
ramiro: Faltan ocho días para el veinticuatro.
dani: Ya sé.
ramiro: No le estoy contando. Le estoy preguntando si los piensa usar.
n: Al otro lado del patio, mi mamá cuenta los platos que quedan. Mueve los labios.
ramiro: El sábado juega la lotería. ¿Usted sabe quién gana en una rifa?
dani: El que tenga el número.
n: Toma un buñuelo de la bandeja y lo parte en dos. Me da la mitad más grande.
ramiro/s: No, mijo. El que la hace.
@choice
- «¿Y usted por qué me ayuda?» -> porque | porque
- Comerse el buñuelo -> bunuelo
# porque
ramiro: Porque soy su padrino.
n: Se limpia el azúcar de los dedos, uno por uno, con mucho cuidado.
@goto numero
# bunuelo
n: Me lo como. Está tibio.
# numero
ramiro: Anóteme su número. El que tengo no me contesta.
dani: Es el mismo.
n: Me pasa su celular, ya abierto en un contacto nuevo.
ramiro: Anótelo otra vez.
@img contacto
n: El contacto ya tiene nombre.
@img
n: Mientras se guarda el celular, saca otra vez el cuaderno negro y escribe una línea corta. Le cabe en la mitad de un renglón.
@hide ramiro
@bg patio
@show valeria:cl:s
valeria: ¡Padrino! ¡Otra vez la de la moneda!
@show ramiro:c:s
n: Vuelve donde Valeria. Se agacha. Le pasa la mano junto a la oreja.
n: Esta vez no miro la oreja de Valeria. Miro las manos de él.
@img manos
n: La moneda está en la otra mano desde el principio.
@img
~: Ven, ven, ven…
@fx negro
@pause 2
@fx luz
@cap 2
`});
