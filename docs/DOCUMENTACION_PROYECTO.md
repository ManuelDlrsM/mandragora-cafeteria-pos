# Documentación Técnica y Manual de Instalación — Mandrágora Cafetería & Repostería

---

## Parte 1: Patrones de Diseño Utilizados

Para que **Mandrágora** sea fácil de mantener, rápido en tiempo real y seguro ante cambios de precios o fallos de conexión, el sistema combina los siguientes patrones de diseño:

### 1.1 ¿Qué patrones se usaron y por qué?

1. **Arquitectura Cliente-Servidor (API REST):**
   * **¿Qué es?** Divide el proyecto en dos programas separados que se comunican por red: el **Frontend** (las pantallas en React) y el **Backend** (el servidor en NestJS que procesa las reglas y habla con la base de datos).
   * **¿Por qué se usó?** Permite modificar el diseño visual sin tocar la base de datos y facilita conectar múltiples pantallas (Caja, Cocina y Menú QR) al mismo servidor.

2. **Arquitectura en Capas + Inyección de Dependencias + DTOs (Backend NestJS):**
   * **¿Qué es?** Organiza cada módulo (`menu`, `orders`, `finances`) en niveles ordenados: **Controller** (recibe peticiones HTTP) $\rightarrow$ **DTO** (valida que los datos vengan completos) $\rightarrow$ **Service** (aplica la lógica del negocio) $\rightarrow$ **Model** (guarda en MongoDB).
   * **¿Por qué se usó?** Evita mezclar código, impide guardar comandas incompletas y permite que varios programadores trabajen en paralelo sin estorbarse.

3. **Patrón Snapshot (Copia Inmutable en Comandas):**
   * **¿Qué es?** Al crear una comanda, el subesquema `OrdenItem` guarda una **copia exacta ("fotografía")** del `nombre` y del `precioUnitario` del producto en ese instante, en lugar de depender solo del ID del catálogo.
   * **¿Por qué se usó?** Si mañana sube el precio de una bebida en el menú, las comandas anteriores y los cortes de caja pasados conservan el monto real cobrado ese día.

4. **Patrón Strategy (Estrategia en Métodos de Pago):**
   * **¿Qué es?** Permite manejar distintos métodos de cobro (`Efectivo`, `Clip`, `Amex`, `Contactless`, `Link`, `N/A`) bajo una misma estructura uniforme en `TransaccionFinanciera`.
   * **¿Por qué se usó?** Facilita registrar cobros desde Caja y calcular el corte diario desglosado por método sin duplicar código si se agregan nuevas formas de pago.

5. **Patrón Observer / Publish-Subscribe (Tiempo Real con WebSockets):**
   * **¿Qué es?** El servidor (`KitchenGateway` con Socket.IO) avisa automáticamente a las pantallas conectadas a las salas `'cocina'` y `'caja'` cada vez que ocurre un evento (`nueva orden` o `OrdenActualizada`).
   * **¿Por qué se usó?** Cocina recibe pedidos y modificaciones al instante sin tener que recargar la página manualmente.

6. **Patrón Facade + Fallback Local (Frontend `mandragoraApi.ts`):**
   * **¿Qué es?** Centraliza todas las peticiones HTTP (usando una instancia única o **Singleton** de `axiosClient`), normaliza estados y respalda los datos en el navegador (`localStorage`).
   * **¿Por qué se usó?** Mantiene las pantallas limpias y activa automáticamente un **Modo Demo Local** si el servidor llega a apagarse.

---

### 1.2 Diagramas de los Patrones de Diseño

#### Diagrama General de Arquitectura y Flujo de Patrones

```mermaid
flowchart TB
    subgraph FE["Frontend React + Vite (Patrón Facade + Observer Cliente)"]
        POS["POS / Caja (/staff/pos)"]
        KDS["Cocina KDS (/staff/cocina)"]
        QR["Menú Digital (/menu)"]
        API["mandragoraApi (Facade + Singleton Axios + Fallback localStorage)"]
        POS --> API
        KDS --> API
        QR --> API
    end

    subgraph BE["Backend NestJS (Capas + Inyección de Dependencias + DTOs)"]
        OC["OrdersController -> OrdersService"]
        FC["FinancesController -> FinancesService"]
        GW["KitchenGateway (Patrón Observer / Pub-Sub)"]
        OC -->|Emite 'nueva orden' / 'OrdenActualizada'| GW
    end

    subgraph DB["Base de Datos MongoDB (cafeteria_pos)"]
        MENU["ItemMenu (productos)"]
        CMD["Comanda + OrdenItem (Patrón Snapshot: congela nombre y precio)"]
        FIN["TransaccionFinanciera (Patrón Strategy: Efectivo | Clip | Amex | Contactless | Link)"]
    end

    API -->|Peticiones REST JSON| OC
    API -->|Peticiones REST JSON| FC
    GW -.->|Actualización en vivo| POS
    GW -.->|Actualización en vivo| KDS
    MENU -.->|Copia datos al ordenar| CMD
    OC --> CMD
    FC --> FIN
```

#### Diagrama de Clases de los Patrones Snapshot y Strategy

```mermaid
classDiagram
    class ItemMenu {
        +ObjectId _id
        +string tipoItem
        +string nombre
        +number precio
        +boolean activo
    }
    class Comanda {
        +ObjectId _id
        +string clienteOMesa
        +string estado
        +number total
    }
    class OrdenItemSnapshot {
        <<Patrón Snapshot>>
        +ObjectId productoId
        +string nombre
        +number cantidad
        +number precioUnitario
    }
    class TransaccionFinanciera {
        <<Patrón Strategy>>
        +ObjectId comanda_id
        +string tipoMovimiento
        +number monto
        +string metodoPago
    }

    ItemMenu "1" ..> "*" OrdenItemSnapshot : copia nombre y precio histórico
    Comanda "1" *-- "1..*" OrdenItemSnapshot : embebido
    Comanda "1" --> "0..1" TransaccionFinanciera : genera ingreso al cobrar
```

---

## Parte 2: Manual de Instalación Paso a Paso

Esta guía explica cómo instalar y encender el sistema desde cero. Solo necesitas saber usar un navegador web, un editor de texto (como el Bloc de Notas o VS Code) y escribir comandos cortos en la terminal.

### Requisitos Previos
Descarga e instala estos dos programas gratuitos (instalación estándar dando clic en *"Siguiente"*):
1. **Node.js (versión 20.12, 22 o 24 LTS):** Descárgalo desde [nodejs.org](https://nodejs.org/). *(En Windows, deja marcada la casilla "Add to PATH").*
2. **Git:** Descárgalo desde [git-scm.com](https://git-scm.com/downloads).

---

### Paso 1: Verificar que Node.js y Git estén instalados
1. Abre el menú Inicio de Windows, escribe **PowerShell** y ábrelo.
2. Escribe `git --version` y presiona **Enter**.
3. Escribe `node -v` y presiona **Enter**.

* **¿Cómo saber si vas bien?** Deben mostrarse los números de versión instalados en pantalla sin errores en rojo.

![Paso 1: Verificación de Git y Node.js en PowerShell](./img/paso-1-verificacion.jpg)

---

### Paso 2: Crear la Base de Datos en la Nube (MongoDB Atlas)
1. Ingresa a [cloud.mongodb.com](https://www.mongodb.com/cloud/atlas) e inicia sesión (puedes usar tu cuenta de Google).
2. Crea un proyecto nuevo y elige el plan gratuito **M0 (Free)**.
3. En el menú izquierdo ve a **Database Access**, haz clic en **+ Add New Database User**, crea un usuario y una contraseña sencilla sin símbolos raros (ejemplo: usuario `mandragora_admin` y contraseña `Mandragora2026`) y dale permisos **Read and write to any database**.
4. En el menú izquierdo ve a **Network Access**, haz clic en **+ Add IP Address**, selecciona **Allow Access From Anywhere** (`0.0.0.0/0`) y confirma.
5. Regresa a **Database**, haz clic en **Connect $\rightarrow$ Drivers** y copia el enlace de conexión (*Connection String*). Reemplaza `<db_password>` por tu contraseña real.

* **¿Cómo saber si vas bien?** En *Network Access* el estado aparece en verde como **Active**, y tienes copiado un enlace parecido a:
  `mongodb+srv://mandragora_admin:Mandragora2026@cluster0.xxxxx.mongodb.net/?appName=Cluster0`

![Paso 2: Configuración de MongoDB Atlas y enlace de conexión](./img/paso-2-mongodb-atlas.jpg)

---

### Paso 3: Descargar el Proyecto y Configurar el Archivo `.env`
1. En PowerShell, ve a la carpeta donde guardas tus proyectos y descarga el repositorio:
   ```bash
   git clone [https://github.com/ManuelDlrsM/mandragora-cafeteria-pos.git](https://github.com/ManuelDlrsM/mandragora-cafeteria-pos.git)
   cd mandragora-cafeteria-pos/cafeteria-backend
   ```
2. Crea el archivo de configuración copiando la plantilla incluida:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Abre el archivo `cafeteria-backend/.env` con el Bloc de Notas o VS Code, pega tu enlace del Paso 2 y guarda (`Ctrl + S`):
   ```env
   MONGODB_URI=mongodb+srv://mandragora_admin:Mandragora2026@cluster0.xxxxx.mongodb.net/?appName=Cluster0
   MONGODB_DB_NAME=cafeteria_pos
   PORT=3000
   NODE_ENV=development
   ```

* **¿Cómo saber si vas bien?** Dentro de la carpeta `cafeteria-backend` existe el archivo `.env` con tu enlace real (sin los signos `<` y `>`).

![Paso 3: Descarga del proyecto y configuración de .env](./img/paso-3-clonar-env.jpg)

---

### Paso 4: Encender el Servidor (Backend)
1. En la misma terminal (dentro de `cafeteria-backend`), descarga los paquetes necesarios y arranca el servidor:
   ```bash
   npm install
   npm run start:dev
   ```
2. **Importante:** Mantén esta ventana abierta mientras uses el sistema.

* **¿Cómo saber si vas bien?** Aparecerá en la terminal el mensaje **`Nest application successfully started`** (y podrás consultar la documentación de prueba en `http://localhost:3000/api`).

![Paso 4: Arranque correcto del servidor Backend](./img/paso-4-backend.jpg)

---

### Paso 5: Encender la Interfaz Visual (Frontend)
1. Abre una **segunda ventana de PowerShell** (sin cerrar la anterior) y entra a la carpeta del frontend:
   ```bash
   cd mandragora-cafeteria-pos/cafeteria-frontend
   ```
2. Instala sus paquetes y enciende la pantalla web:
   ```bash
   npm install
   npm run dev
   ```
3. Abre tu navegador (Chrome o Edge) y entra a: **`http://localhost:5173`**

* **¿Cómo saber si vas bien?** En la terminal aparece `Local: http://localhost:5173/` y en la barra superior de la página verás el indicador verde **`● API Conectada`**.

![Paso 5: Ejecución del Frontend y vista en el navegador](./img/paso-5-frontend.jpg)

---

### Paso 6: Carga de Información Inicial en la Base de Datos

Para que el sistema funcione correctamente desde el primer uso, toma en cuenta lo siguiente sobre la base de datos **`cafeteria_pos`**:

* **Creación automática:** No necesitas crear tablas ni colecciones manualmente en MongoDB Atlas. El sistema crea automáticamente `productos`, `comandas` y `transaccionfinancieras` en cuanto se guardan datos.
* **Cantidad mínima de datos requerida:**
  * **Menú (`productos`):** Necesita **al menos 1 producto activo** (se recomiendan **5 a 7 productos** de prueba) para que el cajero pueda levantar comandas en el POS y el cliente pueda consultar la carta en el Menú QR.
  * **Comandas y Finanzas (`comandas`, `transaccionfinancieras`):** Inician vacías (`0` registros) y se van llenando automáticamente al crear pedidos y cobrar cuentas.

#### ¿Cómo cargar los productos iniciales? (Elige una opción)

**Opción A — Con 1 clic desde la pantalla del POS (Recomendada):**
1. Entra en tu navegador a **`http://localhost:5173/staff/pos`**.
2. En el panel izquierdo (**Control de Inventario**), si la base de datos está vacía, haz clic en el botón **"Cargar catálogo ejemplo"**. Esto insertará automáticamente **7 productos iniciales** de Mandrágora en MongoDB.
3. También puedes agregar productos uno por uno usando el botón **"+ Nuevo Producto"**.

**Opción B — Carga manual mediante la API (Swagger):**
1. Abre **`http://localhost:3000/api`** en tu navegador.
2. Haz clic en **`POST /menu`** $\rightarrow$ **Try it out**, pega este ejemplo y presiona **Execute**:
   ```json
   {
     "tipoItem": "Fijo",
     "nombre": "Cerveza de Mantequilla",
     "descripcion": "Bebida cremosa de caramelo y vainilla servida fría o tibia.",
     "precio": 92,
     "activo": true
   }
   ```

---

### Paso 7: Solución Rápida de Problemas Comunes

| Si ocurre esto... | Causa común | Cómo solucionarlo |
| :--- | :--- | :--- |
| Error de conexión a MongoDB al encender el backend | Falta autorizar la IP en Atlas o la contraseña tiene `< >` | En MongoDB Atlas ve a **Network Access** y agrega `0.0.0.0/0`. Revisa `.env` y quita `<` y `>`. |
| Arriba a la derecha dice **`● Modo Demo Local`** | El servidor Backend no está encendido | Revisa que la primera terminal siga ejecutando `npm run start:dev` sin errores. |
| Error `process.loadEnvFile is not a function` | Versión antigua de Node.js | Instala Node.js **v22 LTS** o **v24** desde `nodejs.org` y reinicia PowerShell. |
| El menú aparece vacío al abrir Nueva Comanda | Aún no hay productos cargados en `cafeteria_pos` | Sigue el **Paso 6** y haz clic en **"Cargar catálogo ejemplo"** en `/staff/pos`. |