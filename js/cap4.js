/* Capítulo 4: La casa. */
EM.HOOKS.dato=async(a)=>{EM.G.data[a[0]]=a[1]};
EM.cap(4,{titulo:'La casa',fecha:'Febrero a abril',guion:`
@bg carro
@show ramiro:cr:n
n: Mi padrino tiene la costumbre de hablar mirando el retrovisor, aunque no venga nadie.
ramiro: En este barrio todo el mundo apuesta el fútbol. Con el primo, con el de la tienda, con el cuñado.
ramiro/s: La gente va a apostar igual. Mejor que apueste con alguien que sepa contar.
dani: ¿Una casa de apuestas?
ramiro: Un número de WhatsApp. Una lista de partidos. Unas cuotas.
n: Me pasa una sim card nueva, todavía pegada al cartón.
ramiro/s: Regístrela a su nombre. Usted es joven y no tiene reportes.
n: La registro en la tienda de la esquina. La muchacha me pide la cédula y la huella. Me la pide dos veces porque la primera sale borrosa.
@hide
@bg cuarto
n: Esa noche armo el grupo. Le pongo «La Jugada». Mi padrino escoge la foto: un balón viejo, en blanco y negro, como de un álbum de mi papá.
@game cuotas 1
@sfx motor
@bg tavo 1
@show tavo:cl:s
tavo/s: ¡Parce! Mire esta belleza.
n: Me pone el celular en la cara. Es nuevo. Todavía tiene el plástico en la cámara.
tavo/s: Lo saqué con lo del sábado. Su casa paga, socio. Paga bonito.
n: En la pantalla, de fondo, tiene una foto de la moto.
n: Tiene tenis blancos, nuevos. Camina de lado para no arrugarlos. El estuche del celular dice TAVO con letras doradas, pegadas una por una, un poco torcidas.
@hide
@bg cuarto
n: Esa semana Tavo apuesta todos los días. Los lunes, los miércoles, los domingos. Con el bono, sin el bono.
n: Su nombre aparece arriba en la lista. Siempre de primero.
n: En la oficina, mi padrino me pide la lista impresa. Pasa el dedo por los nombres, despacio, como quien busca a un pariente en un directorio. Se detiene en el de Tavo.
n: No dice nada. Saca el cuaderno negro.
@choice
- Escribirle a Tavo para avisarle -> avisa | tavo+1, avisado
- Bloquearlo en La Jugada -> bloquea | tavo+1, bloqueado
- Seguir aceptando sus apuestas -> sigue
- Aceptarle apuestas fiadas -> credito | tavo-1, credito
# avisa
@wa Tavo
> parce. bájele a las apuestas
> la casa siempre gana. yo sé lo que le digo
..
< jajaja ok papá
< pero usted es la casa
< ya me va a tocar a mí
@/wa
@call dato tavoModo avisado
@goto despues
# bloquea
n: Abro su contacto. Le doy a «Bloquear». El celular me pregunta si estoy seguro.
@call dato tavoModo bloqueado
@wa Tavo
= Bloqueaste a este contacto.
@/wa
n: Dos días después veo en sus estados una aplicación de apuestas, de las que salen en la camiseta de los equipos.
@goto despues
# sigue
n: No le escribo nada. Las apuestas llegan solas.
@goto despues
# credito
@wa Tavo
< parce fíeme esta
< el viernes le pago con lo de los domicilios
> listo
< ese es mi socio
@/wa
@call dato tavoModo credito
# despues
@bg casa
@show rosa:cr:n
n: Mi mamá está haciendo las cuentas de la cadena en la libreta de cuadritos. Lápiz, borrador, lápiz.
rosa: Ramiro me dijo que usted le está ayudando con unas cuentas.
n: No levanta la cabeza de la libreta.
@choice
- «Le ayudo con una casa de apuestas.» -> rv | verdad+1
- «Con la contabilidad de un negocio.» -> rm | verdad-1
# rv
rosa/d: Ajá.
n: Borra algo. Lo vuelve a escribir igual.
rosa: Coma algo antes de salir.
@goto rfin
# rm
rosa/s: Usted siempre fue bueno para los números. Como su papá.
n: Vuelve a la libreta.
# rfin
@hide
@show valeria:cl:n
n: Valeria hace tareas en la mesa del comedor, con el celular al lado de la cartilla.
valeria: ¿Usted sabe de probabilidad?
dani: Algo.
valeria: Si tiro dos monedas, ¿qué es más fácil: dos caras, o una cara y un sello?
@choice
- Explicarle con dos monedas -> tAyuda | ayudaTarea, verdad+1
- «Eso no le va a servir para nada.» -> tNo
# tAyuda
n: Saco dos monedas de quinientos. Le escribo en el margen de la cartilla: cara-cara, cara-sello, sello-cara, sello-sello.
dani: Cuatro maneras. Una cara y un sello sale de dos. Dos caras, de una sola.
valeria: O sea que la mitad de las veces.
dani: La mitad de las veces.
n: Se queda mirando las cuatro rayitas.
valeria: Qué raro. Yo hubiera dicho que daba igual.
dani: Todo el mundo dice que da igual.
n: No sé de dónde saqué esa frase. Suena a otra persona.
@goto tFin
# tNo
valeria/f: La profe dice que sí.
dani: La profe no paga arriendo.
n: Es una frase de mi padrino. Me sale con la voz de él.
n: Valeria busca la respuesta en el celular y escribe «da igual».
# tFin
@hide
@bg cuarto
n: En marzo pasamos al fútbol profesional. El grupo ya no cabe en un grupo. Mi padrino consigue una plataforma para recibir los pagos. También a mi nombre.
@game cuotas 2
@bg cuarto
dani: No entiendo. Perdimos el partido del domingo y la semana igual dio plata.
@wa Socio
< Porque no apostamos. Cobramos.
= Foto
@/wa
n: Otra servilleta.
@nap cuotas
@if bloqueado -> nomoto
@sfx motor
@bg tavo 1
@show tavo:cl:s
n: Tavo pasa a saludar en la moto. Saca el celular para mostrarme un video.
n: La pantalla tiene una telaraña en la esquina. Le pasa el dedo por encima, como si así se viera mejor.
tavo/s: Se me cayó. Pero funciona, mire.
n: En el tanque de la moto hay un raspón nuevo, largo, del color del pavimento. Los tenis ya no son tan blancos.
@hide
@goto elkin
# nomoto
n: Tavo no vuelve a escribirme. En sus estados hay capturas de apuestas ganadas. Ninguna perdida.
# elkin
@bg oficina
@show elkin:c:n ramiro:r:n
n: Don Elkin nos recibe en una oficina detrás de una sala de máquinas. Hay un ventilador que mueve los papeles y nadie lo apaga.
elkin/s: Me cuentan que tienen un grupo muy juicioso.
ramiro: Es un pasatiempo, don Elkin.
elkin/s: Así empecé yo. Con un pasatiempo.
n: Abre una nevera pequeña y saca tres gaseosas. No pregunta cuál queremos.
@if devolviCambio -> e4c
elkin/s: Usted todavía me debe una cerveza.
n: Me acuerdo del billete de cien. Lo gasté en la feria, en empanadas para todos.
@goto e4f
# e4c
elkin/s: Usted es el de las vueltas completas.
n: No sé si es un elogio.
elkin: La gente que cuenta las vueltas lo cuenta todo. Eso es lo que me hace falta.
# e4f
elkin: Tengo una sala en la 30 que me da pereza administrar. Las máquinas son buenas. La gente es buena. Falta alguien que cuente.
n: Me mira a mí, no a mi padrino.
elkin/s: Ustedes tienen talento para esto.
@hide
@card Mayo
@cap 5
`});
