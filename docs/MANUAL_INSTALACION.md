# Manual de Instalación — Mandrágora Cafetería & Repostería

Esta guía explica paso a paso cómo descargar, configurar, ejecutar y verificar el proyecto **Mandrágora · Sistema POS y Menú Digital** en un entorno de desarrollo local (Windows, macOS o Linux).

---

## 1. Requisitos Previos

Antes de comenzar, asegúrate de contar con las siguientes herramientas instaladas:

| Herramienta | Versión recomendada | Verificación en terminal |
| :--- | :--- | :--- |
| **Node.js** | `v22+` o `v24+` (el proyecto usa `v24.12.0`, requerida para `process.loadEnvFile`) | `node -v` |
| **npm** | `v10+` (incluido con Node.js) | `npm -v` |
| **Git** | `v2.40+` | `git --version` |
| **Base de datos** | Cuenta de **MongoDB Atlas** o instancia local de **MongoDB** | Cadena `mongodb+srv://...` o `mongodb://127.0.0.1:27017` |

> **Nota importante sobre Node.js:** El backend utiliza `process.loadEnvFile('.env')` de forma nativa (disponible desde Node.js `v20.12+` / `v22+` / `v24`). Si usas una versión anterior a `v20.12`, actualiza Node.js antes de continuar.

---

## 2. Clonar el Repositorio y Elegir Rama de Trabajo

1. Clona el repositorio privado desde GitHub:
   ```bash
   git clone https://github.com/ManuelDlrsM/mandragora-cafeteria-pos.git
   cd mandragora-cafeteria-pos
   ```
2. Cambia a tu rama de desarrollo asignada (ejemplo para Derek, Diego o Manuel):
   ```bash
   # Manuel
   git checkout dev/manuel

   # Derek
   git checkout dev/derek

   # Diego
   git checkout dev/diego
   ```
3. Si vas a iniciar una tarea nueva, actualiza primero tu rama con `main`:
   ```bash
   git pull origin main
   ```

---

## 3. Instalación y Configuración del Backend (`cafeteria-backend`)

### 3.1 Instalar dependencias
```bash
cd cafeteria-backend
npm install
```

### 3.2 Configurar variables de entorno (`.env`)
Copia el archivo de plantilla `.env.example` a `.env`:

- **En PowerShell (Windows):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **En Bash / macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Abre `cafeteria-backend/.env` y configura tus valores reales:

```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/?appName=Cluster0
MONGODB_DB_NAME=cafeteria_pos
PORT=3000
NODE_ENV=development
```

| Variable | Descripción | Valor por defecto |
| :--- | :--- | :--- |
| `MONGODB_URI` | Cadena de conexión a MongoDB Atlas o local | `mongodb://127.0.0.1:27017/cafeteria_pos` |
| `MONGODB_DB_NAME` | Nombre de la base de datos en MongoDB | `cafeteria_pos` |
| `PORT` | Puerto HTTP del servidor NestJS | `3000` |
| `NODE_ENV` | Modo de ejecución (`development` o `production`) | `development` |

> **Seguridad:** El archivo `.env` está ignorado en `.gitignore`. **Nunca** lo subas al repositorio.

### 3.3 Iniciar el servidor backend
```bash
npm run start:dev
```

Si la configuración es correcta, NestJS levantará en:
- **API REST & WebSockets:** `http://localhost:3000`
- **Documentación interactiva Swagger:** `http://localhost:3000/api`

---

## 4. Instalación y Configuración del Frontend (`cafeteria-frontend`)

Abre una **segunda terminal** (dejando el backend encendido en la primera):

### 4.1 Instalar dependencias
```bash
cd cafeteria-frontend
npm install
```

### 4.2 Variable de entorno opcional (`VITE_API_URL`)
Por defecto, el cliente Axios (`src/services/axiosClient.ts`) y Socket.IO (`src/services/mandragoraApi.ts`) apuntan a `http://localhost:3000`.  
Si tu backend corre en otra URL o puerto, crea `cafeteria-frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```

### 4.3 Iniciar el servidor de desarrollo Vite
```bash
npm run dev
```

Abre en tu navegador:
- **POS / Caja (ruta por defecto):** `http://localhost:5173/staff/pos`
- **Menú Digital QR (Vista Cliente):** `http://localhost:5173/menu`
- **Cocina — KDS:** `http://localhost:5173/staff/cocina`
- **Finanzas y Corte:** `http://localhost:5173/staff/finanzas`

> **Respaldo automático (Modo Demo Local):** Si en algún momento inicias únicamente el frontend sin encender el backend, el sistema cambia automáticamente a **Modo Demo Local** usando `localStorage` para permitir pruebas visuales completas sin bloquear la interfaz. En el encabezado verás el indicador `API Conectada` (verde) o `Modo Demo Local` (ámbar).

---

## 5. Poblar el Catálogo Inicial (Primera Ejecución)

Si tu base de datos MongoDB está vacía al iniciar por primera vez:
1. Abre `http://localhost:5173/staff/pos` con el backend encendido.
2. En la sección **Control de Inventario**, haz clic en el botón **"Cargar catálogo ejemplo"**.
3. Esto enviará automáticamente los 7 productos iniciales de Mandrágora al endpoint `POST /menu` para que queden guardados en MongoDB y visibles tanto en el POS como en el Menú Digital QR (`/menu`).

---

## 6. Verificación de Compilación y Calidad

Antes de hacer `commit` o abrir un Pull Request, ejecuta las verificaciones de ambos módulos:

### Backend
```bash
cd cafeteria-backend
npm run build      # Compila NestJS (TypeScript -> dist/)
npm run lint       # Ejecuta oxlint sobre src/ y test/
```

### Frontend
```bash
cd cafeteria-frontend
npm run lint       # Ejecuta ESLint
npm run build      # Verifica tipos (tsc -b) y genera el bundle de producción (vite build)
```

---

## 7. Solución de Problemas Frecuentes

| Síntoma | Causa probable | Solución |
| :--- | :--- | :--- |
| El frontend muestra **Modo Demo Local** aunque el backend está encendido | El backend no terminó de arrancar, está en otro puerto o bloqueó MongoDB | Verifica que la terminal del backend muestre `Nest application successfully started` y que `http://localhost:3000/api` responda. |
| Error de conexión a MongoDB Atlas (`MongooseServerSelectionError`) | Tu IP actual no está en la lista blanca de MongoDB Atlas o no hay internet | Entra a **MongoDB Atlas → Network Access** y agrega tu IP actual (o `0.0.0.0/0` en desarrollo). |
| Error `429 Too Many Requests` en consola | Límite de peticiones de `ThrottlerModule` alcanzado (`15/seg`, `120/min`) | Espera unos segundos; en producción ajusta los límites en `cafeteria-backend/src/app.module.ts`. |
| Error `CORS` al conectar frontend desde otro dominio o puerto | `main.ts` solo permite `http://localhost:5173` y `http://localhost:3000` en desarrollo | Agrega el origen correspondiente en `app.enableCors` dentro de `cafeteria-backend/src/main.ts`. |
| Cambios en logos o estilos no se ven en el navegador | Caché agresivo del navegador | Recarga limpiando caché con `Ctrl + Shift + R` (Windows/Linux) o `Cmd + Shift + R` (macOS). |
