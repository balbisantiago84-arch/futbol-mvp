# ⚽ Fútbol MVP — Guía de instalación

Seguí estos pasos en orden. No se necesita saber programar.

---

## PASO 1 — Crear el proyecto en Firebase (base de datos gratis)

1. Entrá a **https://firebase.google.com** e iniciá sesión con tu cuenta de Google.
2. Hacé clic en **"Ir a la consola"** (arriba a la derecha).
3. Clic en **"Agregar proyecto"**.
4. Poné el nombre: `futbol-mvp` → Siguiente → Siguiente → Crear proyecto.
5. Una vez creado, hacé clic en el ícono `</>` (Web) para agregar una app web.
6. Poné cualquier nombre (ej: `futbol-mvp-web`) → clic en **"Registrar app"**.
7. Te va a aparecer un bloque de código con `firebaseConfig`. **Copialo**, lo vas a necesitar.

### Crear la base de datos Firestore:
8. En el menú de la izquierda, clic en **"Firestore Database"**.
9. Clic en **"Crear base de datos"**.
10. Elegí **"Comenzar en modo de prueba"** → Siguiente → Finalizar.

---

## PASO 2 — Pegar tu configuración de Firebase

1. Abrí el archivo `src/firebase.js` con cualquier editor de texto (Bloc de notas, TextEdit, etc.).
2. Reemplazá los valores del objeto `firebaseConfig` con los que copiaste en el Paso 1.

Ejemplo de cómo debería quedar:
```js
const firebaseConfig = {
  apiKey: "AIzaSyABC123...",
  authDomain: "futbol-mvp-12345.firebaseapp.com",
  projectId: "futbol-mvp-12345",
  storageBucket: "futbol-mvp-12345.appspot.com",
  messagingSenderId: "987654321",
  appId: "1:987654321:web:abc123..."
};
```

---

## PASO 3 — Subir el código a GitHub

1. Creá una cuenta gratuita en **https://github.com**.
2. Clic en **"New repository"** → nombre: `futbol-mvp` → clic en **"Create repository"**.
3. Descargá **GitHub Desktop** desde https://desktop.github.com e iniciá sesión.
4. En GitHub Desktop: **File → Add local repository** → seleccioná la carpeta `futbol-mvp`.
5. Clic en **"Publish repository"** → asegurate que esté en **Public** → Publish.

---

## PASO 4 — Deploy en Vercel (hosting gratis)

1. Entrá a **https://vercel.com** y creá una cuenta con GitHub.
2. Clic en **"Add New Project"**.
3. Seleccioná el repositorio `futbol-mvp`.
4. Dejá todo como está → clic en **"Deploy"**.
5. En 2 minutos te da una URL tipo `futbol-mvp.vercel.app`. ¡Esa es tu app!

---

## ✅ Listo

Compartí la URL con tu grupo y ya pueden usar la app desde cualquier dispositivo.
Los datos se guardan en la nube automáticamente.

---

## Problemas comunes

**La app carga pero no guarda datos** → Revisá que `firebase.js` tenga los valores correctos y que Firestore esté en modo de prueba.

**Error al hacer Deploy** → Asegurate de que la carpeta subida a GitHub tenga los archivos `package.json`, `vite.config.js`, `index.html` y la carpeta `src/`.
