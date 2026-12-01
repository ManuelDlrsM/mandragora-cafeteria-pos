import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  getConnectionMode,
  subscribeConnectionMode,
  type ConnectionMode,
} from '../../services/mandragoraApi';

interface Props {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/menu', label: 'Menú Digital', subtitle: 'Vista QR' },
  { to: '/staff/pos', label: 'POS / Caja', subtitle: 'Meseros' },
  { to: '/staff/cocina', label: 'Cocina (KDS)', subtitle: 'Preparación' },
  { to: '/staff/finanzas', label: 'Finanzas', subtitle: 'Corte Diario' },
];

export const MandragoraLayout: React.FC<Props> = ({ children }) => {
  const [mode, setMode] = useState<ConnectionMode>(getConnectionMode());

  useEffect(() => {
    return subscribeConnectionMode(setMode);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-mandragora-ivory text-mandragora-espresso">
      {/* Barra superior con logotipo Mandrágora ampliado */}
      <header className="sticky top-0 z-40 bg-mandragora-ivory/95 backdrop-blur-md border-b border-mandragora-champagne shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
              {/* Logo Wordmark prominente */}
              <NavLink to="/menu" className="flex items-center gap-3 group shrink-0">
                <img
                  src="/logos/mandragora-wordmark-wide.png"
                  alt="Mandrágora Cafetería · Repostería"
                  className="h-12 sm:h-14 lg:h-[60px] w-auto max-w-none object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </NavLink>

              {/* Navegación principal */}
              <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${isActive
                        ? 'bg-mandragora-espresso text-mandragora-champagne shadow-sm'
                        : 'text-mandragora-bark hover:bg-mandragora-parchment border border-transparent hover:border-mandragora-champagne'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <span className="hidden lg:inline text-[10px] opacity-70 font-normal">
                      · {item.subtitle}
                    </span>
                  </NavLink>
                ))}
              </nav>

          {/* Indicador de estado y prototipo */}
          <div className="hidden sm:flex items-center gap-2">
                  <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-mandragora-parchment text-mandragora-bronze border border-mandragora-champagne">
                    Avance · Prototipo
                  </span>
                  <div
                    title={
                      mode === 'api'
                        ? 'Conectado al servidor NestJS y MongoDB'
                        : 'Backend no detectado: operando con datos locales de demostración'
                    }
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${mode === 'api'
                        ? 'bg-mandragora-sage/10 text-mandragora-sage border-mandragora-sage/30'
                        : 'bg-mandragora-amber/10 text-mandragora-bronze border-mandragora-gold/40'
                      }`}
            >
                  <span
                    className={`h-2 w-2 rounded-full ${mode === 'api' ? 'bg-mandragora-sage' : 'bg-mandragora-amber animate-pulse'
                      }`}
                  />
                  <span>{mode === 'api' ? 'API Conectada' : 'Modo Demo Local'}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Contenido de la vista activa */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {children}
          </main>

          {/* Pie de página informativo sobre el alcance del avance */}
          <footer className="border-t border-mandragora-champagne bg-mandragora-parchment/60 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-mandragora-bronze">
              <div className="flex items-center gap-3">
                <img
                  src="/logos/mandragora-emblem-tall.png"
                  alt="Emblema Mandrágora"
                  className="h-11 w-auto object-contain mix-blend-multiply"
                />
                <div>
                  <p className="font-semibold text-mandragora-espresso">
                    Mandrágora · Sistema Integral de Cafetería y Repostería
                  </p>
                  <p className="text-mandragora-bronze/90">
                    Avance actual: Menú Digital QR de consulta, Toma de Comandas por Meseros (POS), Cocina en vivo (KDS) y Registro Básico de Caja.
                  </p>
                </div>
              </div>
              <p className="text-[11px] bg-mandragora-ivory px-3 py-1.5 rounded-lg border border-mandragora-champagne text-mandragora-bark">
                <strong>Siguiente etapa (post-académica):</strong> Gestión de recetas e insumos, roles de personal, mesas interactivas y reportes contables avanzados.
              </p>
            </div>
          </footer>
        </div>
        );
};
