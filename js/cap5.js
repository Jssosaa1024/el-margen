/* Capítulo 5: La sala. */
EM.cap(5,{titulo:'La sala',fecha:'Mayo a julio',guion:`
@bg sala
@sfx luces
n: La sala de la 30 tiene cuarenta máquinas, una cafetera que nadie lava y una alfombra roja que fue roja.
n: Abre a las diez de la mañana. A las diez y cinco ya hay alguien sentado en la máquina del fondo.
@show elkin:cr:s ramiro:l:n
elkin: Aquí no se le quita nada a nadie. La gente viene a pasar un rato bonito y paga el rato.
elkin/s: Las máquinas las programa usted. Yo le sugiero noventa y dos. Y que la máquina siempre esté contenta.
n: Me da una llave pequeña, de las de abrir cajones. Abre la máquina 14 por detrás.
@if fiado -> e5f
@goto e5n
# e5f
elkin/s: Me contaron que una noche usted preguntó si en el Lucero fiábamos.
n: No le pregunto quién le contó.
elkin: Aquí no fiamos, mijo. Aquí contratamos.
# e5n
@hide
@game maquina
@bg sala
@show ramiro:cr:n
dani: No entiendo. El jugador ganó un montón de veces y terminó con menos.
n: Mi padrino saca una servilleta de la cafetera.
@nap maquina
ramiro/l: La máquina celebra cuando usted pierde. Es lo único que hace con entusiasmo.
@hide
@if tavo>=1 -> sinEstado
@wa Estados
= Tavo · hace 3 min
< Se vende. Papeles al día. Precio conversable.
= Estado eliminado
@/wa
n: A los diez minutos lo borra. Ya lo habían visto cuarenta y dos personas. Yo soy una.
# sinEstado
@bg cabina
n: La cabina de las cámaras queda arriba, detrás de un vidrio oscuro. Doce pantallas. Desde aquí la sala parece un acuario.
n: En la pantalla seis, un muchacho entra por la puerta principal. Chaqueta azul. Tiene la mano en el pecho, por encima de la chaqueta, como quien carga algo en el bolsillo de adentro.
n: Se sienta en la máquina 14.
@choice
- Mirar el monitor -> mira | mirar
- Apagar el monitor -> apaga
# mira
n: Juega quinientos. Gana trescientos y las luces se prenden. Sonríe. Juega quinientos.
n: Se le acaban las monedas. Saca un sobre de la chaqueta. Lo abre. Saca un billete. Cierra el sobre.
n: Bajo a la sala. El portero lo saluda por el nombre.
@show portero:cr:n
portero/s: Julián, ¿otra vez por aquí?
@show julian:cl:n
julian/s: Hoy sí, don Jairo. Hoy sí.
n: Julián no me mira. Mira la máquina 14, que tiene las luces prendidas aunque nadie le esté jugando.
@hide
@goto tavo
# apaga
n: Aprieto el botón. La pantalla seis se queda negra. Las otras once siguen.
n: Me quedo mirando la negra un rato.
# tavo
@bg tavo
@show tavo:cl:s
n: A la salida está Tavo, recostado en la pared. El andén está vacío.
tavo/s: Parce. ¿Cómo va el empresario?
n: Vino a pie. Tiene el casco en la mano. No sé para qué trae el casco.
tavo/s: Oiga, una cosita. Présteme ciento cincuenta. Se lo devuelvo el viernes, con los domicilios.
@choice
- Pasarle los ciento cincuenta -> presta | prestoTavo
- [!bloqueado] Devolverle lo que ha perdido en La Jugada -> devuelve | tavo+1, margen-1, devolvi
- Preguntarle por la moto -> moto
# presta
n: Le paso los billetes. Los dobla en cuatro y se los mete en el bolsillo de la camisa.
tavo/s: Ese es mi socio.
@goto tavofin
# devuelve
n: Saco la cuenta en el celular. Le paso un sobre blanco con lo que la casa le ha ganado en tres meses.
tavo/u: ¿Y esto?
dani: Es suyo.
n: Lo mira mucho tiempo. No lo abre.
tavo/s: Usted está loco, parce.
n: Se lo guarda. No sé dónde lo va a apostar.
@goto tavofin
# moto
tavo/l: Está en el taller. Le están haciendo una cosa del cloch.
n: Se ríe. Mira la calle. No vuelve a pedirme nada.
# tavofin
@hide
@bg calleNoche
@show lucia:cr:n
n: A las once de la noche, en el paradero de la 30, hay una muchacha de uniforme blanco con un recipiente de plástico en las manos.
n: Me demoro en reconocerla. Lucía.
lucia: ¿Usted trabaja por aquí?
@choice
- «En la sala de al lado.» -> l5v | verdad+1, luciaSabe
- «Por aquí cerca.» -> l5m
# l5v
lucia/d: Ah.
n: Mira el aviso de la sala. Las luces cambian de color cada tres segundos. Ella espera una vuelta completa.
lucia: El martes llegó un señor a urgencias con la presión en doscientos. No había dormido en tres días.
lucia: Le pregunté el nombre y me dijo un número.
dani: ¿Cuál?
lucia: Catorce.
n: Llega un bus que no es el de ella. Ninguno de los dos lo mira.
@goto l5f
# l5m
lucia/s: Por aquí cerca no hay nada. Está la sala y está el hospital.
n: Se ríe. No me pregunta en cuál de los dos.
# l5f
@if lucAbuela -> l5a
@goto l5b
# l5a
lucia: A mi abuela la operaron en marzo. No alcanzó la rifa. Vendimos la nevera.
lucia/s: Ya camina con caminador. Le dice «el carro».
# l5b
@if argolla -> l5r
@goto l5c
# l5r
lucia/s: ¿Todavía tiene la argolla?
n: La tengo en la chaqueta. No sé cómo sabe.
# l5c
n: Llega su bus. Antes de subir me deja el recipiente en la mano.
lucia: Arroz con leche. Me sobró del turno.
@hide lucia
n: Todavía está tibio. Me lo como en la cabina, frente a las doce pantallas.
@bg oficina
@show ramiro:cr:d
n: El jueves mi padrino deja el cuaderno negro abierto sobre el escritorio de la oficina. Fue al baño.
n: No lo leo. Lo miro.
@call cuaderno Paso 4. La firma.
n: Esa misma semana Don Elkin trae el contrato de la sala. Doce páginas. Mi padrino las pasa rápido.
@show elkin:c:s
elkin: Es una formalidad. Alguien tiene que figurar.
ramiro/l: Firme usted, mijo. Usted es joven y no tiene reportes.
n: Firmo en las doce páginas. En la última, también pongo la huella.
elkin/s: Bienvenido a la casa.
@hide
@card Agosto
@cap 6
`});
