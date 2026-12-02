import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, getDocs } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { firebaseConfig, googleMapsApiKey } from "./firebase-config.js";

const form = document.querySelector("#booking-form");
const formMessage = document.querySelector("#form-message");
const tripType = document.querySelector("#trip-type");
const waitField = document.querySelector("#wait-field");
const routeSummary = document.querySelector("#route-summary");
const estimatePrice = document.querySelector("#estimate-price");
const estimateNote = document.querySelector("#estimate-note");
const adminMessage = document.querySelector("#admin-message");
const adminBookings = document.querySelector("#admin-bookings");

let db = null;
let auth = null;
let routeData = null;
let mapsReady = false;

const configured = firebaseConfig.apiKey !== "PEGA_AQUI_API_KEY" &&
  firebaseConfig.messagingSenderId !== "PEGA_AQUI_SENDER_ID" &&
  firebaseConfig.appId !== "PEGA_AQUI_APP_ID";

if (configured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  onAuthStateChanged(auth, user => {
    if (user) loadAdminBookings(user);
    else adminBookings.innerHTML = "";
  });
} else {
  formMessage.textContent = "La aplicación está preparada, pero falta conectar la configuración de Firebase.";
}

tripType.addEventListener("change", () => {
  waitField.classList.toggle("hidden", tripType.value !== "round-trip");
  updateEstimate();
});

function updateEstimate() {
  // Tarifa de demostración: no es una tarifa comercial ni una cotización definitiva.
  if (!routeData) {
    estimatePrice.textContent = "Pendiente";
    estimateNote.textContent = "Calcule la ruta cuando Google Maps esté configurado.";
    return;
  }
  const miles = routeData.distanceMeters / 1609.344;
  const sampleBase = 25;
  const samplePerMile = 2.25;
  const sampleEstimate = sampleBase + miles * samplePerMile;
  estimatePrice.textContent = `$${sampleEstimate.toFixed(2)}*`;
  estimateNote.textContent = `Estimación de demostración para ${miles.toFixed(1)} millas. *No es una tarifa aprobada.`;
}

document.querySelector("#route-button").addEventListener("click", async () => {
  const pickup = document.querySelector("#pickup-address").value.trim();
  const destination = document.querySelector("#destination-address").value.trim();
  if (!pickup || !destination) {
    routeSummary.textContent = "Escriba primero la dirección de recogida y el destino.";
    return;
  }
  if (!googleMapsApiKey || googleMapsApiKey.startsWith("PEGA_AQUI")) {
    routeSummary.textContent = "Google Maps aún no está conectado. La ruta se activará al configurar la clave API.";
    return;
  }
  try {
    await loadGoogleMaps();
    const service = new google.maps.DistanceMatrixService();
    const result = await service.getDistanceMatrix({
      origins: [pickup],
      destinations: [destination],
      travelMode: google.maps.TravelMode.DRIVING,
      unitSystem: google.maps.UnitSystem.IMPERIAL
    });
    const cell = result.rows?.[0]?.elements?.[0];
    if (!cell || cell.status !== "OK") throw new Error("No se pudo calcular esa ruta.");
    routeData = { distanceMeters: cell.distance.value, durationSeconds: cell.duration.value };
    routeSummary.textContent = `${cell.distance.text} · ${cell.duration.text} estimados (solo ida).`;
    updateEstimate();
  } catch (error) {
    routeSummary.textContent = error.message || "No fue posible calcular la ruta.";
  }
});

function loadGoogleMaps() {
  if (mapsReady) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(googleMapsApiKey)}`;
    script.async = true;
    script.onload = () => { mapsReady = true; resolve(); };
    script.onerror = () => reject(new Error("No se pudo cargar Google Maps."));
    document.head.appendChild(script);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!db) {
    formMessage.textContent = "Falta conectar Firebase. No se envió ninguna reserva.";
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  data.passengers = Number(data.passengers);
  data.luggage = Number(data.luggage);
  data.youngChildren = Number(data.youngChildren);
  data.waitHours = Number(data.waitHours || 0);
  data.status = "Pendiente";
  data.createdAt = serverTimestamp();
  data.route = routeData ? {
    distanceMeters: routeData.distanceMeters,
    durationSeconds: routeData.durationSeconds
  } : null;
  data.estimateIsFinal = false;
  try {
    await addDoc(collection(db, "reservations"), data);
    form.reset();
    routeData = null;
    routeSummary.textContent = "Se calcularán cuando se configure Google Maps.";
    updateEstimate();
    waitField.classList.add("hidden");
    formMessage.textContent = "Solicitud recibida. Orion Group deberá confirmar disponibilidad y precio.";
  } catch (error) {
    formMessage.textContent = "No se pudo enviar. Revise la conexión y la configuración de Firebase.";
  }
});

document.querySelector("#login-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!auth) {
    adminMessage.textContent = "Primero debe conectarse Firebase Authentication.";
    return;
  }
  const data = new FormData(event.currentTarget);
  try {
    await signInWithEmailAndPassword(auth, data.get("adminEmail"), data.get("adminPassword"));
    adminMessage.textContent = "Sesión iniciada. Verificando permisos administrativos…";
  } catch {
    adminMessage.textContent = "No se pudo iniciar sesión. Verifique el correo y la contraseña.";
  }
});

async function loadAdminBookings(user) {
  adminBookings.innerHTML = "";
  try {
    const token = await user.getIdTokenResult(true);
    if (token.claims.admin !== true) {
      adminMessage.textContent = "La cuenta inició sesión, pero todavía no tiene permisos de administrador.";
      return;
    }
    const bookingsQuery = query(collection(db, "reservations"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(bookingsQuery);
    if (snapshot.empty) {
      adminBookings.textContent = "Todavía no hay solicitudes.";
      return;
    }
    snapshot.forEach(doc => {
      const item = doc.data();
      const div = document.createElement("div");
      div.className = "booking-item";
      const title = document.createElement("strong");
      title.textContent = `${item.passengerName || "Pasajero"} · ${item.status || "Pendiente"}`;
      const detail = document.createElement("p");
      detail.textContent = `${item.serviceDate || ""} ${item.pickupTime || ""} | ${item.pickupAddress || ""} → ${item.destinationAddress || ""} | ${item.passengers || 1} pasajero(s)`;
      div.append(title, detail);
      adminBookings.append(div);
    });
    const logout = document.createElement("button");
    logout.className = "button button-outline";
    logout.textContent = "Cerrar sesión";
    logout.addEventListener("click", () => signOut(auth));
    adminBookings.prepend(logout);
  } catch {
    adminMessage.textContent = "No se pudieron cargar las reservas. Revise las reglas y permisos de Firestore.";
  }
}
