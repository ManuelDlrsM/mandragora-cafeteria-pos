import React, { useEffect, useMemo, useState } from 'react';
import { mandragoraApi } from '../../services/mandragoraApi';
import type { ItemMenu, TipoItem } from '../../types';

const FILTROS: Array<'Todos' | TipoItem> = ['Todos', 'Fijo', 'Temporada', 'Limitado'];

const BADGE_STYLES: Record<TipoItem, string> = {
  Fijo: 'bg-mandragora-parchment text-mandragora-bark border-mandragora-champagne',
  Temporada: 'bg-mandragora-amber/15 text-mandragora-bronze border-mandragora-gold/40',
  Limitado: 'bg-mandragora-espresso text-mandragora-champagne border-mandragora-espresso',
};

/* Vela flotante del Gran Comedor en SVG */
const FloatingCandle: React.FC<{ className?: string; delay?: string }> = ({
  className = '',
  delay = '0s',
}) => (
  <div
    className={`pointer-events-none select-none animate-candle-float ${className}`}
    style={{ animationDelay: delay }}
    aria-hidden="true"
  >
    <svg width="24" height="58" viewBox="0 0 24 58" fill="none">
      {/* Halo de luz */}
      <circle cx="12" cy="11" r="10" fill="#E8D2A9" fillOpacity="0.42" />
      {/* Llama animada */}
      <path
        className="animate-flame"
        d="M12 3C12 3 16 8.5 16 12C16 14.3 14.2 16 12 16C9.8 16 8 14.3 8 12C8 8.5 12 3 12 3Z"
        fill="#C89B5E"
      />
      <path
        className="animate-flame"
        d="M12 7C12 7 14 10 14 12C14 13.2 13.1 14 12 14C10.9 14 10 13.2 10 12C10 10 12 7 12 7Z"
        fill="#FBF7F0"
      />
      {/* Pabilo */}
      <rect x="11.4" y="15.5" width="1.2" height="3.5" fill="#3A2618" />
      {/* Cuerpo de cera */}
      <rect x="7" y="19" width="10" height="34" rx="3" fill="#F4EBDC" stroke="#C89B5E" strokeWidth="1" />
      <path d="M7 22C9 24 11 21 13 23C15 25 17 22 17 22" stroke="#E8D2A9" strokeWidth="1.5" />
    </svg>
  </div>
);

/* Snitch Dorada con alas móviles en SVG */
const GoldenSnitch: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`pointer-events-none select-none animate-snitch ${className}`} aria-hidden="true">
    <svg width="76" height="32" viewBox="0 0 76 32" fill="none">
      {/* Ala izquierda */}
      <g className="animate-wing-left">
        <path
          d="M31 16C22 7 10 5 2 9C9 12 16 14 28 17Z"
          fill="#E8D2A9"
          stroke="#9C7040"
          strokeWidth="1"
        />
        <path d="M27 16L8 10" stroke="#C89B5E" strokeWidth="0.9" />
      </g>
      {/* Ala derecha */}
      <g className="animate-wing-right">
        <path
          d="M45 16C54 7 66 5 74 9C67 12 60 14 48 17Z"
          fill="#E8D2A9"
          stroke="#9C7040"
          strokeWidth="1"
        />
        <path d="M49 16L68 10" stroke="#C89B5E" strokeWidth="0.9" />
      </g>
      {/* Esfera dorada */}
      <circle cx="38" cy="17" r="7.5" fill="url(#snitchGold)" stroke="#6E4B2A" strokeWidth="1.2" />
      <path d="M32 15C35 17 41 17 44 15" stroke="#6E4B2A" strokeWidth="0.9" strokeOpacity="0.55" />
      <circle cx="35.5" cy="14" r="1.8" fill="#FBF7F0" fillOpacity="0.85" />
      <defs>
        <radialGradient id="snitchGold" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(35 14) rotate(45) scale(11)">
          <stop stopColor="#FBF7F0" />
          <stop offset="0.45" stopColor="#C89B5E" />
          <stop offset="1" stopColor="#6E4B2A" />
        </radialGradient>
      </defs>
    </svg>
  </div>
);

/* Ícono temático sutil para bebidas/repostería */
const MagicalCardIcon: React.FC<{ tipo: TipoItem; activo: boolean }> = ({ tipo, activo }) => {
  if (tipo === 'Limitado') {
    // Frasco de poción
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path d="M9 3H15M10 3V7L5.5 14.5C4.6 16 5.7 18 7.5 18H16.5C18.3 18 19.4 16 18.5 14.5L14 7V3" stroke="#9C7040" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 14C9.5 12.8 14.5 15.2 17 14" stroke={activo ? '#C89B5E' : '#9E4239'} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (tipo === 'Temporada') {
    // Hoja de herbología / estrella mágica
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <path d="M12 3L14.3 9.2L20.5 11.5L14.3 13.8L12 20L9.7 13.8L3.5 11.5L9.7 9.2L12 3Z" stroke="#9C7040" strokeWidth="1.6" fill="#E8D2A9" fillOpacity="0.4" strokeLinejoin="round" />
      </svg>
    );
  }
  // Caldero / taza humeante
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d="M6 10H18V14C18 17.3 15.3 20 12 20C8.7 20 6 17.3 6 14V10Z" stroke="#6E4B2A" strokeWidth="1.6" fill="#E8D2A9" fillOpacity="0.35" />
      <path d="M5 10H19" stroke="#6E4B2A" strokeWidth="1.8" strokeLinecap="round" />
      {activo && (
        <>
          <path className="animate-steam" d="M10 7C10 5.5 11 5 11 4" stroke="#C89B5E" strokeWidth="1.4" strokeLinecap="round" />
          <path className="animate-steam" style={{ animationDelay: '0.9s' }} d="M14 7C14 5.5 15 5 15 4" stroke="#C89B5E" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export const MenuView: React.FC = () => {
  const [items, setItems] = useState<ItemMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<'Todos' | TipoItem>('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [lumosActivo, setLumosActivo] = useState(false);
  const [productoDetalle, setProductoDetalle] = useState<ItemMenu | null>(null);

  useEffect(() => {
    let active = true;
    mandragoraApi
      .getMenu(true)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        console.error('Error al cargar el menú digital:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const itemsFiltrados = useMemo(() => {
    return items.filter((item) => {
      const coincideTipo = filtroTipo === 'Todos' || item.tipoItem === filtroTipo;
      const term = busqueda.trim().toLowerCase();
      const coincideTexto =
        !term ||
        item.nombre.toLowerCase().includes(term) ||
        item.descripcion.toLowerCase().includes(term);
      return coincideTipo && coincideTexto;
    });
  }, [items, filtroTipo, busqueda]);

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Mágico Estilo Pergamino del Gran Comedor */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-10 transition-all duration-700 ${
          lumosActivo
            ? 'bg-gradient-to-br from-mandragora-espresso via-mandragora-bark to-[#4D331D] text-mandragora-ivory border-mandragora-gold shadow-2xl'
            : 'bg-gradient-to-br from-mandragora-parchment via-mandragora-ivory to-mandragora-champagne/45 text-mandragora-espresso border-mandragora-champagne shadow-sm'
        }`}
      >
        {/* Decoraciones animadas: Velas flotantes, Snitch Dorada y chispas mágicas */}
        <FloatingCandle className="hidden md:block absolute top-3 left-[44%]" delay="0s" />
        <FloatingCandle className="hidden lg:block absolute top-6 left-[54%] scale-90" delay="1.2s" />
        <FloatingCandle className="hidden lg:block absolute top-2 right-[26%] scale-75" delay="2.1s" />
        <GoldenSnitch className="hidden sm:block absolute top-5 right-6 sm:right-56 opacity-90" />

        {/* Destellos mágicos */}
        <span
          className="pointer-events-none select-none absolute top-7 left-7 text-mandragora-gold text-base animate-sparkle"
          aria-hidden="true"
        >
          ✦
        </span>
        <span
          className="pointer-events-none select-none absolute bottom-6 left-1/3 text-mandragora-ochre text-sm animate-sparkle"
          style={{ animationDelay: '1.1s' }}
          aria-hidden="true"
        >
          ✧
        </span>
        <span
          className="pointer-events-none select-none absolute bottom-8 right-12 text-mandragora-gold text-lg animate-sparkle"
          style={{ animationDelay: '1.8s' }}
          aria-hidden="true"
        >
          ✦
        </span>

        {/* Marcos ornamentales estilo Mapa del Merodeador */}
        <div className="pointer-events-none absolute inset-3 rounded-2xl border border-mandragora-gold/25" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase ${
                  lumosActivo
                    ? 'bg-mandragora-gold text-mandragora-espresso'
                    : 'bg-mandragora-espresso text-mandragora-champagne'
                }`}
              >
                ✦ Carta Digital QR · Solo Consulta
              </span>
              <button
                type="button"
                onClick={() => setLumosActivo((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  lumosActivo
                    ? 'bg-mandragora-ivory/15 text-mandragora-champagne border-mandragora-gold/60 hover:bg-mandragora-ivory/25'
                    : 'bg-white/80 text-mandragora-bronze border-mandragora-gold/50 hover:bg-mandragora-champagne/40'
                }`}
              >
                {lumosActivo ? '✨ Nox (Modo Pergamino)' : '🪄 Lumos (Modo Nocturno)'}
              </button>
            </div>

            <h1
              className={`text-3xl sm:text-4xl font-bold tracking-tight ${
                lumosActivo ? 'text-mandragora-champagne' : 'text-mandragora-espresso'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              El Grimorio de Mandrágora
            </h1>

            <p
              className={`text-sm sm:text-base max-w-2xl leading-relaxed ${
                lumosActivo ? 'text-mandragora-champagne/85' : 'text-mandragora-bronze'
              }`}
            >
              Bienvenido a nuestra mesa. Explora nuestras pociones de café y repostería encantada.
              Cuando hayas elegido tu favorito,{' '}
              <strong className={lumosActivo ? 'text-white' : 'text-mandragora-espresso'}>
                solicita tu orden directamente con tu mesero
              </strong>
              .
            </p>

            <div
              className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs border ${
                lumosActivo
                  ? 'bg-mandragora-espresso/60 border-mandragora-gold/40 text-mandragora-champagne'
                  : 'bg-white/80 border-mandragora-champagne text-mandragora-bark'
              }`}
            >
              <span className="animate-owl inline-block text-base" aria-hidden="true">
                🦉
              </span>
              <span>
                Disponibilidad sincronizada en vivo con barra y cocina para tu comodidad.
              </span>
            </div>
          </div>

          {/* Emblema Mandrágora con levitación mágica */}
          <div className="flex justify-center">
            <div
              className={`p-4 rounded-3xl border shadow-inner transition-all duration-700 ${
                lumosActivo
                  ? 'bg-mandragora-ivory/95 border-mandragora-gold shadow-[0_0_35px_rgba(200,155,94,0.45)]'
                  : 'bg-mandragora-ivory/85 border-mandragora-champagne'
              }`}
            >
              <img
                src="/logos/mandragora-emblem-tall.png"
                alt="Logotipo completo Mandrágora"
                className="h-44 sm:h-52 w-auto object-contain mix-blend-multiply animate-leviosa"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {FILTROS.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setFiltroTipo(tipo)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                filtroTipo === tipo
                  ? 'bg-mandragora-espresso text-mandragora-champagne border-mandragora-espresso shadow-xs'
                  : 'bg-white text-mandragora-bark border-mandragora-champagne hover:bg-mandragora-parchment'
              }`}
            >
              {tipo === 'Todos' ? '✦ Toda la Carta' : tipo}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar poción, café o postre..."
          className="w-full sm:w-72 px-4 py-2 rounded-xl bg-white border border-mandragora-champagne text-sm text-mandragora-espresso placeholder:text-mandragora-bronze/60 focus:outline-none focus:border-mandragora-ochre"
        />
      </div>

      {/* Catálogo Visual de Productos */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-48 rounded-2xl bg-mandragora-parchment/70 border border-mandragora-champagne animate-pulse"
            />
          ))}
        </div>
      ) : itemsFiltrados.length === 0 ? (
        <div className="rounded-2xl bg-white border border-mandragora-champagne p-10 text-center space-y-2">
          <p className="text-base font-semibold text-mandragora-espresso">
            No se encontraron productos en el pergamino
          </p>
          <p className="text-xs text-mandragora-bronze">
            Prueba otro filtro o búsqueda para explorar la carta de Mandrágora.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {itemsFiltrados.map((prod) => (
            <article
              key={prod._id}
              onClick={() => setProductoDetalle(prod)}
              className={`magical-card rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                prod.activo
                  ? lumosActivo
                    ? 'bg-mandragora-espresso/95 text-mandragora-ivory border-mandragora-gold/60 hover:-translate-y-1 hover:shadow-[0_12px_26px_-8px_rgba(200,155,94,0.45)]'
                    : 'bg-white border-mandragora-champagne hover:-translate-y-1 hover:border-mandragora-gold hover:shadow-lg'
                  : 'bg-mandragora-parchment/55 border-mandragora-champagne/60 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      BADGE_STYLES[prod.tipoItem]
                    }`}
                  >
                    {prod.tipoItem}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      prod.activo
                        ? 'bg-mandragora-sage/15 text-mandragora-sage border-mandragora-sage/35'
                        : 'bg-mandragora-terracotta/15 text-mandragora-terracotta border-mandragora-terracotta/35'
                    }`}
                  >
                    {prod.activo ? 'Disponible' : 'Agotado hoy'}
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    <MagicalCardIcon tipo={prod.tipoItem} activo={prod.activo} />
                  </div>
                  <div>
                    <h2
                      className={`text-lg font-bold leading-snug ${
                        lumosActivo && prod.activo
                          ? 'text-mandragora-champagne'
                          : 'text-mandragora-espresso'
                      }`}
                    >
                      {prod.nombre}
                    </h2>
                    {prod.imagenReferenciaTamanoUrl && (
                      <p
                        className={`text-[11px] font-medium mt-0.5 ${
                          lumosActivo && prod.activo
                            ? 'text-mandragora-gold'
                            : 'text-mandragora-ochre'
                        }`}
                      >
                        Presentación: {prod.imagenReferenciaTamanoUrl}
                      </p>
                    )}
                  </div>
                </div>

                <p
                  className={`text-xs leading-relaxed ${
                    lumosActivo && prod.activo
                      ? 'text-mandragora-champagne/80'
                      : 'text-mandragora-bronze'
                  }`}
                >
                  {prod.descripcion}
                </p>
              </div>

              <div
                className={`mt-5 pt-3 border-t flex items-center justify-between gap-3 ${
                  lumosActivo && prod.activo
                    ? 'border-mandragora-gold/25'
                    : 'border-mandragora-parchment'
                }`}
              >
                <span
                  className={`text-xl font-bold ${
                    lumosActivo && prod.activo
                      ? 'text-mandragora-champagne'
                      : 'text-mandragora-bark'
                  }`}
                >
                  ${prod.precio.toFixed(2)}{' '}
                  <span className="text-[11px] font-normal opacity-75">MXN</span>
                </span>

                <span
                  className={`text-[11px] font-semibold flex items-center gap-1 ${
                    lumosActivo && prod.activo
                      ? 'text-mandragora-gold'
                      : 'text-mandragora-ochre'
                  }`}
                >
                  <span>✦</span> Ver detalle
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal visual encantado de detalle del producto (solo lectura, sin botones de compra) */}
      {productoDetalle && (
        <div
          onClick={() => setProductoDetalle(null)}
          className="fixed inset-0 z-50 bg-mandragora-espresso/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full rounded-3xl bg-mandragora-ivory border-2 border-mandragora-gold p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <span className="absolute top-4 left-5 text-mandragora-gold animate-sparkle" aria-hidden="true">
              ✦
            </span>
            <button
              type="button"
              onClick={() => setProductoDetalle(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full flex items-center justify-center text-mandragora-bronze hover:bg-mandragora-parchment cursor-pointer"
            >
              ✕
            </button>

            <div className="pt-2 space-y-2 text-center">
              <span
                className={`inline-block text-[11px] font-semibold px-3 py-0.5 rounded-full border ${
                  BADGE_STYLES[productoDetalle.tipoItem]
                }`}
              >
                Edición {productoDetalle.tipoItem}
              </span>
              <h3
                className="text-2xl font-bold text-mandragora-espresso"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {productoDetalle.nombre}
              </h3>
              {productoDetalle.imagenReferenciaTamanoUrl && (
                <p className="text-xs font-medium text-mandragora-ochre">
                  Presentación sugerida: {productoDetalle.imagenReferenciaTamanoUrl}
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-mandragora-parchment/70 border border-mandragora-champagne p-4 text-sm text-mandragora-bark leading-relaxed text-center">
              {productoDetalle.descripcion}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-mandragora-bronze">
                  Precio en carta
                </p>
                <p className="text-2xl font-bold text-mandragora-espresso">
                  ${productoDetalle.precio.toFixed(2)} <span className="text-xs font-normal">MXN</span>
                </p>
              </div>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                  productoDetalle.activo
                    ? 'bg-mandragora-sage/15 text-mandragora-sage border-mandragora-sage/35'
                    : 'bg-mandragora-terracotta/15 text-mandragora-terracotta border-mandragora-terracotta/35'
                }`}
              >
                {productoDetalle.activo ? 'Disponible en barra' : 'Agotado por hoy'}
              </span>
            </div>

            <div className="rounded-xl bg-mandragora-espresso text-mandragora-champagne px-4 py-3 text-xs text-center">
              🪄 ¿Te animas? Pídelo directamente a tu <strong>mesero</strong> para enviarlo a cocina.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
