/* Carga three.js como módulo y lo deja en window.THREE para los juegos con render. */
import * as THREE from './three.module.min.js';
window.THREE=THREE;
dispatchEvent(new Event('three-listo'));
