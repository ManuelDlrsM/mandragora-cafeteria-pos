import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { OrderCaptureModal } from '../../components/pos/OrderCaptureModal';
import { API_URL, mandragoraApi } from '../../services/mandragoraApi';
import type { Comanda, EstadoComanda } from '../../types';

const ESTADO_HEADER: Record<'Pendiente' | 'En Preparacion' | 'Lista', string> = {
  Pendiente: 'bg-mandragora-amber/20 text-mandragora-espresso border-mandragora-gold/60',
  'En Preparacion': 'bg-mandragora-ochre text-mandragora-ivory border-mandragora-ochre',
  Lista: 'bg-mandragora-sage text-white border-mandragora-sage',
};

export const KitchenView: React.FC = () => {
  const [ordenes, setOrdenes] = useState<Comanda[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editingOrder, setEditingOrder] = useState<Comanda | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [avisoCocina, setAvisoCocina] = useState<string | null>(null);

  const cargarOrdenes = useCallback(async () => {
    try {
      const data = await mandragoraApi.getOrders();
      const activas = data.filter(
        (o) => o.estado !== 'Pagada' && o.estado !== 'Cancelada'
      );
      setOrdenes(activas);
    } catch (error) {
      console.error('Error al cargar comandas en cocina', error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    mandragoraApi
      .getOrders()
      .then((data) => {
        if (!active) return;
        setOrdenes(data.filter((o) => o.estado !== 'Pagada' && o.estado !== 'Cancelada'));
      })
      .catch((error) => {
        console.error('Error al cargar comandas en cocina', error);
      })
      .finally(() => {
        if (active) setCargando(false);
      });

    const socket = io(API_URL, {
      reconnectionAttempts: 2,
      timeout: 3000,
    });

    socket.on('connect', () => {
      socket.emit('join-room', 'cocina');
    });

    socket.on('nueva orden', () => {
      cargarOrdenes();
    });

    socket.on('OrdenActualizada', () => {
      cargarOrdenes();
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [cargarOrdenes]);

  const cambiarEstado = async (id: string, nuevoEstado: EstadoComanda) => {
    try {
      await mandragoraApi.updateOrderStatus(id, nuevoEstado);
      setConfirmCancelId(null);
      if (nuevoEstado === 'Cancelada') {
        setAvisoCocina('Comanda cancelada correctamente.');
      }
      await cargarOrdenes();
    } catch (error) {
      console.error('Error al actualizar estado en cocina', error);
    }
  };

  const quitarProducto = async (orden: Comanda, productoId: string, nombre: string) => {
    const restantes = orden.items.filter((i) => i.productoId !== productoId);
    if (restantes.length === 0) {
      setConfirmCancelId(orden._id);
      return;
    }
    try {
      await mandragoraApi.updateOrderItems(orden._id, restantes);
      setAvisoCocina(`Se quitó "${nombre}" de la comanda de ${orden.clienteOMesa}.`);
      await cargarOrdenes();
    } catch (error) {
      console.error('Error al quitar producto desde cocina', error);
    }
  };

  const pendientes = ordenes.filter((o) => o.estado === 'Pendiente').length;
  const enPrep = ordenes.filter((o) => o.estado === 'En Preparacion').length;
  const listas = ordenes.filter((o) => o.estado === 'Lista').length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mandragora-champagne pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-mandragora-ochre">
            Pantalla de Cocina (KDS)
          </span>
          <h1
            className="text-2xl sm:text-3xl font-bold text-mandragora-espresso"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Cocina y Barra — Mandrágora
          </h1>
          <p className="text-xs sm:text-sm text-mandragora-bronze mt-0.5">
            Flujo en tiempo real: Pendiente → En Preparación → Lista para entregar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-mandragora-amber/15 text-mandragora-bronze border border-mandragora-gold/40">
            Pendientes: {pendientes}
          </span>
          <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-mandragora-ochre/15 text-mandragora-bark border border-mandragora-ochre/30">
            En Preparación: {enPrep}
          </span>
          <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-mandragora-sage/15 text-mandragora-sage border border-mandragora-sage/30">
            Listas: {listas}
          </span>
          <button
            type="button"
            onClick={cargarOrdenes}
            className="px-4 py-2 bg-mandragora-espresso hover:bg-mandragora-bark text-mandragora-champagne rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Actualizar Pantalla
          </button>
        </div>
      </header>

      {avisoCocina && (
        <div className="rounded-xl bg-mandragora-sage/10 border border-mandragora-sage/35 px-4 py-2.5 text-xs text-mandragora-espresso flex items-center justify-between">
          <span>✓ {avisoCocina}</span>
          <button
            type="button"
            onClick={() => setAvisoCocina(null)}
            className="text-mandragora-bronze hover:text-mandragora-espresso font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {cargando ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 rounded-2xl bg-mandragora-parchment/70 border border-mandragora-champagne animate-pulse"
            />
          ))}
        </div>
      ) : ordenes.length === 0 ? (
        <div className="rounded-2xl bg-white border border-mandragora-champagne p-12 text-center space-y-2">
          <p className="text-base font-bold text-mandragora-espresso">
            No hay comandas activas en cocina
          </p>
          <p className="text-xs text-mandragora-bronze">
            Crea una comanda desde POS / Caja cuando un mesero tome un pedido.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ordenes.map((orden) => {
            const badgeClass =
              ESTADO_HEADER[orden.estado as 'Pendiente' | 'En Preparacion' | 'Lista'] ??
              'bg-mandragora-parchment text-mandragora-espresso border-mandragora-champagne';
            const hora = new Date(orden.createdAt).toLocaleTimeString('es-MX', {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={orden._id}
                className="bg-white border border-mandragora-champagne rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  {/* Cabecera oscura tipo ticket */}
                  <div className="bg-mandragora-espresso text-mandragora-ivory px-5 py-3.5 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-mandragora-champagne">
                        {orden.clienteOMesa}
                      </h2>
                      <p className="text-[11px] text-mandragora-champagne/70">Recibida {hora}</p>
                    </div>
                    <span
                      className={`text-[11px] px-2.5 py-1 rounded-full font-semibold border ${badgeClass}`}
                    >
                      {orden.estado}
                    </span>
                  </div>

                  {/* Lista de productos con opción rápida de quitar artículo individual */}
                  <ul className="p-5 space-y-2.5 text-sm text-mandragora-espresso">
                    {orden.items.map((item, idx) => (
                      <li
                        key={`${item.productoId}-${idx}`}
                        className="flex justify-between items-center border-b border-mandragora-parchment pb-2 last:border-b-0 last:pb-0 gap-2"
                      >
                        <span className="font-medium">
                          <span className="inline-block min-w-6 font-bold text-mandragora-ochre">
                            {item.cantidad}×
                          </span>
                          {item.nombre}
                        </span>
                        {orden.items.length > 1 && (
                          <button
                            type="button"
                            title={`Quitar ${item.nombre}`}
                            onClick={() => quitarProducto(orden, item.productoId, item.nombre)}
                            className="px-2 py-0.5 rounded-md text-xs text-mandragora-terracotta hover:bg-mandragora-terracotta/15 transition cursor-pointer shrink-0"
                          >
                            ✕
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-mandragora-parchment/50 border-t border-mandragora-champagne space-y-2">
                  {orden.estado === 'Pendiente' && (
                    <button
                      type="button"
                      onClick={() => cambiarEstado(orden._id, 'En Preparacion')}
                      className="w-full py-2.5 btn-mandragora font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Iniciar Preparación
                    </button>
                  )}
                  {orden.estado === 'En Preparacion' && (
                    <button
                      type="button"
                      onClick={() => cambiarEstado(orden._id, 'Lista')}
                      className="w-full py-2.5 bg-mandragora-sage hover:brightness-110 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                    >
                      Marcar como Lista ✓
                    </button>
                  )}
                  {orden.estado === 'Lista' && (
                    <div className="w-full py-2 text-center text-xs font-semibold text-mandragora-sage bg-mandragora-sage/10 rounded-xl border border-mandragora-sage/30">
                      Lista para entrega · Esperando cobro en POS
                    </div>
                  )}

                  {confirmCancelId === orden._id ? (
                    <div className="flex items-center justify-between gap-2 bg-mandragora-terracotta/10 border border-mandragora-terracotta/40 rounded-xl px-3 py-2">
                      <span className="text-[11px] font-semibold text-mandragora-terracotta">
                        ¿Cancelar comanda?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-2 py-1 text-[11px] text-mandragora-bronze hover:text-mandragora-espresso cursor-pointer"
                        >
                          No
                        </button>
                        <button
                          type="button"
                          onClick={() => cambiarEstado(orden._id, 'Cancelada')}
                          className="px-2.5 py-1 rounded-lg bg-mandragora-terracotta text-white text-[11px] font-bold cursor-pointer"
                        >
                          Sí, cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingOrder(orden)}
                        className="py-1.5 rounded-lg text-[11px] font-semibold border border-mandragora-champagne bg-white text-mandragora-espresso hover:bg-mandragora-parchment transition cursor-pointer"
                      >
                        Editar / Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(orden._id)}
                        className="py-1.5 rounded-lg text-[11px] font-semibold border border-mandragora-terracotta/40 text-mandragora-terracotta hover:bg-mandragora-terracotta hover:text-white transition cursor-pointer"
                      >
                        Cancelar Comanda
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingOrder && (
        <OrderCaptureModal
          orderToEdit={editingOrder}
          onClose={() => setEditingOrder(null)}
          onOrderCreated={() => {
            setEditingOrder(null);
            setAvisoCocina('Comanda actualizada correctamente.');
            cargarOrdenes();
          }}
        />
      )}
    </div>
  );
};
