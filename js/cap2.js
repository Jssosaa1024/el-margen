/* Capítulo 2: La rifa. */
EM.cap(2,{titulo:'La rifa',fecha:'17 al 24 de diciembre',guion:`
@bg carro
@show ramiro:cr:n
n: El carro de mi padrino huele a ambientador de pino y a algo debajo del pino.
n: En el tablero hay un talonario nuevo. Cien números, del 00 al 99. Todavía no dice qué se rifa.
ramiro: Juega con las dos últimas cifras de la lotería del sábado. Así nadie puede decir que la sacamos de una bolsa.
dani: ¿Y qué rifamos?
ramiro/s: Lo que la gente quiera ganar en diciembre. Usted escoge. Usted conoce el barrio mejor que yo.
n: Saca un bolígrafo y me lo pasa. En la portada del talonario hay un espacio que dice «Responsable» y otro que dice «Teléfono».
ramiro: Ponga su nombre y su número. Usted es joven y no tiene reportes.
n: Los escribo. Él no mira lo que escribo. Mira la calle.
ramiro/l: Una cosa. No hace falta vender todos.
dani: ¿Y los que no se vendan?
ramiro/s: También juegan.
n: No le pregunto para quién.
@hide
@bg tavo 1
@sfx motor
@show tavo:cl:s
n: En la esquina me encuentro a Tavo, con la caja de los domicilios todavía amarrada a la moto. Me ve el talonario y me lo quita de las manos.
tavo/s: Déme diez. Yo los muevo en los edificios donde entrego.
dani: ¿A quién?
tavo: Al del 301, que siempre da propina. A la señora del perro. Al portero de la torre dos, que juega todo lo que le ponen.
n: Arranca diez números y los dobla con cuidado. Con mi bolígrafo escribe en el cartón de la caja: «301». «La del perro». «Portero».
tavo/s: A mí la suerte me quiere, parce. No sé por qué, pero me quiere.
n: Se va pitando dos veces. El cartón de la caja ya dice más cosas que el talonario.
@hide
@game rifa
@if rifaVendido -> vendido
# novendido
n: El sábado a las once miro el resultado en el celular. Lo vuelvo a mirar.
n: Ganó un número que nadie compró. El premio se queda en el cuarto de mi padrino, envuelto en el mismo papel de regalo.
@wa Socio
< ¿Vio?
> no lo compró nadie
< Eso le pasa a la casa más seguido de lo que uno cree.
@/wa
@goto cuentas
# vendido
n: El sábado a las once miro el resultado en el celular. Lo vuelvo a mirar.
n: El número tiene dueño. Le llevo el premio a la casa. Me abren con la boca llena de buñuelo y me abrazan como si yo lo hubiera hecho a propósito.
@wa Socio
< ¿Entregó?
> sí
< Bien. Un premio entregado vende la próxima rifa.
@/wa
# cuentas
@bg cuarto
n: Esa noche cuento lo que quedó. Lo cuento dos veces, como en el bus.
n: No alcanza.
@wa Socio
> si la casa siempre gana por qué no alcanza
..
< Porque la casa gana despacio.
< Le mando algo.
= Foto
@/wa
n: Es la foto de una servilleta.
@nap rifa
@bg parroquia
@show lucia:cr:n
n: En la puerta de la parroquia hay otra rifa. Una hoja de cuaderno, pegada con cinta, con los cien números tachados.
n: Debajo, en letra redonda: «Recogido: $1.000.000. Premio: mercado de $400.000. Para la cirugía de la abuela Nelly: $600.000».
lucia: ¿Le vendo uno? Ah, no. Ya no quedan.
dani: ¿Vendió los cien?
lucia/s: Si no, no es rifa. Es lotería con trampa.
n: Lo dice sin mirarme. Está despegando la cinta para poner la hoja derecha.
lucia: ¿Usted también tiene una? Lo vi con el talonario por la cuadra.
@choice
- «Es para tapar un hueco que hice.» -> v1 | verdad+1
- «Es para los aguinaldos del barrio.» -> v2 | verdad-1
# v1
lucia/u: ¿Un hueco grande?
dani: De diciembre.
lucia: Esos son los peores. Todo el mundo está contando.
@goto lucfin
# v2
lucia/s: Qué bien. Los niños de la cuadra van a estar felices.
n: Digo que sí con la cabeza. No sé de qué niños habla.
# lucfin
lucia: Me llamo Lucía. Atiendo un puesto en la feria de enero, si quiere pasar.
@hide
@bg carro 1
@show ramiro:cr:n
n: El 22 en la noche mi padrino me recoge en la esquina. Deja el motor prendido.
n: Me pasa un sobre blanco. Adentro hay billetes nuevos, de esos que se pegan entre sí.
dani: Esto es más de lo que falta.
ramiro/s: La casa siempre les paga a sus socios.
n: No los cuento.
@hide
@bg casa
@show valeria:cl:n
n: El 23 en la noche saco el sobre de manila de detrás de las cobijas y lo vuelvo a llenar. Abulta otra vez.
valeria: ¿Eso es la plata de la cadena?
n: Está en la puerta. No sé desde cuándo.
@choice
- «Sí. La estoy devolviendo.» -> va1 | verdad+1
- «Es de un trabajo con el padrino.» -> va2 | verdad-1
# va1
valeria/u: ¿Devolviendo de dónde?
n: No contesto. Ella tampoco pregunta otra vez. Se va a su cuarto y deja la puerta abierta.
@goto va3
# va2
valeria/s: Uy. ¿Y no necesita una ayudante?
n: Se ríe y se va. La puerta queda abierta.
# va3
@hide
@bg patio
@show rosa:cr:n fabiola:cl:s
n: El 24 a las cinco llega doña Fabiola con una bolsa de tela para el mercado.
n: Mi mamá saca el sobre. Cuenta los billetes despacio, uno por uno, sobre el mantel de hule.
@img billetes
rosa/d: Están nuevecitos.
n: No dice nada más.
@img
@if mintioNubia -> n2m
@goto n2f
# n2m
n: Saca de la libreta un billete viejo, doblado en ocho, con una cinta de enmascarar que dice «Nubia». Lo pone encima de los nuevos.
n: Ese no lo traje yo. Ese lo recogió ella el diecisiete, a las seis de la mañana, antes de abrir la panadería.
# n2f
fabiola/s: Dios le pague, Rosita. Usted es la única que no se ha embolatado nunca.
n: Mi mamá dobla el sobre vacío y se lo guarda en el delantal.
@hide
@fx negro
@pause 1.4
@bg cuarto
@fx luz
@card Enero
@sfx timbre
n: El celular suena a las siete de la mañana. Dice «Socio».
n: Contesto al primer timbre.
ramiro: ¿Ya desayunó?
@cap 3
`});
