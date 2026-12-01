import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

// 1. Subesquema para los artículos individuales (Aplicando el Patrón Snapshot)
@Schema({ _id: false }) 
export class OrdenItem {
  @Prop({ type: Types.ObjectId, ref: 'ItemMenu', required: true })
  productoId: Types.ObjectId; // Referencia al producto original por si necesitamos su imagen o receta

  @Prop({ required: true })
  nombre: string; // Snapshot del nombre

  @Prop({ required: true })
  cantidad: number;

  @Prop({ required: true })
  precioUnitario: number; // Snapshot del precio en el momento de la compra
}
const OrdenItemSchema = SchemaFactory.createForClass(OrdenItem);


// 2. Esquema principal de la Comanda
@Schema({ collection: 'comandas', timestamps: true })
export class Comanda extends Document {
  @Prop({ required: true })
  clienteOMesa: string; // Ejemplo: "Mesa 4" o "Para llevar - Harry"

  @Prop({ type: [OrdenItemSchema], required: true })
  items: OrdenItem[];

  @Prop({ 
    required: true, 
    enum: ['Pendiente', 'En Preparacion', 'Lista', 'Pagada', 'Cancelada'], 
    default: 'Pendiente' 
  })
  estado: string;

  @Prop({ required: true })
  total: number; // La suma de (cantidad * precioUnitario) de todos los items
}

export const ComandaSchema = SchemaFactory.createForClass(Comanda);