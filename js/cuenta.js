/* =============================================================================
 * English 20 Minutes — Cuenta (Firebase): entrar y guardar el progreso en la nube
 * -----------------------------------------------------------------------------
 * Envoltorio mínimo del SDK web de Firebase (plan gratuito Spark):
 *   - Authentication: email y contraseña (funciona también en la app instalada del
 *     iPhone) y Google (en el navegador; en la app instalada de iOS la ventana de
 *     Google puede fallar, por eso se ofrece el email como vía principal).
 *   - Firestore: un documento por persona, users/{uid} = { state, updatedAt, device, inbox }.
 *     inbox = «buzón» del tutor del ordenador (scripts/cuenta.js): { clave: JSON { name, content } }.
 * El SDK se carga solo si hay configuración (js/firebase-config.js), desde la CDN
 * oficial de Firebase, con la versión fijada. La app lo usa a través de E20_CUENTA.
 * ========================================================================== */
(function () {
  "use strict";
  const V = "10.12.2"; // versión fijada del SDK web de Firebase
  const CDN = `https://www.gstatic.com/firebasejs/${V}`;

  /* Mensajes de error de Firebase, en español y sin tecnicismos. */
  const ERR = {
    "auth/invalid-email": "Ese email no tiene un formato válido.",
    "auth/missing-password": "Escribe la contraseña.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/email-already-in-use": "Ya hay una cuenta con ese email: usa «Entrar».",
    "auth/invalid-credential": "Email o contraseña incorrectos.",
    "auth/wrong-password": "Email o contraseña incorrectos.",
    "auth/user-not-found": "No hay ninguna cuenta con ese email: usa «Crear cuenta».",
    "auth/too-many-requests": "Demasiados intentos. Espera unos minutos y vuelve a probar.",
    "auth/network-request-failed": "Sin conexión. Inténtalo cuando vuelva la red.",
    "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de terminar.",
    "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permítela o entra con email.",
    "auth/operation-not-allowed": "Este método de acceso no está activado en Firebase.",
    "auth/unauthorized-domain": "Esta dirección web no está autorizada en Firebase (Authentication → Settings → Authorized domains).",
    "permission-denied": "La nube rechazó el acceso: revisa las reglas de Firestore."
  };
  const nice = (e) => new Error(ERR[e && e.code] || (e && e.message) || "No se pudo completar.");

  let sdk = null, app = null, auth = null, db = null;

  async function load(config) {
    if (sdk) return true;
    if (!config || !config.apiKey || !config.projectId) return false;
    const [a, au, fs] = await Promise.all([
      import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-auth.js`), import(`${CDN}/firebase-firestore.js`)
    ]);
    sdk = { ...a, ...au, ...fs };
    app = sdk.initializeApp(config);
    auth = sdk.getAuth(app);
    db = sdk.getFirestore(app);
    return true;
  }

  const api = {
    get loaded() { return !!sdk; },
    load,
    onUser(cb) { return sdk.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email || "", name: u.displayName || "" } : null)); },
    async signIn(email, pass) { try { await sdk.signInWithEmailAndPassword(auth, String(email).trim(), pass); } catch (e) { throw nice(e); } },
    async signUp(email, pass) { try { await sdk.createUserWithEmailAndPassword(auth, String(email).trim(), pass); } catch (e) { throw nice(e); } },
    async reset(email) { try { await sdk.sendPasswordResetEmail(auth, String(email).trim()); } catch (e) { throw nice(e); } },
    async google() { try { await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()); } catch (e) { throw nice(e); } },
    async signOut() { await sdk.signOut(auth); },
    /* Progreso guardado: { state (objeto), updatedAt (ms), device } o null si aún no hay. */
    async read(uid) {
      try {
        const snap = await sdk.getDoc(sdk.doc(db, "users", uid));
        if (!snap.exists()) return null;
        const d = snap.data();
        const inbox = [];
        for (const [key, v] of Object.entries(d.inbox || {})) { try { const f = JSON.parse(v); if (f && f.name && typeof f.content === "string") inbox.push({ key, ...f }); } catch (_) { /* entrada dañada: se ignora */ } }
        return { state: d.state ? JSON.parse(d.state) : null, updatedAt: d.updatedAt && d.updatedAt.toMillis ? d.updatedAt.toMillis() : 0, device: d.device || "", inbox };
      } catch (e) { throw nice(e); }
    },
    async write(uid, state, device) {
      // merge: true → no toca el buzón (lo que el tutor haya dejado mientras tanto se conserva).
      try { await sdk.setDoc(sdk.doc(db, "users", uid), { state: JSON.stringify(state), updatedAt: sdk.serverTimestamp(), device, app: "english-20-minutes" }, { merge: true }); }
      catch (e) { throw nice(e); }
    },
    /* Vacía del buzón lo ya aplicado. */
    async clearInbox(uid, keys) {
      if (!keys.length) return;
      const upd = {};
      for (const k of keys) upd[`inbox.${k}`] = sdk.deleteField();
      try { await sdk.updateDoc(sdk.doc(db, "users", uid), upd); } catch (e) { throw nice(e); }
    }
  };

  window.E20_CUENTA = api;
})();
