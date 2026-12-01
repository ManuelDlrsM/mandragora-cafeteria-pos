import axios from 'axios';
import axiosClient from './axiosClient';
import type {
  Comanda,
  CreateItemMenuPayload,
  EstadoComanda,
  ItemMenu,
  ItemOrdenDto,
  MetodoPago,
  ResumenDiario,
  TipoMovimiento,
  TransaccionFinanciera,
} from '../types';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const STORAGE_KEYS = {
  menu: 'mandragora_demo_menu_v2',
  orders: 'mandragora_demo_orders_v1',
  finances: 'mandragora_demo_finances_v1',
};

export const INITIAL_DEMO_MENU: ItemMenu[] = [
  {
    _id: '660000000000000000000001',
    tipoItem: 'Fijo',
    nombre: 'Cerveza de Mantequilla de la Casa',
    descripcion: 'Bebida cremosa sin alcohol con notas de caramelo tostado, vainilla y espuma dulce de mantequilla.',
    precio: 92,
    imagenReferenciaTamanoUrl: 'Tarro 14 oz',
    tamanioReferencia: '14 oz',
    activo: true,
  },
  {
    _id: '660000000000000000000002',
    tipoItem: 'Fijo',
    nombre: 'Espresso Mandrágora Doble',
    descripcion: 'Extracción intensa de tueste oscuro con notas a cacao amargo y avellana tostada.',
    precio: 58,
    imagenReferenciaTamanoUrl: 'Taza 6 oz',
    tamanioReferencia: '6 oz',
    activo: true,
  },
  {
    _id: '660000000000000000000003',
    tipoItem: 'Fijo',
    nombre: 'Elixir Latte Miel y Cardamomo',
    descripcion: 'Espresso suave sobre leche cremada infusionada con miel de azahar y cardamomo molido.',
    precio: 82,
    imagenReferenciaTamanoUrl: 'Vaso 12 oz',
    tamanioReferencia: '12 oz',
    activo: true,
  },
  {
    _id: '660000000000000000000004',
    tipoItem: 'Temporada',
    nombre: 'Pastelillo de Caldero (Calabaza y Especias)',
    descripcion: 'Bizcocho tibio relleno de crema dulce de calabaza, canela y nuez moscada con glaseado dorado.',
    precio: 78,
    imagenReferenciaTamanoUrl: 'Pieza individual',
    tamanioReferencia: '150 g',
    activo: true,
  },
  {
    _id: '660000000000000000000005',
    tipoItem: 'Temporada',
    nombre: 'Tarta Rústica de Herbología',
    descripcion: 'Base quebrada de almendra, crema de mascarpone e higos caramelizados al horno con romero.',
    precio: 95,
    imagenReferenciaTamanoUrl: 'Rebanada',
    tamanioReferencia: '180 g',
    activo: true,
  },
  {
    _id: '660000000000000000000006',
    tipoItem: 'Limitado',
    nombre: 'Poción Felix Felicis (Cold Brew Botánico)',
    descripcion: 'Cold brew de origen veracruzano con infusión cítrica, romero y destello dorado comestible.',
    precio: 98,
    imagenReferenciaTamanoUrl: 'Copa 14 oz',
    tamanioReferencia: '14 oz',
    activo: true,
  },
  {
    _id: '660000000000000000000007',
    tipoItem: 'Fijo',
    nombre: 'Croissant de las Tres Escobas',
    descripcion: 'Hojaldre artesanal fermentado 48 horas con relleno ligero de praliné de avellana tostada.',
    precio: 68,
    imagenReferenciaTamanoUrl: 'Pieza individual',
    tamanioReferencia: '140 g',
    activo: false,
  },
];

const nowIso = () => new Date().toISOString();

const INITIAL_DEMO_ORDERS: Comanda[] = [
  {
    _id: '660000000000000000000101',
    clienteOMesa: 'Mesa 03',
    items: [
      {
        productoId: '660000000000000000000002',
        nombre: 'Latte Miel y Cardamomo',
        cantidad: 2,
        precioUnitario: 82,
      },
      {
        productoId: '660000000000000000000003',
        nombre: 'Croissant de Mantequilla Avellana',
        cantidad: 1,
        precioUnitario: 68,
      },
    ],
    total: 232,
    estado: 'En Preparacion',
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    _id: '660000000000000000000102',
    clienteOMesa: 'Barra 01 - Sofía',
    items: [
      {
        productoId: '660000000000000000000005',
        nombre: 'Elixir Botánico Frío',
        cantidad: 1,
        precioUnitario: 88,
      },
      {
        productoId: '660000000000000000000004',
        nombre: 'Tarta Rústica de Higo y Nuez',
        cantidad: 1,
        precioUnitario: 95,
      },
    ],
    total: 183,
    estado: 'Pendiente',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
  },
  {
    _id: '660000000000000000000103',
    clienteOMesa: 'Mesa 01',
    items: [
      {
        productoId: '660000000000000000000001',
        nombre: 'Espresso Mandrágora Doble',
        cantidad: 2,
        precioUnitario: 58,
      },
    ],
    total: 116,
    estado: 'Lista',
    createdAt: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
  },
];

const INITIAL_DEMO_FINANCES: TransaccionFinanciera[] = [
  {
    _id: '660000000000000000000201',
    tipoMovimiento: 'Ingreso',
    monto: 245,
    metodoPago: 'Contactless',
    concepto: 'Cobro Mesa 02 (2 Lattes + Tarta)',
    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
  {
    _id: '660000000000000000000202',
    tipoMovimiento: 'Ingreso',
    monto: 150,
    metodoPago: 'Efectivo',
    concepto: 'Cobro Para Llevar - Mateo',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    _id: '660000000000000000000203',
    tipoMovimiento: 'Egreso',
    monto: 120,
    metodoPago: 'Efectivo',
    concepto: 'Compra de leche orgánica y hielo de emergencia',
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
];

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar errores de almacenamiento si el navegador restringe localStorage
  }
}

function isNetworkOrServerUnavailable(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  return !error.response || error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK';
}

function randomObjectId(): string {
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

export type ConnectionMode = 'api' | 'demo';

let lastConnectionMode: ConnectionMode = 'api';
const modeListeners = new Set<(mode: ConnectionMode) => void>();

function setConnectionMode(mode: ConnectionMode) {
  if (lastConnectionMode !== mode) {
    lastConnectionMode = mode;
    modeListeners.forEach((cb) => cb(mode));
  }
}

export function getConnectionMode(): ConnectionMode {
  return lastConnectionMode;
}

export function subscribeConnectionMode(cb: (mode: ConnectionMode) => void): () => void {
  modeListeners.add(cb);
  return () => {
    modeListeners.delete(cb);
  };
}

export function normalizeEstadoComanda(estado: string): EstadoComanda {
  const clean = estado
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (clean === 'pendiente') return 'Pendiente';
  if (clean === 'en preparacion') return 'En Preparacion';
  if (clean === 'lista') return 'Lista';
  if (clean === 'pagada') return 'Pagada';
  if (clean === 'cancelada') return 'Cancelada';
  return 'Pendiente';
}

export const mandragoraApi = {
  async getMenu(incluirInactivos = false): Promise<ItemMenu[]> {
    try {
      const res = await axiosClient.get<ItemMenu[]>('/menu', {
        params: incluirInactivos ? { incluirInactivos: 'true' } : undefined,
      });
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const items = loadLocal(STORAGE_KEYS.menu, INITIAL_DEMO_MENU);
      return incluirInactivos ? items : items.filter((item) => item.activo);
    }
  },

  async toggleMenuAvailability(id: string, activo: boolean): Promise<ItemMenu> {
    try {
      const res = await axiosClient.patch<ItemMenu>(`/menu/${id}`, { activo });
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const items = loadLocal(STORAGE_KEYS.menu, INITIAL_DEMO_MENU);
      const updated = items.map((item) => (item._id === id ? { ...item, activo } : item));
      saveLocal(STORAGE_KEYS.menu, updated);
      const found = updated.find((i) => i._id === id);
      if (!found) throw new Error('Producto no encontrado', { cause: err });
      return found;
    }
  },

  async createMenuItem(payload: CreateItemMenuPayload): Promise<ItemMenu> {
    try {
      const res = await axiosClient.post<ItemMenu>('/menu', {
        ...payload,
        imagenReferenciaTamanoUrl: payload.imagenReferenciaTamanoUrl || 'Porción estándar',
      });
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const items = loadLocal(STORAGE_KEYS.menu, INITIAL_DEMO_MENU);
      const created: ItemMenu = {
        _id: randomObjectId(),
        tipoItem: payload.tipoItem,
        nombre: payload.nombre,
        descripcion: payload.descripcion,
        precio: payload.precio,
        imagenReferenciaTamanoUrl: payload.imagenReferenciaTamanoUrl || 'Porción estándar',
        activo: payload.activo ?? true,
      };
      saveLocal(STORAGE_KEYS.menu, [created, ...items]);
      return created;
    }
  },

  async seedSampleMenuToApi(): Promise<void> {
    for (const item of INITIAL_DEMO_MENU) {
      await axiosClient.post('/menu', {
        tipoItem: item.tipoItem,
        nombre: item.nombre,
        descripcion: item.descripcion,
        precio: item.precio,
        imagenReferenciaTamanoUrl: item.imagenReferenciaTamanoUrl || 'Porción estándar',
        activo: item.activo,
      });
    }
  },

  async getOrders(estado?: EstadoComanda): Promise<Comanda[]> {
    try {
      const res = await axiosClient.get<Comanda[]>('/orders', {
        params: estado ? { estado } : undefined,
      });
      setConnectionMode('api');
      return res.data.map((o) => ({
        ...o,
        estado: normalizeEstadoComanda(o.estado),
      }));
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const orders = loadLocal(STORAGE_KEYS.orders, INITIAL_DEMO_ORDERS).map((o) => ({
        ...o,
        estado: normalizeEstadoComanda(o.estado),
      }));
      const sorted = [...orders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return estado ? sorted.filter((o) => o.estado === estado) : sorted;
    }
  },

  async createOrder(clienteOMesa: string, items: ItemOrdenDto[]): Promise<Comanda> {
    try {
      const res = await axiosClient.post<Comanda>('/orders', {
        clienteOMesa,
        items,
        estado: 'Pendiente',
      });
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const total = items.reduce((acc, item) => acc + item.cantidad * item.precioUnitario, 0);
      const nueva: Comanda = {
        _id: randomObjectId(),
        clienteOMesa,
        items,
        total,
        estado: 'Pendiente',
        createdAt: nowIso(),
      };
      const orders = loadLocal(STORAGE_KEYS.orders, INITIAL_DEMO_ORDERS);
      saveLocal(STORAGE_KEYS.orders, [nueva, ...orders]);
      return nueva;
    }
  },

  async updateOrderStatus(id: string, estado: EstadoComanda): Promise<Comanda> {
    try {
      const res = await axiosClient.patch<Comanda>(`/orders/${id}/estado`, { estado });
      setConnectionMode('api');
      return { ...res.data, estado: normalizeEstadoComanda(res.data.estado) };
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const orders = loadLocal(STORAGE_KEYS.orders, INITIAL_DEMO_ORDERS);
      const updated = orders.map((o) => (o._id === id ? { ...o, estado } : o));
      saveLocal(STORAGE_KEYS.orders, updated);
      const found = updated.find((o) => o._id === id);
      if (!found) throw new Error('Comanda no encontrada', { cause: err });
      return found;
    }
  },

  async updateOrderItems(
    id: string,
    items: ItemOrdenDto[],
    clienteOMesa?: string
  ): Promise<Comanda> {
    try {
      const res = await axiosClient.patch<Comanda>(`/orders/${id}/items`, {
        items,
        ...(clienteOMesa ? { clienteOMesa } : {}),
      });
      setConnectionMode('api');
      return { ...res.data, estado: normalizeEstadoComanda(res.data.estado) };
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const total = items.reduce((acc, item) => acc + item.cantidad * item.precioUnitario, 0);
      const orders = loadLocal(STORAGE_KEYS.orders, INITIAL_DEMO_ORDERS);
      const updated = orders.map((o) =>
        o._id === id
          ? {
              ...o,
              items,
              total,
              ...(clienteOMesa ? { clienteOMesa } : {}),
            }
          : o
      );
      saveLocal(STORAGE_KEYS.orders, updated);
      const found = updated.find((o) => o._id === id);
      if (!found) throw new Error('Comanda no encontrada', { cause: err });
      return found;
    }
  },

  async getTransactions(): Promise<TransaccionFinanciera[]> {
    try {
      const res = await axiosClient.get<TransaccionFinanciera[]>('/finances');
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const txs = loadLocal(STORAGE_KEYS.finances, INITIAL_DEMO_FINANCES);
      return [...txs].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  },

  async getDailySummary(): Promise<ResumenDiario> {
    try {
      const res = await axiosClient.get<ResumenDiario>('/finances/Resumen-Diario');
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const txs = loadLocal(STORAGE_KEYS.finances, INITIAL_DEMO_FINANCES);
      const today = new Date().toDateString();
      const todayTxs = txs.filter((t) => new Date(t.createdAt).toDateString() === today);

      const balanceMap = new Map<TipoMovimiento, number>();
      const methodMap = new Map<MetodoPago, { total: number; count: number }>();

      for (const tx of todayTxs) {
        balanceMap.set(tx.tipoMovimiento, (balanceMap.get(tx.tipoMovimiento) ?? 0) + tx.monto);
        const current = methodMap.get(tx.metodoPago) ?? { total: 0, count: 0 };
        methodMap.set(tx.metodoPago, {
          total: current.total + tx.monto,
          count: current.count + 1,
        });
      }

      return {
        balanceGeneral: Array.from(balanceMap.entries()).map(([_id, total]) => ({ _id, total })),
        desgloseMetodoPago: Array.from(methodMap.entries()).map(([_id, val]) => ({
          _id,
          total: val.total,
          cantidadTransacciones: val.count,
        })),
      };
    }
  },

  async createTransaction(payload: {
    comanda_id?: string;
    tipoMovimiento: TipoMovimiento;
    monto: number;
    metodoPago: MetodoPago;
    concepto: string;
  }): Promise<TransaccionFinanciera> {
    try {
      const res = await axiosClient.post<TransaccionFinanciera>('/finances', payload);
      setConnectionMode('api');
      return res.data;
    } catch (err) {
      if (!isNetworkOrServerUnavailable(err)) throw err;
      setConnectionMode('demo');
      const txs = loadLocal(STORAGE_KEYS.finances, INITIAL_DEMO_FINANCES);
      const created: TransaccionFinanciera = {
        _id: randomObjectId(),
        ...payload,
        createdAt: nowIso(),
      };
      saveLocal(STORAGE_KEYS.finances, [created, ...txs]);
      return created;
    }
  },

  resetLocalDemoData(): void {
    saveLocal(STORAGE_KEYS.menu, INITIAL_DEMO_MENU);
    saveLocal(STORAGE_KEYS.orders, INITIAL_DEMO_ORDERS);
    saveLocal(STORAGE_KEYS.finances, INITIAL_DEMO_FINANCES);
  },
};
