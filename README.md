# Mandrágora · Cafetería & Repostería (Sistema POS & Menú Digital)

Plataforma integral de gestión para **Mandrágora Cafetería · Repostería**, compuesta por una API en **NestJS + MongoDB + Socket.IO** y una interfaz web en **React + Vite + Tailwind CSS v4**.

---

## Documentación y Guías

- **[Manual de Instalación](docs/MANUAL_INSTALACION.md)** — Requisitos, configuración de `.env`, arranque de backend/frontend y solución de problemas.
- **[Documentación Técnica y Funcional](docs/DOCUMENTACION_PROYECTO.md)** — Arquitectura, esquema de base de datos, referencia de API REST/WebSockets, paleta oficial y flujo Git.

---

## Arquitectura del Repositorio

```text
.
├── docs/
│   ├── MANUAL_INSTALACION.md
│   └── DOCUMENTACION_PROYECTO.md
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

## Arranque Rápido

```bash
# 1. Backend (en cafeteria-backend/)
cp .env.example .env
npm install
npm run start:dev

# 2. Frontend (en cafeteria-frontend/)
npm install
npm run dev
```

Consulta todos los detalles en el **[Manual de Instalación](docs/MANUAL_INSTALACION.md)**.

---

## Flujo de Trabajo y Ramas (Equipo)

| Rama | Propósito | Responsable |
| :--- | :--- | :--- |
| `production` | Código estable listo para despliegue en producción | Equipo (vía Pull Request) |
| `main` | Rama principal de integración continua | Equipo (vía Pull Request) |
| `dev/manuel` | Desarrollo individual de funcionalidades | **Manuel** |
| `dev/derek` | Desarrollo individual de funcionalidades | **Derek** |
| `dev/diego` | Desarrollo individual de funcionalidades | **Diego** |
