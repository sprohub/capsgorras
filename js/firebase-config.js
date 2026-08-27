/* ============================================================
   NÉCTAR — Firebase (Analytics con consentimiento + Google Login)
   Requiere los <script> compat de Firebase cargados antes que este
   archivo (ver index.html).
   ============================================================ */
const firebaseConfig = {
  apiKey: "AIzaSyANrqnFRt16oHZM2ExoGZ_RwaoSN50vrKY",
  authDomain: "nectarcaps-7c29f.firebaseapp.com",
  projectId: "nectarcaps-7c29f",
  storageBucket: "nectarcaps-7c29f.firebasestorage.app",
  messagingSenderId: "892806340331",
  appId: "1:892806340331:web:9d3de7d562f1d15ab068ae",
  measurementId: "G-VL8W2NSN0S"
};

firebase.initializeApp(firebaseConfig);

const NECTAR_COOKIES_KEY = "nectar_cookies_ok";
const NECTAR_DESCUENTO_KEY = "nectar_descuento_activo";
const NECTAR_CODIGO_DESCUENTO = "BIENVENIDA10";

/* Analytics solo se activa si el usuario ya aceptó cookies.
   Se llama al cargar la página y también justo al aceptar el aviso. */
function nectarActivarAnalyticsSiCorresponde() {
  if (localStorage.getItem(NECTAR_COOKIES_KEY) === "aceptado" && !window.__nectarAnalyticsActivo) {
    firebase.analytics();
    window.__nectarAnalyticsActivo = true;
  }
}
nectarActivarAnalyticsSiCorresponde();
window.nectarActivarAnalyticsSiCorresponde = nectarActivarAnalyticsSiCorresponde;

/* --------------------------------------------------------------
   LOGIN CON GOOGLE — desbloquea el código de descuento
   -------------------------------------------------------------- */
const auth = firebase.auth();

function nectarIniciarSesionGoogle() {
  const proveedor = new firebase.auth.GoogleAuthProvider();
  return auth.signInWithPopup(proveedor);
}

function nectarCerrarSesion() {
  return auth.signOut();
}

window.NectarAuth = {
  iniciarSesion: nectarIniciarSesionGoogle,
  cerrarSesion: nectarCerrarSesion,
  CODIGO_DESCUENTO: NECTAR_CODIGO_DESCUENTO
};

auth.onAuthStateChanged((usuario) => {
  if (usuario) localStorage.setItem(NECTAR_DESCUENTO_KEY, "1");
  document.dispatchEvent(new CustomEvent("nectar-auth-cambio", { detail: { usuario } }));
});
