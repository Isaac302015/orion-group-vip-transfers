ORION GROUP VIP TRANSFERS — ARCHIVOS INICIALES

QUÉ CONTIENE
- index.html: página de reservas.
- styles.css: diseño adaptable a teléfono y computadora.
- app.js: formulario, conexión Firebase, inicio de sesión y lectura administrativa.
- firebase-config.example.js: plantilla para configuración de Firebase y Google Maps.
- firestore.rules: reglas iniciales de seguridad para Firestore.

IMPORTANTE
Estos archivos son una base inicial. No están publicados y no reciben reservas hasta completar la configuración.
No compartas contraseñas, tokens privados ni códigos de verificación por chat.

PASO 1 — CONFIGURACIÓN FIREBASE
1. En Firebase Console abre Configuración del proyecto (ícono de engranaje) > General.
2. Baja a Tus aplicaciones y selecciona la aplicación web ORION GROUP VIP TRANSFERS WEB.
3. Busca el bloque de configuración del SDK y copia los valores de configuración web.
4. Duplica firebase-config.example.js y nombra la copia firebase-config.js.
5. Sustituye los valores PEGA_AQUI por los valores de Firebase. No inventes ni cambies el projectId.

PASO 2 — SEGURIDAD FIRESTORE
1. Abre Firestore Database > Reglas.
2. Revisa las reglas de firestore.rules antes de publicarlas.
3. Estas reglas permiten crear solicitudes públicas con campos validados, pero solo una cuenta con custom claim admin=true puede leer/modificar las reservas.
4. La asignación segura del permiso admin requiere una función administrativa en un entorno confiable. No intentes asignar ese permiso desde el navegador del cliente.

PASO 3 — ADMINISTRADOR
1. Activa Authentication > Proveedores de acceso > Correo electrónico/contraseña.
2. Crea la cuenta administrativa desde Firebase Authentication.
3. La cuenta por sí sola no basta: un administrador del proyecto debe asignarle el custom claim admin=true desde un entorno confiable.
4. Hasta entonces el panel no mostrará las reservas.

PASO 4 — GOOGLE MAPS
1. En Google Cloud configura Maps JavaScript API y Distance Matrix/Routes según disponibilidad actual del producto.
2. Configura facturación y límites/cuotas solo después de revisar los precios vigentes.
3. Restringe la clave por los dominios exactos de Hosting y limita las APIs permitidas.
4. Copia la clave en firebase-config.js. Nunca uses una clave sin restricciones en producción.

PASO 5 — PUBLICACIÓN
La publicación requiere subir estos archivos a un proyecto/entorno de hosting. Firebase Hosting CLI normalmente se ejecuta desde una computadora con Node.js instalado o un entorno Cloud Shell funcional.
Comandos habituales, una vez que la carpeta esté preparada:
  npm install -g firebase-tools
  firebase login
  firebase init hosting
  firebase deploy

En firebase init hosting selecciona el proyecto existente orion-group-vip-transfers y la carpeta que contiene index.html. No sobrescribas archivos sin revisar.

FUNCIONES TODAVÍA PENDIENTES
- Confirmación/rechazo y actualización de estado desde panel.
- Tarifas comerciales definitivas y reglas de cotización aprobadas por Orion Group.
- Ida y vuelta con cálculo de regreso y tiempo de espera.
- Paradas múltiples en el cálculo de ruta.
- Notificaciones por correo y WhatsApp Business API.
- QR público cuando exista la URL definitiva.
- Configuración de permisos administrativos y pruebas de seguridad.

COTIZACIÓN
El valor que aparece en la pantalla es solo una demostración ($25 base + $2.25 por milla). No representa una tarifa aprobada ni debe utilizarse para cobrar clientes. Reemplazarla por la tabla de precios que apruebe Orion Group antes de publicar para uso real.
