import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MandragoraLayout } from '../components/layout/MandragoraLayout';
import { FinancesView } from '../views/finances/FinancesView';
import { KitchenView } from '../views/kitchen/KitchenView';
import { MenuView } from '../views/menu/MenuView';
import { PosDashboardView } from '../views/pos/PosDashboardView';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <MandragoraLayout>
        <Routes>
          {/* Vista Cliente */}
          <Route path="/menu" element={<MenuView />} />

          {/* Vistas de Personal */}
          <Route path="/staff/pos" element={<PosDashboardView />} />
          <Route path="/staff/cocina" element={<KitchenView />} />
          <Route path="/staff/finanzas" element={<FinancesView />} />

          {/* Redirección por defecto al POS */}
          <Route path="*" element={<Navigate to="/staff/pos" replace />} />
        </Routes>
      </MandragoraLayout>
    </BrowserRouter>
  );
};
