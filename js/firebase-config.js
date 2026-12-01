/* Configuración web del proyecto de Firebase (cuenta de usuario y progreso en la nube).
 * Estos datos NO son secretos: Firebase los publica en todas las webs que lo usan. La
 * seguridad la dan las reglas de Firestore (firestore.rules): cada persona solo puede
 * leer y escribir su propio progreso.
 * Mientras valga null, la app funciona como siempre, sin cuenta (guía: docs/cuenta-firebase.md). */
window.E20_FIREBASE_CONFIG = null;
