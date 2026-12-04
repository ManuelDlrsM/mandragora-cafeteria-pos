# Documentación Técnica y Funcional — Mandrágora Cafetería & Repostería

Documentación oficial del proyecto **Mandrágora**, sistema integral para gestión de cafetería y repostería temática conformado por **Menú Digital QR (solo consulta)**, **Punto de Venta (POS / Caja)**, **Pantalla de Cocina en Tiempo Real (KDS)** y **Módulo Base de Finanzas y Corte Diario**.

---

## 1. Visión General y Alcance del Sistema

El flujo operativo está diseñado alrededor de la atención en mesa por meseros:

1. **Cliente en mesa (`/menu`):** Escanea el código QR de su mesa para consultar el **Menú Digital**. Puede filtrar por categoría, buscar productos, alternar el modo visual *Lumos / Pergamino* y consultar disponibilidad en tiempo real. **No realiza pedidos desde el menú**; ordena directamente con su mesero.
2. **Mesero / Caja (`/staff/pos`):** Toma el pedido del cliente en el **POS**, crea la comanda y la transmite instantáneamente a cocina. También controla la disponibilidad de productos (`Disponible` / `Agotado`) y realiza el cobro de las cuentas.
3. **Cocina y Barra (`/staff/cocina`):** Recibe las comandas en tiempo real mediante **Socket.IO**, inicia la preparación (`Pendiente` → `En Preparacion`) y las marca como listas (`Lista`), notificando de vuelta a caja.
4. **Finanzas (`/staff/finanzas`):** Al cobrar una comanda en POS se registra automáticamente el ingreso en Finanzas con el método de pago elegido, permitiendo consultar el balance neto del día y registrar movimientos manuales.

### Roadmap (Continuación Post-Académica)
- Autenticación y control de acceso por roles (`Administrador`, `Cajero`, `Mesero`, `Cocina`).
- Gestión de recetas, insumos e inventario por gramaje/piezas.
- Mapa interactivo de mesas y división de cuentas.
- Exportación de cortes diarios y reportes históricos en PDF/Excel.

---

## 2. Arquitectura del Sistema

```mermaid
flowchart LR
    Cliente["Cliente (QR /menu)"] -->|Consulta carta| FE["Frontend React + Vite"]
    Mesero["Mesero / Caja (/staff/pos)"] -->|Crea comanda / Cobra| FE
    Cocina["Cocina KDS (/staff/cocina)"] -->|Actualiza estado| FE
    FE -->|REST HTTP / Axios| BE["Backend NestJS (Puerto 3000)"]
    FE <-->|WebSocket Socket.IO| GW["KitchenGateway (salas: cocina, caja)"]
    GW <--> BE
    BE -->|Mongoose ODM| DB[("MongoDB Atlas / Local\nDB: cafeteria_pos")]
```

### Stack Tecnológico

| Capa | Tecnologías principales |
| :--- | :--- |
| **Backend** | NestJS 12, TypeScript 6, Mongoose 9, Socket.IO (`@nestjs/platform-socket.io`), Swagger (`@nestjs/swagger`), `class-validator`, `class-transformer`, `helmet`, `@nestjs/throttler` |
| **Frontend** | React 19, TypeScript 6, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Axios, `socket.io-client` |
| **Base de datos** | MongoDB (`cafeteria_pos`) |
| **CI/CD** | GitHub Actions (`.github/workflows/ci.yml`) |

---

## 3. Estructura de Directorios

```text
mandragora-cafeteria-pos/
├── .github/
│   ├── workflows/ci.yml               # Pipeline CI (build backend + lint/build frontend)
│   └── PULL_REQUEST_TEMPLATE.md       # Plantilla estándar para Pull Requests
├── docs/
│   ├── MANUAL_INSTALACION.md          # Guía de instalación y arranque local
│   └── DOCUMENTACION_PROYECTO.md      # Documentación técnica y funcional
├── cafeteria-backend/
│   ├── .env.example                   # Plantilla de variables de entorno
│   └── src/
│       ├── main.ts                    # Bootstrap, Swagger (/api), Helmet, CORS, ValidationPipe
│       ├── app.module.ts              # Conexión Mongoose, ThrottlerGuard y módulos
│       ├── commons/filters/
│       │   └── http-exception.filter.ts  # Filtro global de excepciones (incluye CastError)
│       ├── gateways/
│       │   └── kitchen.gateway.ts     # WebSocket Gateway para salas 'cocina' y 'caja'
│       ├── schemas/
│       │   ├── item-menu.schema.ts    # Colección 'productos'
│       │   ├── comanda.schema.ts      # Colección 'comandas' (con snapshot OrdenItem)
│       │   └── transaccion-financiera.schema.ts
│       ├── menu/                      # Controlador, servicio y DTOs de menú
│       ├── orders/                    # Controlador, servicio y DTOs de comandas
│       └── finances/                  # Controlador, servicio y DTOs de finanzas
└── cafeteria-frontend/
    ├── public/logos/                  # Logos recortados de Mandrágora (wordmark y emblema)
    └── src/
        ├── index.css                  # Tokens @theme Mandrágora y animaciones mágicas CSS
        ├── types/index.ts             # Tipos TypeScript sincronizados con el backend
        ├── router/AppRouter.tsx       # Rutas: /menu, /staff/pos, /staff/cocina, /staff/finanzas
        ├── services/
        │   ├── axiosClient.ts         # Cliente HTTP base
        │   └── mandragoraApi.ts       # Capa API + normalización de estados + Modo Demo Local
        ├── components/
        │   ├── layout/MandragoraLayout.tsx
        │   └── pos/OrderCaptureModal.tsx
        └── views/
            ├── menu/MenuView.tsx
            ├── pos/PosDashboardView.tsx
            ├── kitchen/KitchenView.tsx
            └── finances/FinancesView.tsx
```

---

## 4. Identidad Visual y Paleta de Colores

La interfaz utiliza una paleta extraída directamente de los logotipos de **Mandrágora Cafetería · Repostería**, definida en `cafeteria-frontend/src/index.css`:

| Token CSS | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-mandragora-ivory` | `#FBF7F0` | Fondo principal (lienzo marfil que integra el logo) |
| `--color-mandragora-parchment` | `#F4EBDC` | Superficies secundarias, pies de página y tarjetas suaves |
| `--color-mandragora-champagne` | `#E8D2A9` | Bordes, separadores y brillos metálicos |
| `--color-mandragora-gold` | `#C89B5E` | Acentos de oro antiguo, hovers y detalles mágicos |
| `--color-mandragora-ochre` | `#9C7040` | Precios, subtítulos y estado `En Preparación` |
| `--color-mandragora-bronze` | `#6E4B2A` | Textos secundarios e iconografía |
| `--color-mandragora-bark` | `#3A2618` | Textos enfatizados y gradientes oscuros |
| `--color-mandragora-espresso` | `#23170E` | Títulos principales, barra activa y cabeceras de tickets KDS |
| `--color-mandragora-sage` | `#4F7252` | Estados `Disponible`, `Lista`, `Ingreso` y API conectada |
| `--color-mandragora-terracotta` | `#9E4239` | Estados `Agotado`, `Cancelada` y `Egreso` |
| `--color-mandragora-amber` | `#B87B2D` | Estado `Pendiente` y modo demostración local |

- **Tipografía de títulos (`--font-display`):** `Cinzel` (serif ornamental).
- **Tipografía de interfaz (`--font-sans`):** `Plus Jakarta Sans`.

---

## 5. Modelos de Datos (MongoDB / Mongoose)

### 5.1 `ItemMenu` (colección `productos`)
| Campo | Tipo | Requerido | Detalles |
| :--- | :--- | :--- | :--- |
| `tipoItem` | `string` | Sí | Enum: `'Fijo' \| 'Temporada' \| 'Limitado'` |
| `nombre` | `string` | Sí | Nombre del producto |
| `descripcion` | `string` | Sí | Descripción breve para el menú |
| `precio` | `number` | Sí | Precio unitario en MXN (`> 0`) |
| `imagenReferenciaTamanoUrl` | `string` | Sí (opcional en DTO) | Texto/referencia de tamaño o imagen |
| `activo` | `boolean` | No (default `true`) | Control de disponibilidad (`Disponible` / `Agotado`) |
| `fechasDisponibilidad` | `object` | No | `{ mesInicio, mesFin, fechaExpiracion, diasDisponibles }` |

### 5.2 `Comanda` (colección `comandas`, con `timestamps: true`)
Aplica el **Patrón Snapshot** en `items` para conservar el nombre y precio al momento de la orden aunque el menú cambie después.

| Campo | Tipo | Requerido | Detalles |
| :--- | :--- | :--- | :--- |
| `clienteOMesa` | `string` | Sí | Ej. `"Mesa 05"` o `"Barra VIP"` |
| `items` | `OrdenItem[]` | Sí | `[{ productoId: ObjectId, nombre: string, cantidad: number, precioUnitario: number }]` |
| `estado` | `string` | Sí | Enum: `'Pendiente' \| 'En Preparacion' \| 'Lista' \| 'Pagada' \| 'Cancelada'` (default `'Pendiente'`) |
| `total` | `number` | Sí | Calculado automáticamente en `OrdersService.crearOrden` |

### 5.3 `TransaccionFinanciera` (`timestamps: true`)
| Campo | Tipo | Requerido | Detalles |
| :--- | :--- | :--- | :--- |
| `comanda_id` | `ObjectId` | No | Referencia opcional a `Comanda` |
| `tipoMovimiento` | `string` | Sí | Enum: `'Ingreso' \| 'Egreso'` |
| `monto` | `number` | Sí | Monto positivo (`>= 0.01`) |
| `metodoPago` | `string` | Sí | Enum: `'Efectivo' \| 'Clip' \| 'Amex' \| 'Contactless' \| 'Link' \| 'N/A'` |
| `concepto` | `string` | Sí | Descripción del movimiento |

---

## 6. Referencia de la API REST y WebSockets

La documentación interactiva completa está disponible en `http://localhost:3000/api` (Swagger) cuando el backend está en ejecución.

### 6.1 Endpoints de Menú (`/menu`)
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/menu` | Devuelve únicamente productos activos (`activo: true`). |
| `GET` | `/menu?incluirInactivos=true` | Devuelve todos los productos ordenados alfabéticamente (usado por POS y Menú QR). |
| `GET` | `/menu/:id` | Obtiene un producto por su ID de MongoDB. |
| `POST` | `/menu` | Crea un nuevo producto (`CreateItemMenuDto`). |
| `PATCH` | `/menu/:id` | Actualiza campos o disponibilidad (`UpdateItemMenuDto`). |
| `DELETE` | `/menu/:id` | Elimina un producto por ID. |

### 6.2 Endpoints de Comandas (`/orders`)
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/orders` | Crea una comanda (`CreateOrderDto`), calcula `total` y emite evento WS `'nueva orden'` a la sala `'cocina'`. |
| `GET` | `/orders` | Lista comandas ordenadas de más reciente a más antigua. Admite filtro opcional `?estado=...`. |
| `PATCH` | `/orders/:id/items` | Actualiza la lista de productos de una comanda activa (`UpdateOrderItemsDto`: agregar, cambiar o quitar artículos), recalcula `total` y emite `'OrdenActualizada'`. |
| `PATCH` | `/orders/:id/estado` | Cambia el estado (`UpdateOrderStatusDTO`: incluye `'Cancelada'`) y emite evento WS `'OrdenActualizada'` a las salas `'caja'` y `'cocina'`. |

### 6.3 Endpoints de Finanzas (`/finances`)
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/finances` | Registra un ingreso o egreso (`CreateTransaccionDto`). |
| `GET` | `/finances` | Lista todas las transacciones ordenadas de más reciente a más antigua. |
| `GET` | `/finances/Resumen-Diario` | Devuelve agregación del día actual con `balanceGeneral` y `desgloseMetodoPago`. |

### 6.4 Eventos WebSocket (`KitchenGateway`)
- **Unirse a sala:** cliente emite `join-room` con `'cocina'` o `'caja'`.
- **Nueva comanda:** servidor emite `'nueva orden'` hacia `'cocina'` al crear una orden en `POST /orders`.
- **Cambio de estado o modificación de productos:** servidor emite `'OrdenActualizada'` hacia `'caja'` y `'cocina'` al ejecutar `PATCH /orders/:id/estado` o `PATCH /orders/:id/items`.

---

## 7. Seguridad, Validación y Resiliencia

- **Validación estricta de entrada (`main.ts`):** `ValidationPipe` global con `whitelist: true`, `forbidNonWhitelisted: true` y `transform: true`.
- **Manejo uniforme de errores (`AllExceptionsFilter`):** captura excepciones HTTP y errores `CastError` de Mongoose devolviendo JSON estructurado (`statusCode`, `timestamp`, `path`, `message`).
- **Cabeceras HTTP y Rate Limiting:** `Helmet` activo en toda la API (con CSP desactivada únicamente en `/api` para Swagger) y `ThrottlerGuard` global (`15` peticiones/segundo y `120` peticiones/minuto).
- **Resiliencia en Frontend (`mandragoraApi.ts`):**
  - Normaliza estados heredados en base de datos mediante `normalizeEstadoComanda` (p. ej. `"En preparacion"` → `"En Preparacion"`).
  - Si la API no responde por red o servidor apagado, conmuta automáticamente a **Modo Demo Local** con datos persistidos en `localStorage`.

---

## 8. Flujo de Trabajo Git para el Equipo

El repositorio utiliza la siguiente estrategia de ramas:

| Rama | Propósito |
| :--- | :--- |
| `production` | Código estable listo para despliegue en producción |
| `main` | Rama principal de integración del equipo |
| `dev/manuel` | Rama de trabajo de **Manuel** |
| `dev/derek` | Rama de trabajo de **Derek** |
| `dev/diego` | Rama de trabajo de **Diego** |

### Ciclo recomendado de trabajo
1. Sincroniza tu rama con `main` antes de empezar:
   ```bash
   git checkout dev/<tu-nombre>
   git pull origin main
   ```
2. Realiza commits claros usando prefijos convencionales (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`).
3. Sube tu rama (`git push origin dev/<tu-nombre>`) y crea un **Pull Request** hacia `main` usando la plantilla del repositorio.
---

## 9. Patrones de Diseño Utilizados (Qué son, Por qué y Diagramas)

En el desarrollo de **Mandrágora** se aplicaron patrones de diseño concretos para resolver problemas reales de una cafetería (cambios de precios en el menú, múltiples métodos de cobro, comunicación instantánea entre caja y cocina, y tolerancia a fallos).

### 9.1 Patrón Snapshot (Copia Inmutable en Comandas)
- **Ubicación en el código:** `cafeteria-backend/src/schemas/comanda.schema.ts` (`OrdenItemSchema` embebido en `Comanda`).
- **¿Qué es?** En lugar de guardar únicamente el ID del producto, el subesquema `OrdenItem` guarda una **copia instantánea ("fotografía")** del `nombre` y del `precioUnitario` tal como estaban en el momento exacto en que el cliente realizó su pedido.
- **¿Por qué se utilizó?** Si en el futuro el administrador sube el precio de la *Cerveza de Mantequilla* de `$92` a `$105` o le cambia el nombre en el menú (`ItemMenu`), las comandas históricas y los cortes de caja pasados **no se alteran** y conservan el monto real que pagó el cliente ese día.

### 9.2 Patrón Strategy (Estrategia en Métodos de Pago)
- **Ubicación en el código:** `cafeteria-backend/src/schemas/transaccion-financiera.schema.ts` (`metodoPago`) y `cafeteria-backend/src/finances/finances.service.ts`.
- **¿Qué es?** Define una familia de métodos de cobro intercambiables (`Efectivo`, `Clip`, `Amex`, `Contactless`, `Link`, `N/A`) tratados de manera uniforme por el módulo financiero para registrar ingresos/egresos y agrupar el corte diario.
- **¿Por qué se utilizó?** Permite aceptar distintas formas de pago físicas o digitales desde el POS y desglosarlas en el corte sin duplicar la lógica de creación de transacciones ni modificar el flujo de comandas si mañana se agrega otro método (por ejemplo, transferencia SPEI).

### 9.3 Patrón Observer / Publish-Subscribe (Tiempo Real con WebSockets)
- **Ubicación en el código:** `cafeteria-backend/src/gateways/kitchen.gateway.ts` (`KitchenGateway`) junto con `socket.io-client` en `PosDashboardView.tsx` y `KitchenView.tsx`.
- **¿Qué es?** El servidor actúa como emisor (*Subject*) y las pantallas de **Cocina** y **Caja** se suscriben a salas (`join-room`: `'cocina'` y `'caja'`) como observadores (*Observers*). Cuando ocurre un cambio (`nueva orden` o `OrdenActualizada`), el servidor avisa automáticamente a los interesados.
- **¿Por qué se utilizó?** Para que cocina vea pedidos nuevos o cambios de productos al instante sin tener que recargar la página manualmente, y para que caja sepa en vivo cuando un platillo ya está `Lista`.

### 9.4 Patrón Facade + Fallback (Capa Unificada en Frontend)
- **Ubicación en el código:** `cafeteria-frontend/src/services/mandragoraApi.ts`.
- **¿Qué es?** Envuelve todas las llamadas REST (`Axios`), la normalización de estados (`normalizeEstadoComanda`) y un respaldo automático en `localStorage` detrás de una única interfaz (`mandragoraApi`).
- **¿Por qué se utilizó?** Mantiene las vistas de React limpias y desacopladas de HTTP, evita errores de formato (como `"En preparacion"` vs `"En Preparacion"`) y permite usar el sistema en **Modo Demo Local** si el servidor no está encendido.

### 9.5 Inyección de Dependencias y Capas (NestJS)
- **Ubicación en el código:** Módulos `menu/`, `orders/` y `finances/` en `cafeteria-backend/src/`.
- **¿Qué es?** Separa cada módulo en **Controller** (rutas HTTP), **DTO** (validación de datos), **Service** (reglas de negocio) y **Schema/Model** (acceso a MongoDB), inyectados automáticamente por el contenedor de NestJS.
- **¿Por qué se utilizó?** Facilita las pruebas, el mantenimiento y el trabajo paralelo entre los integrantes del equipo (`Manuel`, `Derek` y `Diego`).

### 9.6 Diagrama de los Patrones de Diseño en Mandrágora

```mermaid
flowchart TB
    subgraph FE["Frontend (Patrón Facade + Observer Cliente)"]
        POS["POS / Caja"]
        KDS["Cocina (KDS)"]
        API["mandragoraApi (Facade + Fallback localStorage)"]
        POS --> API
        KDS --> API
    end

    subgraph BE["Backend NestJS (Capas + Inyección de Dependencias)"]
        OC["OrdersController / Service"]
        FC["FinancesController / Service"]
        GW["KitchenGateway (Patrón Observer / Pub-Sub)"]
        OC -->|Emite 'nueva orden' / 'OrdenActualizada'| GW
    end

    subgraph DB["MongoDB (cafeteria_pos)"]
        MENU["ItemMenu (productos)"]
        CMD["Comanda + OrdenItem (Patrón Snapshot: copia nombre y precioUnitario)"]
        FIN["TransaccionFinanciera (Patrón Strategy: Efectivo | Clip | Amex | Contactless | Link)"]
    end

    API -->|HTTP REST| OC
    API -->|HTTP REST| FC
    GW -.->|Notificación en vivo| POS
    GW -.->|Notificación en vivo| KDS
    MENU -.->|Copia al momento de ordenar| CMD
    OC --> CMD
    FC --> FIN
```

```mermaid
classDiagram
    class ItemMenu {
        +ObjectId _id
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

    ItemMenu "1" ..> "*" OrdenItemSnapshot : copia datos históricos
    Comanda "1" *-- "1..*" OrdenItemSnapshot : embebido
    Comanda "1" --> "0..1" TransaccionFinanciera : genera cobro
```

