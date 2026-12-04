import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { OrderCaptureModal } from '../../components/pos/OrderCaptureModal';
import { API_URL, getConnectionMode, mandragoraApi } from '../../services/mandragoraApi';
import type { Comanda, EstadoComanda, ItemMenu, MetodoPago, TipoItem } from '../../types';

const METODOS_PAGO: MetodoPago[] = ['Efectivo', 'Clip', 'Amex', 'Contactless', 'Link'];

const ESTADO_BADGE: Record<EstadoComanda, string> = {
  Pendiente: 'bg-mandragora-amber/15 text-mandragora-bronze border-mandragora-gold/50',
  'En Preparacion': 'bg-mandragora-ochre/15 text-mandragora-bark border-mandragora-ochre/40',
  Lista: 'bg-mandragora-sage/15 text-mandragora-sage border-mandragora-sage/40',
  Pagada: 'bg-mandragora-espresso text-mandragora-champagne border-mandragora-espresso',
  Cancelada: 'bg-mandragora-terracotta/15 text-mandragora-terracotta border-mandragora-terracotta/40',
};

export const PosDashboardView: React.FC = () => {
  const [menu, setMenu] = useState<ItemMenu[]>([]);
  const [ordenes, setOrdenes] = useState<Comanda[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingOrder, setEditingOrder] = useState<Comanda | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [showNewProduct, setShowNewProduct] = useState<boolean>(false);
  const [cobrandoId, setCobrandoId] = useState<string | null>(null);
  const [metodoCobro, setMetodoCobro] = useState<MetodoPago>('Efectivo');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Campos para crear un producto rápido desde POS
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoPrecio, setNuevoPrecio] = useState('');
  const [nuevoTipo, setNuevoTipo] = useState<TipoItem>('Fijo');
  const [nuevaDesc, setNuevaDesc] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      const [menuRes, ordersRes] = await Promise.all([
        mandragoraApi.getMenu(true),
        mandragoraApi.getOrders(),
      ]);
      setMenu(menuRes);
      setOrdenes(ordersRes);
    } catch (error) {
      console.error('Error al cargar datos del POS', error);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([mandragoraApi.getMenu(true), mandragoraApi.getOrders()])
      .then(([menuRes, ordersRes]) => {
        if (!active) return;
        setMenu(menuRes);
        setOrdenes(ordersRes);
      })
      .catch((error) => {
        console.error('Error al cargar datos del POS', error);
      });

    const socket = io(API_URL, {
      reconnectionAttempts: 2,
      timeout: 3000,
    });

    socket.on('connect', () => {
      socket.emit('join-room', 'caja');
    });

    socket.on('OrdenActualizada', () => {
      cargarDatos();
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [cargarDatos]);

  async function toggleDisponibilidad(idProducto: string, estadoActual: boolean) {
    try {
      await mandragoraApi.toggleMenuAvailability(idProducto, !estadoActual);
      await cargarDatos();
    } catch (error) {
      console.error('Error al cambiar la disponibilidad del producto', error);
    }
  }

  async function handleCrearProducto(e: React.FormEvent) {
    e.preventDefault();
    const precioNum = Number(nuevoPrecio);
    if (!nuevoNombre.trim() || !nuevaDesc.trim() || Number.isNaN(precioNum) || precioNum <= 0) {
      return;
    }

    try {
      await mandragoraApi.createMenuItem({
        nombre: nuevoNombre.trim(),
        descripcion: nuevaDesc.trim(),
        precio: precioNum,
        tipoItem: nuevoTipo,
        activo: true,
      });
      setNuevoNombre('');
      setNuevoPrecio('');
      setNuevaDesc('');
      setShowNewProduct(false);
      setStatusNotice('Producto agregado al catálogo de Mandrágora.');
      await cargarDatos();
    } catch (error) {
      console.error('Error al crear producto', error);
    }
  }

  async function handleCargarCatalogoEjemplo() {
    try {
      await mandragoraApi.seedSampleMenuToApi();
      setStatusNotice('Catálogo inicial cargado correctamente.');
      await cargarDatos();
    } catch (error) {
      console.error('Error al cargar catálogo inicial', error);
    }
  }

  async function handleCobrarOrden(orden: Comanda) {
    try {
      await mandragoraApi.updateOrderStatus(orden._id, 'Pagada');
      await mandragoraApi.createTransaction({
        comanda_id: orden._id,
        tipoMovimiento: 'Ingreso',
        monto: orden.total,
        metodoPago: metodoCobro,
        concepto: `Cobro ${orden.clienteOMesa}`,
      });
      setCobrandoId(null);
      setStatusNotice(
        `Comanda de "${orden.clienteOMesa}" cobrada ($${orden.total.toFixed(2)} MXN vía ${metodoCobro}) y registrada en Finanzas.`
      );
      await cargarDatos();
    } catch (error) {
      console.error('Error al cobrar comanda', error);
    }
  }

  async function handleCancelarOrden(orden: Comanda) {
    try {
      await mandragoraApi.updateOrderStatus(orden._id, 'Cancelada');
      setConfirmCancelId(null);
      setCobrandoId(null);
      setStatusNotice(`Comanda de "${orden.clienteOMesa}" cancelada.`);
      await cargarDatos();
    } catch (error) {
      console.error('Error al cancelar comanda', error);
    }
  }

  async function handleQuitarProducto(orden: Comanda, productoId: string, nombre: string) {
    const restantes = orden.items.filter((i) => i.productoId !== productoId);
    if (restantes.length === 0) {
      setConfirmCancelId(orden._id);
      return;
    }
    try {
      await mandragoraApi.updateOrderItems(orden._id, restantes);
      setStatusNotice(`Se quitó "${nombre}" de la comanda de ${orden.clienteOMesa}.`);
      await cargarDatos();
    } catch (error) {
      console.error('Error al quitar producto de comanda', error);
    }
  }

  const activasCount = ordenes.filter(
    (o) => o.estado !== 'Pagada' && o.estado !== 'Cancelada'
  ).length;
  const disponiblesCount = menu.filter((m) => m.activo).length;

  return (
    <div className="space-y-6">
      {/* Encabezado POS */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mandragora-champagne pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-mandragora-ochre">
            Módulo de Personal · Punto de Venta
          </span>
          <h1
            className="text-2xl sm:text-3xl font-bold text-mandragora-espresso"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            POS / Caja — Mandrágora
          </h1>
          <p className="text-xs sm:text-sm text-mandragora-bronze mt-0.5">
            Captura de comandas, control rápido de inventario ({disponiblesCount}/{menu.length} activos) y cobro en caja ({activasCount} abiertas).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNewProduct((v) => !v)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-mandragora-bronze/40 bg-white text-mandragora-espresso hover:bg-mandragora-parchment transition cursor-pointer"
          >
            {showNewProduct ? 'Cerrar Alta' : '+ Nuevo Producto'}
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 btn-mandragora font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
          >
            ⚡ Nueva Comanda
          </button>
        </div>
      </header>

      {statusNotice && (
        <div className="rounded-xl bg-mandragora-sage/10 border border-mandragora-sage/35 px-4 py-2.5 text-xs text-mandragora-espresso flex items-center justify-between">
          <span>✓ {statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-mandragora-bronze hover:text-mandragora-espresso font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Formulario rápido para agregar producto al menú */}
      {showNewProduct && (
        <form
          onSubmit={handleCrearProducto}
          className="rounded-2xl bg-mandragora-parchment/80 border border-mandragora-gold/50 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
              Nombre del producto
            </label>
            <input
              type="text"
              required
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              placeholder="Ej. Capuchino Avellana"
              className="w-full px-3 py-2 rounded-xl bg-white border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
              Precio (MXN)
            </label>
            <input
              type="number"
              min="1"
              step="0.5"
              required
              value={nuevoPrecio}
              onChange={(e) => setNuevoPrecio(e.target.value)}
              placeholder="75"
              className="w-full px-3 py-2 rounded-xl bg-white border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
              Categoría
            </label>
            <select
              value={nuevoTipo}
              onChange={(e) => setNuevoTipo(e.target.value as TipoItem)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
            >
              <option value="Fijo">Fijo</option>
              <option value="Temporada">Temporada</option>
              <option value="Limitado">Limitado</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
              Descripción breve
            </label>
            <input
              type="text"
              required
              value={nuevaDesc}
              onChange={(e) => setNuevaDesc(e.target.value)}
              placeholder="Notas de sabor o porción"
              className="w-full px-3 py-2 rounded-xl bg-white border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 btn-mandragora rounded-xl text-xs font-bold cursor-pointer h-[34px]"
          >
            Guardar Producto
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sección 1: Control de Disponibilidad de Productos */}
        <section className="bg-white border border-mandragora-champagne rounded-2xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-mandragora-espresso">
                Control de Inventario
              </h2>
              <p className="text-xs text-mandragora-bronze">
                Activa o marca como agotado en el menú digital
              </p>
            </div>
            {menu.length === 0 && getConnectionMode() === 'api' && (
              <button
                type="button"
                onClick={handleCargarCatalogoEjemplo}
                className="px-3 py-1.5 rounded-lg bg-mandragora-parchment border border-mandragora-gold text-xs font-semibold text-mandragora-espresso hover:bg-mandragora-champagne/50 cursor-pointer"
              >
                Cargar catálogo ejemplo
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            {menu.length === 0 ? (
              <p className="text-mandragora-bronze/70 text-xs italic text-center py-10">
                Aún no hay productos registrados en el menú.
              </p>
            ) : (
              menu.map((prod) => (
                <div
                  key={prod._id}
                  className="bg-mandragora-ivory/80 border border-mandragora-champagne p-3.5 rounded-xl flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-mandragora-espresso">
                        {prod.nombre}
                      </p>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-mandragora-parchment text-mandragora-bronze border border-mandragora-champagne">
                        {prod.tipoItem}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-mandragora-ochre mt-0.5">
                      ${prod.precio.toFixed(2)} MXN
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        prod.activo
                          ? 'bg-mandragora-sage/10 text-mandragora-sage border-mandragora-sage/30'
                          : 'bg-mandragora-terracotta/10 text-mandragora-terracotta border-mandragora-terracotta/30'
                      }`}
                    >
                      {prod.activo ? 'Disponible' : 'Agotado'}
                    </span>
                    <button
                      type="button"
                      aria-label={`Cambiar disponibilidad de ${prod.nombre}`}
                      onClick={() => toggleDisponibilidad(prod._id, prod.activo)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        prod.activo ? 'bg-mandragora-sage' : 'bg-mandragora-bronze/35'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          prod.activo ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Sección 2: Estado General de Comandas y Cobro */}
        <section className="bg-white border border-mandragora-champagne rounded-2xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-mandragora-espresso">
                Comandas y Cobro
              </h2>
              <p className="text-xs text-mandragora-bronze">
                Seguimiento de pedidos y registro de pago en caja
              </p>
            </div>
            <button
              type="button"
              onClick={cargarDatos}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-mandragora-parchment hover:bg-mandragora-champagne/60 text-mandragora-espresso border border-mandragora-champagne cursor-pointer"
            >
              Actualizar
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[60vh] pr-1">
            {ordenes.length === 0 ? (
              <p className="text-mandragora-bronze/70 text-xs italic text-center py-10">
                No hay comandas registradas. Crea una nueva con el botón superior.
              </p>
            ) : (
              ordenes.map((orden) => {
                const esPagable = orden.estado !== 'Pagada' && orden.estado !== 'Cancelada';
                return (
                  <div
                    key={orden._id}
                    className="bg-mandragora-ivory/80 border border-mandragora-champagne p-4 rounded-xl space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-mandragora-espresso font-bold text-base">
                          {orden.clienteOMesa}
                        </span>
                        <ul className="mt-1.5 space-y-1">
                          {orden.items.map((item, idx) => (
                            <li
                              key={`${item.productoId}-${idx}`}
                              className="flex items-center justify-between gap-2 text-xs text-mandragora-bronze"
                            >
                              <span>
                                <strong className="text-mandragora-ochre">{item.cantidad}×</strong>{' '}
                                {item.nombre}
                              </span>
                              {esPagable && orden.items.length > 1 && (
                                <button
                                  type="button"
                                  title={`Cancelar ${item.nombre}`}
                                  onClick={() =>
                                    handleQuitarProducto(orden, item.productoId, item.nombre)
                                  }
                                  className="px-1.5 py-0.5 rounded text-[10px] text-mandragora-terracotta hover:bg-mandragora-terracotta/15 cursor-pointer"
                                >
                                  ✕
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider border shrink-0 ${
                          ESTADO_BADGE[orden.estado]
                        }`}
                      >
                        {orden.estado}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-mandragora-champagne/70">
                      <span className="text-sm font-bold text-mandragora-bark">
                        Total: ${orden.total.toFixed(2)} MXN
                      </span>

                      {esPagable && cobrandoId !== orden._id && confirmCancelId !== orden._id && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingOrder(orden)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-mandragora-champagne bg-white text-mandragora-espresso hover:bg-mandragora-parchment transition cursor-pointer"
                          >
                            Editar / Cambiar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(orden._id)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-mandragora-terracotta/40 text-mandragora-terracotta hover:bg-mandragora-terracotta hover:text-white transition cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => setCobrandoId(orden._id)}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-mandragora-espresso text-mandragora-champagne hover:bg-mandragora-bark transition cursor-pointer"
                          >
                            Cobrar Cuenta
                          </button>
                        </div>
                      )}
                    </div>

                    {esPagable && confirmCancelId === orden._id && (
                      <div className="bg-mandragora-terracotta/10 border border-mandragora-terracotta/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-mandragora-terracotta">
                          ¿Cancelar toda la comanda?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2.5 py-1 rounded-lg text-xs text-mandragora-bronze hover:text-mandragora-espresso cursor-pointer"
                          >
                            Volver
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelarOrden(orden)}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-mandragora-terracotta text-white hover:brightness-110 cursor-pointer"
                          >
                            Sí, Cancelar
                          </button>
                        </div>
                      </div>
                    )}

                    {esPagable && cobrandoId === orden._id && (
                      <div className="bg-mandragora-parchment border border-mandragora-gold/60 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-mandragora-espresso">
                            Método:
                          </span>
                          <select
                            value={metodoCobro}
                            onChange={(e) => setMetodoCobro(e.target.value as MetodoPago)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-mandragora-champagne text-xs text-mandragora-espresso"
                          >
                            {METODOS_PAGO.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCobrandoId(null)}
                            className="px-2.5 py-1 rounded-lg text-xs text-mandragora-bronze hover:text-mandragora-espresso cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCobrarOrden(orden)}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-mandragora-sage text-white hover:brightness-110 cursor-pointer"
                          >
                            Confirmar Pago ✓
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {(isModalOpen || editingOrder) && (
        <OrderCaptureModal
          orderToEdit={editingOrder ?? undefined}
          onClose={() => {
            setIsModalOpen(false);
            setEditingOrder(null);
          }}
          onOrderCreated={() => {
            const wasEditing = Boolean(editingOrder);
            setIsModalOpen(false);
            setEditingOrder(null);
            setStatusNotice(
              wasEditing
                ? 'Comanda actualizada y sincronizada con Cocina.'
                : 'Nueva comanda enviada a Cocina.'
            );
            cargarDatos();
          }}
        />
      )}
    </div>
  );
};
