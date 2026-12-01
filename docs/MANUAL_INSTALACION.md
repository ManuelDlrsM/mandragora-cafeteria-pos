# Manual de Instalación Completo — Mandrágora Cafetería & Repostería

Este manual está diseñado para seguirse **paso a paso desde cero** (incluyendo la configuración de la base de datos en **MongoDB Atlas**, el servidor **Backend NestJS** y la interfaz **Frontend React**) para instalar, ejecutar y probar todo el sistema **Mandrágora · Cafetería & Repostería**.

---

## 1. Requisitos Previos e Instalación de Herramientas

Antes de clonar el proyecto, asegúrate de tener instaladas estas herramientas en tu computadora (Windows, macOS o Linux):

### 1.1 Git
- Descarga e instala Git desde: https://git-scm.com/downloads
- Verifica en tu terminal (PowerShell, CMD o Terminal):
  ```bash
  git --version
  ```

### 1.2 Node.js (Versión 22 o 24 LTS recomendada)
> **Muy importante:** El backend utiliza `process.loadEnvFile('.env')` (incluido de forma nativa en Node.js `v20.12+`, `v22+` y `v24+`). Este proyecto fue desarrollado y probado con **Node.js v24.12.0**.

- Descarga la versión **LTS** o **Current (v24)** desde: https://nodejs.org/
- Durante la instalación en Windows deja marcada la opción **"Add to PATH"**.
- Verifica en una terminal nueva:
  ```bash
  node -v
  npm -v
  ```
  Debes ver una versión `v20.12+`, `v22.x` o `v24.x` en `node -v`, y `10.x` o superior en `npm -v`.

---

## 2. Configuración de la Base de Datos en MongoDB Atlas (Paso a Paso)

El sistema guarda los productos del menú, las comandas y las transacciones financieras en **MongoDB**. Sigue estos pasos para crear tu clúster gratuito en **MongoDB Atlas**:

### Paso 2.1: Crear cuenta y proyecto en MongoDB Atlas
1. Ingresa a https://www.mongodb.com/cloud/atlas y haz clic en **Try Free** (puedes iniciar sesión con Google o correo electrónico).
2. Si te pide crear una organización/proyecto nuevo, asigna un nombre (por ejemplo: `Mandragora Cafeteria`) y haz clic en **Create Project**.

### Paso 2.2: Crear un Clúster Gratuito (`M0 Free`)
1. Dentro de tu proyecto, haz clic en **+ Create** (o **Build a Database**).
2. Selecciona el plan gratuito **M0 (Free)** (no requiere tarjeta de crédito).
3. Elige un proveedor (por ejemplo **AWS**) y la región más cercana a tu ubicación.
4. En **Cluster Name**, puedes dejar `Cluster0` o poner `MandragoraCluster`.
5. Haz clic en **Create Deployment** y espera de 1 a 3 minutos a que el clúster termine de aprovisionarse.

### Paso 2.3: Crear el Usuario de Base de Datos (Database Access)
1. En el menú lateral izquierdo, bajo la sección **Security**, haz clic en **Database Access**.
2. Haz clic en **+ Add New Database User**.
3. En **Authentication Method**, deja seleccionado **Password**.
4. Escribe un **Username** (por ejemplo: `mandragora_admin`) y una **Password** segura sin caracteres especiales raros (usa solo letras y números, por ejemplo `Mandragora2026`, para evitar problemas de codificación URL en la cadena de conexión).
5. En **Database User Privileges** (o *Built-in Role*), selecciona **Read and write to any database** (o **Atlas admin**).
6. Haz clic en **Add User**.

### Paso 2.4: Permitir Acceso de Red (Network Access)
> Si omites este paso, el backend mostrará un error de conexión al intentar arrancar.

1. En el menú lateral izquierdo, bajo **Security**, haz clic en **Network Access**.
2. Haz clic en **+ Add IP Address**.
3. Para pruebas locales desde distintas redes (por ejemplo casa y universidad), haz clic en **ALLOW ACCESS FROM ANYWHERE** (esto coloca `0.0.0.0/0`). Si prefieres restringirlo solo a tu red actual, usa **ADD CURRENT IP ADDRESS**.
4. Haz clic en **Confirm** y espera unos segundos a que el estado cambie a **Active**.

### Paso 2.5: Obtener la Cadena de Conexión (`MONGODB_URI`)
1. Ve al menú lateral izquierdo y haz clic en **Database** (o **Clusters**).
2. En tu clúster (`Cluster0`), haz clic en el botón **Connect**.
3. En la ventana emergente, selecciona **Drivers** (Node.js).
4. En la sección **Add your connection string into your application code**, copia la cadena que aparece, similar a:
   ```text
   mongodb+srv://mandragora_admin:<db_password>@cluster0.xxxxx.mongodb.net/?appName=Cluster0
   ```
5. **Reemplaza `<db_password>`** (incluyendo los símbolos `<` y `>`) por la contraseña real que creaste en el Paso 2.3. Por ejemplo:
   ```text
   mongodb+srv://mandragora_admin:Mandragora2026@cluster0.xxxxx.mongodb.net/?appName=Cluster0
   ```
6. Guarda esa cadena; la usarás en el archivo `.env` del backend en el Paso 4.

> **¿Se deben crear las colecciones manualmente?**  
> **No.** Mongoose creará automáticamente la base de datos **`cafeteria_pos`** y sus colecciones (`productos`, `comandas`, `transaccionfinancieras`) en cuanto arranques el backend y empieces a usar el sistema.

*(Alternativa sin internet: si prefieres usar **MongoDB Community Server** instalado localmente, puedes usar `MONGODB_URI=mongodb://127.0.0.1:27017` y `MONGODB_DB_NAME=cafeteria_pos`).*

---

## 3. Descargar (Clonar) el Proyecto

Abre una terminal en la carpeta donde quieras guardar el código y ejecuta:

```bash
git clone https://github.com/ManuelDlrsM/mandragora-cafeteria-pos.git
cd mandragora-cafeteria-pos
```

Si deseas revisar la rama de desarrollo más reciente (o la principal):
```bash
# Rama principal de integración:
git checkout main

# O rama de desarrollo de Manuel (si deseas revisar cambios locales antes de integrar):
git checkout dev/manuel
```

La estructura principal que verás dentro de la carpeta es:
- `cafeteria-backend/` → Servidor API en NestJS + Mongoose + Socket.IO.
- `cafeteria-frontend/` → Aplicación web en React + Vite + Tailwind CSS v4.
- `docs/` → Manual de instalación y documentación técnica.

---

## 4. Instalación y Ejecución del Backend (`cafeteria-backend`)

### Paso 4.1: Entrar al directorio e instalar paquetes
```bash
cd cafeteria-backend
npm install
```
*(Espera a que descargue todas las dependencias de NestJS, Mongoose, Swagger y Socket.IO).*

### Paso 4.2: Crear y configurar el archivo `.env`
El repositorio incluye una plantilla llamada `.env.example` (por seguridad, el archivo `.env` real no se sube a GitHub). Crea una copia llamada `.env`:

- **En Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **En macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```

Abre el archivo `cafeteria-backend/.env` con cualquier editor (VS Code, Bloc de notas, etc.) y pega tu cadena de MongoDB Atlas del Paso 2.5:

```env
MONGODB_URI=mongodb+srv://mandragora_admin:Mandragora2026@cluster0.xxxxx.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=cafeteria_pos
PORT=3000
NODE_ENV=development
```

| Variable | Propósito |
| :--- | :--- |
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas (o local) obtenida en el Paso 2.5 |
| `MONGODB_DB_NAME` | Nombre de la base de datos en MongoDB (`cafeteria_pos`) |
| `PORT` | Puerto donde escuchará el servidor NestJS (`3000` por defecto) |
| `NODE_ENV` | Entorno de ejecución (`development`) |

### Paso 4.3: Compilar y arrancar el backend
```bash
npm run build
npm run start:dev
```

Sabrás que todo arrancó correctamente cuando en la terminal veas los módulos cargados y el mensaje:
```text
[Nest] ... LOG [NestApplication] Nest application successfully started
```

### Paso 4.4: Verificar Swagger (Opcional recomendado)
Abre en tu navegador:
- http://localhost:3000/api

Deberías ver la documentación interactiva **Cafetería POS API** con los grupos `Menu`, `Orders` y `Finances`.

> **Deja esta terminal abierta** mientras usas la aplicación.

---

## 5. Instalación y Ejecución del Frontend (`cafeteria-frontend`)

Abre una **segunda terminal** en la carpeta raíz del proyecto (`mandragora-cafeteria-pos`) y ejecuta:

### Paso 5.1: Entrar al directorio e instalar paquetes
```bash
cd cafeteria-frontend
npm install
```

### Paso 5.2: Configuración de URL del API (Opcional)
Por defecto, el frontend ya apunta a `http://localhost:3000`.  
Solo si cambiaste el `PORT` del backend en el `.env`, crea un archivo `cafeteria-frontend/.env` con:
```env
VITE_API_URL=http://localhost:3000
```

### Paso 5.3: Iniciar el servidor de desarrollo Vite
```bash
npm run dev
```

Verás en la terminal una salida similar a:
```text
VITE v8.x.x  ready in ... ms
➜  Local:   http://localhost:5173/
```

Abre **http://localhost:5173** en tu navegador.  
En la esquina superior derecha de la barra de navegación debe aparecer el indicador verde **`● API Conectada`**.

> **Nota sobre Modo Demo Local:** Si apagas el backend, el frontend cambia automáticamente al badge ámbar **`● Modo Demo Local`** usando `localStorage` para permitir demostraciones sin servidor. Para probar con MongoDB Atlas real, asegúrate de que el badge diga **`● API Conectada`**.

---

## 6. Guía de Pruebas Funcionales (Recorrido Completo del Sistema)

Una vez iniciados ambos servidores, sigue este orden para probar cada módulo de extremo a extremo:

### 6.1 Poblar el menú inicial (en POS / Caja)
1. En `http://localhost:5173/staff/pos`, ve al panel izquierdo **Control de Inventario**.
2. Si la base de datos está recién creada, verás el botón **"Cargar catálogo ejemplo"**. Haz clic en él para insertar los 7 productos iniciales de Mandrágora en MongoDB Atlas.
3. Prueba el interruptor (**Disponible / Agotado**) en cualquier producto y también el botón **+ Nuevo Producto** para dar de alta uno personalizado (por ejemplo: *Café Americano*, precio `$48`, categoría `Fijo`).

### 6.2 Probar el Menú Digital QR (Vista Cliente)
1. Haz clic en **Menú Digital · Vista QR** en la barra superior (`/menu`).
2. Comprueba que es una vista **únicamente visual / de consulta** (el cliente escanea el QR en su mesa y ordena directamente con su mesero).
3. Prueba los filtros (`Toda la Carta`, `Fijo`, `Temporada`, `Limitado`), el buscador, la vista de detalle al hacer clic en una tarjeta y el botón **🪄 Lumos / ✨ Nox**.
4. Verifica que si desactivas un producto en el POS, aquí aparece como **Agotado hoy**.

### 6.3 Crear, Modificar y Cancelar Comandas (POS ↔ Cocina en vivo)
1. Regresa a **POS / Caja** (`/staff/pos`) y haz clic en **⚡ Nueva Comanda**.
2. Escribe una mesa (ej. `Mesa 04`), añade por ejemplo `1× Cerveza de Mantequilla` y `1× Espresso Mandrágora Doble`, y presiona **Transmitir a Cocina ⚡**.
3. Ve a **Cocina (KDS)** (`/staff/cocina`) — también puedes abrirlo en otra pestaña en paralelo para ver la actualización en tiempo real vía Socket.IO.
4. Prueba las acciones de cocina y edición en vivo (disponibles tanto en **POS** como en **Cocina**):
   - **Cambiar un producto (ej. cambiar un producto por otro):** Haz clic en **Editar / Cambiar**, quita el producto anterior con **Quitar**, añade el nuevo producto del menú (ej. *Café Americano*) y presiona **Guardar Cambios en Comanda ✓**. El total se recalcula automáticamente en MongoDB.
   - **Cancelar un producto individual:** En comandas con 2 o más productos, haz clic en **`✕`** junto al artículo que deseas cancelar.
   - **Cancelar toda la comanda:** Haz clic en **Cancelar** / **Cancelar Comanda** y confirma para pasar la comanda a estado `Cancelada`.
   - **Avanzar preparación en Cocina:** Presiona **Iniciar Preparación** (`Pendiente` → `En Preparacion`) y luego **Marcar como Lista ✓** (`Lista`).

### 6.4 Cobro y Corte en Finanzas
1. En **POS / Caja**, haz clic en **Cobrar Cuenta** en una comanda activa, elige el método de pago (`Efectivo`, `Clip`, `Amex`, `Contactless` o `Link`) y pulsa **Confirmar Pago ✓**.
2. La comanda pasará a estado `Pagada` y se creará automáticamente una transacción de `Ingreso` en MongoDB.
3. Entra a **Finanzas · Corte Diario** (`/staff/finanzas`) para ver los totales del día (**Ingresos de Hoy**, **Egresos de Hoy**, **Balance Neto**), el desglose por método de pago y probar el formulario **Registrar Movimiento** (por ejemplo registrar un egreso operativo).

---

## 7. Scripts Útiles de Verificación

### Backend (`cafeteria-backend/`)
| Comando | Uso |
| :--- | :--- |
| `npm run start:dev` | Inicia el servidor en modo desarrollo con recarga automática |
| `npm run build` | Compila TypeScript en `dist/` |
| `npm run start:prod` | Ejecuta el servidor compilado (`node dist/main`) |
| `npm run lint` | Revisa reglas estáticas con `oxlint` |

### Frontend (`cafeteria-frontend/`)
| Comando | Uso |
| :--- | :--- |
| `npm run dev` | Inicia Vite en modo desarrollo (`http://localhost:5173`) |
| `npm run lint` | Ejecuta ESLint en todo el frontend |
| `npm run build` | Verifica tipos (`tsc -b`) y genera la carpeta `dist/` de producción |
| `npm run preview` | Previsualiza el build de producción generado |

---

## 8. Solución de Problemas Frecuentes

| Problema | Causa probable | Solución |
| :--- | :--- | :--- |
| Error `MongooseServerSelectionError` o timeout al iniciar backend | IP no permitida en MongoDB Atlas o contraseña mal escrita en `.env` | En MongoDB Atlas ve a **Network Access** y agrega `0.0.0.0/0`. Revisa que en `.env` hayas quitado `<` y `>` de `<db_password>`. |
| `bad auth : authentication failed` en backend | Usuario o contraseña incorrectos en `MONGODB_URI` | Verifica usuario/contraseña en **Database Access** dentro de Atlas y actualiza `cafeteria-backend/.env`. |
| El frontend muestra `● Modo Demo Local` en lugar de `● API Conectada` | El backend no está corriendo en el puerto `3000` | Asegúrate de tener ejecutándose `npm run start:dev` en `cafeteria-backend` y verifica `http://localhost:3000/api`. |
| Error `EADDRINUSE: address already in use :::3000` | Ya hay otro proceso usando el puerto `3000` | Cierra la terminal anterior o cambia `PORT=3001` en `cafeteria-backend/.env` y `VITE_API_URL=http://localhost:3001` en `cafeteria-frontend/.env`. |
| Error `process.loadEnvFile is not a function` | Versión de Node.js antigua (`< 20.12`) | Actualiza Node.js a `v22 LTS` o `v24`. |
| Error `429 Too Many Requests` | Límite de peticiones de `ThrottlerModule` superado por clics muy rápidos | Espera unos segundos; la configuración actual permite hasta `15 req/s` y `120 req/min`. |
| Cambios visuales o logos no actualizados | Caché del navegador | Presiona `Ctrl + Shift + R` (Windows/Linux) o `Cmd + Shift + R` (macOS). |
