export type TipoItem = 'Fijo' | 'Temporada' | 'Limitado';
export type EstadoComanda = 'Pendiente' | 'En Preparacion' | 'Lista' | 'Pagada' | 'Cancelada';
export type MetodoPago = 'Efectivo' | 'Clip' | 'Amex' | 'Contactless' | 'Link' | 'N/A';
export type TipoMovimiento = 'Ingreso' | 'Egreso';

export interface ItemMenu {
  _id: string;
  tipoItem: TipoItem;
  nombre: string;
  descripcion: string;
  precio: number;
  imagenReferenciaTamanoUrl?: string;
  tamanioReferencia?: string;
  activo: boolean;
}

export interface CreateItemMenuPayload {
  tipoItem: TipoItem;
  nombre: string;
  descripcion: string;
  precio: number;
  imagenReferenciaTamanoUrl?: string;
  activo?: boolean;
}

export interface ItemOrdenDto {
  productoId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

export interface Comanda {
  _id: string;
  clienteOMesa: string;
  items: ItemOrdenDto[];
  total: number;
  estado: EstadoComanda;
  createdAt: string;
}

export interface TransaccionFinanciera {
  _id: string;
  comanda_id?: string;
  tipoMovimiento: TipoMovimiento;
  monto: number;
  metodoPago: MetodoPago;
  concepto: string;
  createdAt: string;
}

export interface ResumenDiario {
  balanceGeneral: Array<{ _id: TipoMovimiento; total: number }>;
  desgloseMetodoPago: Array<{
    _id: MetodoPago;
    total: number;
    cantidadTransacciones: number;
  }>;
}
