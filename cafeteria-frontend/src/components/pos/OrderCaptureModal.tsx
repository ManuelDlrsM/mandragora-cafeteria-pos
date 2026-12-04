import React, { useEffect, useState } from 'react';
import { mandragoraApi } from '../../services/mandragoraApi';
import type { Comanda, ItemMenu, ItemOrdenDto } from '../../types';

interface Props {
  orderToEdit?: Comanda;
  onOrderCreated: () => void;
  onClose: () => void;
}

export const OrderCaptureModal: React.FC<Props> = ({
  orderToEdit,
  onOrderCreated,
  onClose,
}) => {
  const isEditing = Boolean(orderToEdit);
  const [menu, setMenu] = useState<ItemMenu[]>([]);
  const [mesa, setMesa] = useState<string>(orderToEdit?.clienteOMesa ?? '');
  const [itemsSeleccionados, setItemsSeleccionados] = useState<ItemOrdenDto[]>(
    orderToEdit ? orderToEdit.items.map((item) => ({ ...item })) : []
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enviando, setEnviando] = useState<boolean>(false);

  useEffect(() => {
    mandragoraApi
      .getMenu(false)
      .then((activos) => setMenu(activos))
      .catch((err) => console.error('Error al cargar menú disponible:', err));
  }, []);

  function agregarItem(producto: ItemMenu) {
    setErrorMsg(null);
    const existeProducto = itemsSeleccionados.find((item) => item.productoId === producto._id);

    if (existeProducto) {
      setItemsSeleccionados(
        itemsSeleccionados.map((item) =>
          item.productoId === producto._id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setItemsSeleccionados([
        ...itemsSeleccionados,
        {
          productoId: producto._id,
          nombre: producto.nombre,
          cantidad: 1,
          precioUnitario: producto.precio,
        },
      ]);
    }
  }

  function cambiarCantidad(productoId: string, delta: number) {
    setErrorMsg(null);
    setItemsSeleccionados(
      itemsSeleccionados
        .map((item) =>
          item.productoId === productoId ? { ...item, cantidad: item.cantidad + delta } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  function quitarItem(productoId: string) {
    setErrorMsg(null);
    setItemsSeleccionados((prev) => prev.filter((item) => item.productoId !== productoId));
  }

  async function enviarComanda(e: React.FormEvent) {
    e.preventDefault();
    if (mesa.trim() === '' || itemsSeleccionados.length === 0) {
      setErrorMsg(
        isEditing
          ? 'La comanda debe tener al menos un producto. Si el cliente la anuló, usa "Cancelar Comanda".'
          : 'Por favor ingresa la mesa o cliente y al menos un producto.'
      );
      return;
    }

    setEnviando(true);
    setErrorMsg(null);
    try {
      if (orderToEdit) {
        await mandragoraApi.updateOrderItems(orderToEdit._id, itemsSeleccionados, mesa.trim());
      } else {
        await mandragoraApi.createOrder(mesa.trim(), itemsSeleccionados);
      }
      onOrderCreated();
      onClose();
    } catch (error) {
      console.error('Error al guardar la comanda', error);
      setErrorMsg('No se pudo guardar la comanda. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  async function cancelarComandaCompleta() {
    if (!orderToEdit) return;
    setEnviando(true);
    setErrorMsg(null);
    try {
      await mandragoraApi.updateOrderStatus(orderToEdit._id, 'Cancelada');
      onOrderCreated();
      onClose();
    } catch (error) {
      console.error('Error al cancelar comanda', error);
      setErrorMsg('No se pudo cancelar la comanda.');
    } finally {
      setEnviando(false);
    }
  }

  const totalComanda = itemsSeleccionados.reduce(
    (acc, item) => acc + item.cantidad * item.precioUnitario,
    0
  );

  return (
    <div className="fixed inset-0 bg-mandragora-espresso/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-mandragora-ivory border border-mandragora-gold/60 rounded-2xl max-w-3xl w-full p-6 shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center border-b border-mandragora-champagne pb-3 mb-4">
          <div>
            <h2
              className="text-xl font-bold text-mandragora-espresso"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {isEditing ? 'Modificar / Cambiar Productos' : 'Digitación de Comanda'}
            </h2>
            <p className="text-xs text-mandragora-bronze">
              {isEditing
                ? 'Quita, ajusta cantidades o agrega reemplazos; el total se recalcula automáticamente'
                : 'Captura en Caja (POS) y envío automático a Cocina'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full flex items-center justify-center text-mandragora-bronze hover:bg-mandragora-parchment hover:text-mandragora-espresso cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={enviarComanda} className="flex flex-col flex-1 overflow-hidden gap-4">
          <div>
            <label className="block text-xs font-semibold text-mandragora-bronze uppercase tracking-wider mb-1">
              Identificador de Mesa o Cliente
            </label>
            <input
              type="text"
              placeholder="Ej. Mesa 05 o Para llevar - Sofía"
              value={mesa}
              onChange={(e) => setMesa(e.target.value)}
              className="w-full bg-white border border-mandragora-champagne rounded-xl px-4 py-2.5 text-sm text-mandragora-espresso focus:border-mandragora-ochre focus:outline-none"
              required
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-mandragora-terracotta/10 border border-mandragora-terracotta/30 px-3 py-2 text-xs text-mandragora-terracotta">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto pr-1">
            {/* Columna 1: Menú Disponible */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-mandragora-bronze uppercase tracking-wider">
                Menú Disponible ({menu.length})
              </h3>
              {menu.length === 0 ? (
                <p className="text-xs text-mandragora-bronze/70 italic py-4">
                  No hay productos activos disponibles. Activa alguno desde el Control de Inventario.
                </p>
              ) : (
                menu.map((prod) => (
                  <div
                    key={prod._id}
                    className="bg-white border border-mandragora-champagne p-3 rounded-xl flex justify-between items-center gap-2 hover:border-mandragora-gold transition"
                  >
                    <div>
                      <p className="text-sm font-semibold text-mandragora-espresso">
                        {prod.nombre}
                      </p>
                      <p className="text-xs font-medium text-mandragora-ochre">
                        ${prod.precio.toFixed(2)} MXN
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => agregarItem(prod)}
                      className="px-3 py-1.5 btn-mandragora font-bold text-xs rounded-lg cursor-pointer shrink-0"
                    >
                      + Añadir
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Columna 2: Resumen de la Comanda */}
            <div className="bg-mandragora-parchment/70 p-4 rounded-xl border border-mandragora-champagne flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-mandragora-bronze uppercase tracking-wider mb-3">
                  Productos en Comanda
                </h3>
                {itemsSeleccionados.length === 0 ? (
                  <p className="text-xs text-mandragora-bronze/70 italic mt-6 text-center">
                    Selecciona productos del menú para armar la comanda.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {itemsSeleccionados.map((item) => (
                      <div
                        key={item.productoId}
                        className="flex justify-between items-center text-xs border-b border-mandragora-champagne pb-2 gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-mandragora-espresso truncate">
                            {item.nombre}
                          </p>
                          <p className="text-[11px] text-mandragora-bronze">
                            ${(item.cantidad * item.precioUnitario).toFixed(2)} MXN
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.productoId, -1)}
                            className="h-6 w-6 bg-white border border-mandragora-champagne rounded-md font-bold text-mandragora-espresso hover:bg-mandragora-champagne/40 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold">{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(item.productoId, 1)}
                            className="h-6 w-6 bg-white border border-mandragora-champagne rounded-md font-bold text-mandragora-espresso hover:bg-mandragora-champagne/40 cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            title="Quitar producto de la comanda"
                            onClick={() => quitarItem(item.productoId)}
                            className="ml-1 px-2 h-6 rounded-md bg-mandragora-terracotta/15 text-mandragora-terracotta hover:bg-mandragora-terracotta hover:text-white font-semibold transition cursor-pointer"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-mandragora-champagne pt-3 mt-4 space-y-2.5">
                <div className="flex justify-between items-baseline font-bold text-mandragora-espresso">
                  <span className="text-sm">
                    {isEditing ? 'Nuevo Total:' : 'Total a Cocina:'}
                  </span>
                  <span className="text-lg text-mandragora-bronze">
                    ${totalComanda.toFixed(2)} MXN
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full py-2.5 btn-mandragora font-bold rounded-xl text-xs cursor-pointer disabled:opacity-60"
                >
                  {enviando
                    ? 'Guardando...'
                    : isEditing
                    ? 'Guardar Cambios en Comanda ✓'
                    : 'Transmitir a Cocina ⚡'}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    disabled={enviando}
                    onClick={cancelarComandaCompleta}
                    className="w-full py-2 rounded-xl text-xs font-semibold border border-mandragora-terracotta/40 text-mandragora-terracotta hover:bg-mandragora-terracotta hover:text-white transition cursor-pointer"
                  >
                    Cancelar Comanda Completa
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
