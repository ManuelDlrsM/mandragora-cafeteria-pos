# Mandrágora · Cafetería & Repostería (Sistema POS & Menú Digital)

Plataforma integral de gestión para **Mandrágora Cafetería · Repostería**, compuesta por una API en **NestJS + MongoDB + Socket.IO** y una interfaz web en **React + Vite + Tailwind CSS v4**.

---

## Arquitectura del Repositorio

```text
.
├── cafeteria-backend/     # API REST, WebSockets (Cocina/Caja) y modelos Mongoose
├── cafeteria-frontend/    # Aplicación web: Menú QR, POS/Caja, Cocina (KDS) y Finanzas
├── .github/
│   ├── workflows/ci.yml   # Integración continua (build y lint en push/PR)
│   └── PULL_REQUEST_TEMPLATE.md
└── README.md
```

---

## Módulos Principales

1. **Menú Digital QR (`/menu`)**: Carta visual temática de solo consulta para clientes en mesa (sincronizada en tiempo real con inventario de barra).
2. **POS / Caja (`/staff/pos`)**: Toma de comandas por meseros, control rápido de disponibilidad (`Disponible` / `Agotado`), alta de productos y cobro de cuentas.
3. **Cocina — KDS (`/staff/cocina`)**: Pantalla de preparación en tiempo real (`Pendiente` → `En Preparacion` → `Lista`) conectada vía Socket.IO.
4. **Finanzas (`/staff/finanzas`)**: Resumen diario de ingresos, egresos, balance neto y desglose por método de pago.

---

## Puesta en Marcha Local

### 1. Backend (`cafeteria-backend`)
```bash
cd cafeteria-backend
cp .env.example .env   # Configura MONGODB_URI con tu cadena de conexión
npm install
npm run start:dev
```
- API disponible en `http://localhost:3000`
- Documentación Swagger en `http://localhost:3000/api`

### 2. Frontend (`cafeteria-frontend`)
```bash
cd cafeteria-frontend
npm install
npm run dev
```
- Aplicación disponible en `http://localhost:5173`

> Si el backend no se encuentra activo localmente, el frontend activa automáticamente un **Modo Demo Local** (`localStorage`) para pruebas visuales.

---

## Flujo de Trabajo y Ramas (Equipo)

| Rama | Propósito | Responsable |
| :--- | :--- | :--- |
| `production` | Código estable listo para despliegue en producción | Equipo (vía Pull Request) |
| `main` | Rama principal de integración continua | Equipo (vía Pull Request) |
| `dev/manuel` | Desarrollo individual de funcionalidades | **Manuel** |
| `dev/derek` | Desarrollo individual de funcionalidades | **Derek** |
| `dev/diego` | Desarrollo individual de funcionalidades | **Diego** |

### Reglas recomendadas de colaboración
1. Trabaja siempre sobre tu rama asignada (`dev/manuel`, `dev/derek` o `dev/diego`) o crea ramas temporales `feat/<nombre>` desde `main`.
2. Antes de hacer push, verifica localmente:
   - Backend: `npm run build`
   - Frontend: `npm run lint` y `npm run build`
3. Abre un **Pull Request** hacia `main` para revisión entre compañeros antes de promover cambios a `production`.
4. **Nunca** subas archivos `.env` ni credenciales reales al repositorio.
