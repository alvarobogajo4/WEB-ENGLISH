# Tu cuenta: guardar el progreso en todos tus dispositivos (Firebase)

La app usa **Firebase**, de Google, para tener una cuenta con email y contraseña (y Google) y guardar el progreso en la nube. Así lo tienes igual en el iPhone, la tablet y el ordenador.

- **Coste:** el plan gratuito de Firebase (*Spark*) no pide tarjeta. Sus límites diarios están en [firebase.google.com/pricing](https://firebase.google.com/pricing). La app hace pocas operaciones: lee y guarda tu progreso al abrirla y unos segundos después de cada respuesta.
- **Privacidad:** cada persona solo puede leer y escribir su propio progreso (reglas en `firestore.rules`). Los datos de configuración de `js/firebase-config.js` **no son secretos**: Firebase los publica en todas las webs que lo usan.
- **Sin configurar,** la app funciona igual que siempre, guardando en el dispositivo.

## Crear el proyecto (una sola vez, unos 10–15 minutos, desde el ordenador)

1. **Crear el proyecto**
   1. Entra en [console.firebase.google.com](https://console.firebase.google.com) con tu cuenta de Google.
   2. Pulsa **Crear un proyecto** (o *Añadir proyecto*) y ponle un nombre, por ejemplo `english-20`.
   3. Cuando pregunte por **Google Analytics**, desactívalo: no hace falta.
   4. Pulsa **Crear proyecto** y espera a que termine.

2. **Activar el inicio de sesión**
   1. En el menú de la izquierda: **Compilación → Authentication → Comenzar**.
   2. En la pestaña **Sign-in method**, elige **Correo electrónico/contraseña**, activa el primer interruptor y pulsa **Guardar**.
   3. Pulsa **Agregar proveedor nuevo → Google**, actívalo, elige tu email como *correo de asistencia* y pulsa **Guardar**.
   4. Pestaña **Settings → Dominios autorizados → Agregar dominio**: escribe la dirección de tu web en GitHub Pages, sin `https://` ni lo que va detrás de la barra (por ejemplo `tu-usuario.github.io`).

3. **Crear la base de datos**
   1. Menú: **Compilación → Firestore Database → Crear base de datos**.
   2. Ubicación: una de Europa (por ejemplo `eur3` o `europe-west1`).
   3. Elige **modo de producción** y pulsa **Crear**.
   4. Pestaña **Reglas**: borra lo que hay, pega el contenido del archivo `firestore.rules` de este proyecto y pulsa **Publicar**.

4. **Registrar la web y copiar su configuración**
   1. Pulsa la rueda ⚙ → **Configuración del proyecto**.
   2. Abajo, en **Tus apps**, pulsa el icono web **`</>`**. Ponle un apodo (`English 20`). **No** marques Firebase Hosting. Pulsa **Registrar app**.
   3. Aparece un bloque `const firebaseConfig = { apiKey: "…", authDomain: "…", projectId: "…", … };`. **Copia ese bloque y pégaselo a Claude**: él lo pondrá en `js/firebase-config.js` y lo publicará.

## Usarla

- **iPhone (app instalada):** en el inicio, tarjeta **«Entra en tu cuenta»** → **Crear cuenta** con tu email y una contraseña (mínimo 6 caracteres).
  - En la app instalada de iOS, la ventana de Google puede no abrirse; por eso allí se entra con email.
- **Tablet y ordenador:** abre la web → **Entrar** con el mismo email y contraseña. En el ordenador también puedes usar «Entrar con Google».
- **¿Qué pasa con lo que ya tenías?** Al entrar, el progreso de ese dispositivo **se suma** al de tu cuenta: nada se pierde.
- **¿Y si practicas en dos dispositivos sin conexión?** Al volver la conexión, los dos progresos se juntan solos:
  - de cada ejercicio se queda el repaso más reciente;
  - las sesiones, el banco de palabras y los apuntes se suman;
  - la racha se recalcula.
- **Contraseña olvidada:** escribe tu email y pulsa «He olvidado mi contraseña». Llega un email para crear una nueva.

## Actualizaciones de la app

Cuando se publica una versión nueva, la app se actualiza sola:
- si estás en el inicio, se recarga en ese momento;
- si estás en mitad de una sesión o de un ejercicio, espera a que vuelvas al inicio.

No hay que cerrar nada.

## Cómo funciona por dentro

| Archivo | Qué hace |
|---|---|
| `js/cuenta.js` | Carga el SDK web de Firebase (versión fijada 10.12.2) solo si hay configuración. Se encarga de entrar, crear la cuenta, recuperar la contraseña, y leer y escribir `users/{uid}` |
| `js/app.js` · `Cuenta` | Sincroniza: lee la nube, fusiona con `C.Merge.states` (`js/core.js`) y sube el resultado. Lo hace al abrir la app, al volver a ella y 4 segundos después de cada cambio |
| `tests/cuenta.test.js` | Pruebas de la fusión y del registro de «Mi progreso» |

## El tutor del ordenador (`/fluidez-activa`, `/plan-del-dia`, `/chequeo-nivel`)

Lee tu progreso **de esta misma cuenta**. Para conectarlo, una sola vez:
1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta `node scripts/cuenta.js entrar` y escribe el email y la contraseña de la app.

**Qué se guarda en el ordenador:** no la contraseña, solo un permiso renovable, en `progreso/cuenta.json`. Esa carpeta nunca se sube a GitHub.

| Orden | Para qué |
|---|---|
| `node scripts/cuenta.js estado` | Ver con qué cuenta está conectado el ordenador |
| `node scripts/cuenta.js salir` | Desconectar el ordenador |

Lo que prepara el tutor (chunks, plan del día, chequeo de nivel) llega a la app por un **buzón** dentro de tu propio documento (campo `inbox`):
- la app lo añade sola al abrirse, una sola vez, y lo vacía;
- nunca toca tu progreso, porque la app guarda con `merge`.

**Por dentro:** `scripts/cuenta.js` usa las API REST públicas de Firebase, sin dependencias. `scripts/nube.js` usa primero la cuenta y, si el ordenador no está conectado, el gist de GitHub, que sigue disponible en «Más».
