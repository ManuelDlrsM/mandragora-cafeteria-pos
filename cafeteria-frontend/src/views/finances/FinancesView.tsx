import React, { useCallback, useEffect, useState } from 'react';
import { mandragoraApi } from '../../services/mandragoraApi';
import type {
  MetodoPago,
  ResumenDiario,
  TipoMovimiento,
  TransaccionFinanciera,
} from '../../types';

const METODOS: MetodoPago[] = ['Efectivo', 'Clip', 'Amex', 'Contactless', 'Link', 'N/A'];

export const FinancesView: React.FC = () => {
  const [transacciones, setTransacciones] = useState<TransaccionFinanciera[]>([]);
  const [resumen, setResumen] = useState<ResumenDiario | null>(null);
  const [tipo, setTipo] = useState<TipoMovimiento>('Ingreso');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<MetodoPago>('Efectivo');
  const [concepto, setConcepto] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargarFinanzas = useCallback(async () => {
    try {
      const [txList, daily] = await Promise.all([
        mandragoraApi.getTransactions(),
        mandragoraApi.getDailySummary(),
      ]);
      setTransacciones(txList);
      setResumen(daily);
    } catch (error) {
      console.error('Error al cargar módulo financiero:', error);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([mandragoraApi.getTransactions(), mandragoraApi.getDailySummary()])
      .then(([txList, daily]) => {
        if (!active) return;
        setTransacciones(txList);
        setResumen(daily);
      })
      .catch((error) => {
        console.error('Error al cargar módulo financiero:', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalIngresos =
    resumen?.balanceGeneral.find((b) => b._id === 'Ingreso')?.total ?? 0;
  const totalEgresos =
    resumen?.balanceGeneral.find((b) => b._id === 'Egreso')?.total ?? 0;
  const balanceNeto = totalIngresos - totalEgresos;

  const handleRegistrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const montoNum = Number(monto);
    if (Number.isNaN(montoNum) || montoNum <= 0 || !concepto.trim()) return;

    setGuardando(true);
    try {
      await mandragoraApi.createTransaction({
        tipoMovimiento: tipo,
        monto: montoNum,
        metodoPago: metodo,
        concepto: concepto.trim(),
      });
      setMonto('');
      setConcepto('');
      await cargarFinanzas();
    } catch (error) {
      console.error('Error al registrar movimiento financiero:', error);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mandragora-champagne pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-mandragora-ochre">
            Módulo Base · Corte Diario
          </span>
          <h1
            className="text-2xl sm:text-3xl font-bold text-mandragora-espresso"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Finanzas y Movimientos
          </h1>
          <p className="text-xs sm:text-sm text-mandragora-bronze mt-0.5">
            Resumen básico de ingresos por ventas, egresos operativos y métodos de pago.
          </p>
        </div>

        <button
          type="button"
          onClick={cargarFinanzas}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-mandragora-parchment hover:bg-mandragora-champagne/60 text-mandragora-espresso border border-mandragora-champagne cursor-pointer self-start sm:self-auto"
        >
          Actualizar Corte
        </button>
      </header>

      {/* Tarjetas KPI del Día */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-mandragora-champagne rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-mandragora-bronze">
            Ingresos de Hoy
          </p>
          <p className="text-2xl font-bold text-mandragora-sage mt-2">
            +${totalIngresos.toFixed(2)} <span className="text-xs font-normal">MXN</span>
          </p>
        </div>

        <div className="bg-white border border-mandragora-champagne rounded-2xl p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-mandragora-bronze">
            Egresos de Hoy
          </p>
          <p className="text-2xl font-bold text-mandragora-terracotta mt-2">
            -${totalEgresos.toFixed(2)} <span className="text-xs font-normal">MXN</span>
          </p>
        </div>

        <div className="bg-mandragora-espresso text-mandragora-ivory border border-mandragora-gold/40 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-mandragora-champagne/80">
            Balance Neto del Día
          </p>
          <p className="text-2xl font-bold text-mandragora-champagne mt-2">
            ${balanceNeto.toFixed(2)} <span className="text-xs font-normal">MXN</span>
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna Izquierda: Registro Rápido y Desglose */}
        <div className="space-y-6">
          <form
            onSubmit={handleRegistrar}
            className="bg-white border border-mandragora-champagne rounded-2xl p-5 space-y-3 shadow-xs"
          >
            <h2 className="text-base font-bold text-mandragora-espresso">
              Registrar Movimiento
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTipo('Ingreso')}
                className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  tipo === 'Ingreso'
                    ? 'bg-mandragora-sage text-white border-mandragora-sage'
                    : 'bg-mandragora-ivory text-mandragora-bronze border-mandragora-champagne'
                }`}
              >
                + Ingreso
              </button>
              <button
                type="button"
                onClick={() => setTipo('Egreso')}
                className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  tipo === 'Egreso'
                    ? 'bg-mandragora-terracotta text-white border-mandragora-terracotta'
                    : 'bg-mandragora-ivory text-mandragora-bronze border-mandragora-champagne'
                }`}
              >
                - Egreso
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
                Monto (MXN)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                required
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="150.00"
                className="w-full px-3 py-2 rounded-xl bg-mandragora-ivory border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
                Método de Pago
              </label>
              <select
                value={metodo}
                onChange={(e) => setMetodo(e.target.value as MetodoPago)}
                className="w-full px-3 py-2 rounded-xl bg-mandragora-ivory border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
              >
                {METODOS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-mandragora-bronze uppercase mb-1">
                Concepto
              </label>
              <input
                type="text"
                required
                value={concepto}
                onChange={(e) => setConcepto(e.target.value)}
                placeholder="Ej. Compra de café en grano / Venta mostrador"
                className="w-full px-3 py-2 rounded-xl bg-mandragora-ivory border border-mandragora-champagne text-xs focus:outline-none focus:border-mandragora-ochre"
              />
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="w-full py-2.5 btn-mandragora rounded-xl text-xs font-bold cursor-pointer"
            >
              {guardando ? 'Guardando...' : 'Guardar Movimiento'}
            </button>
          </form>

          {/* Desglose por Método */}
          <div className="bg-mandragora-parchment/70 border border-mandragora-champagne rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-mandragora-espresso">
              Desglose por Método (Hoy)
            </h2>
            {!resumen || resumen.desgloseMetodoPago.length === 0 ? (
              <p className="text-xs text-mandragora-bronze italic">
                Sin movimientos registrados hoy.
              </p>
            ) : (
              <div className="space-y-2">
                {resumen.desgloseMetodoPago.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between text-xs bg-white px-3 py-2 rounded-xl border border-mandragora-champagne"
                  >
                    <span className="font-semibold text-mandragora-espresso">
                      {item._id}{' '}
                      <span className="font-normal text-mandragora-bronze">
                        ({item.cantidadTransacciones})
                      </span>
                    </span>
                    <span className="font-bold text-mandragora-bark">
                      ${item.total.toFixed(2)} MXN
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Columna Derecha: Historial Reciente */}
        <section className="lg:col-span-2 bg-white border border-mandragora-champagne rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-mandragora-espresso">
              Historial de Transacciones
            </h2>
            <span className="text-[11px] px-2.5 py-1 rounded-full bg-mandragora-parchment text-mandragora-bronze border border-mandragora-champagne">
              {transacciones.length} registros
            </span>
          </div>

          {transacciones.length === 0 ? (
            <p className="text-xs text-mandragora-bronze italic py-10 text-center">
              Aún no hay movimientos registrados.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              {transacciones.map((tx) => (
                <div
                  key={tx._id}
                  className="bg-mandragora-ivory/80 border border-mandragora-champagne p-3.5 rounded-xl flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-mandragora-espresso">
                      {tx.concepto}
                    </p>
                    <p className="text-[11px] text-mandragora-bronze mt-0.5">
                      {tx.metodoPago} ·{' '}
                      {new Date(tx.createdAt).toLocaleString('es-MX', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-bold shrink-0 ${
                      tx.tipoMovimiento === 'Ingreso'
                        ? 'text-mandragora-sage'
                        : 'text-mandragora-terracotta'
                    }`}
                  >
                    {tx.tipoMovimiento === 'Ingreso' ? '+' : '-'}${tx.monto.toFixed(2)} MXN
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
