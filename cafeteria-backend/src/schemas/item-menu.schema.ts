import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class FechasDisponibilidad {
  @Prop() mesInicio?: string;
  @Prop() mesFin?: string;
  @Prop() fechaExpiracion?: Date;
  @Prop() diasDisponibles?: number;
}

@Schema({ timestamps: true , collection: 'productos' })
export class ItemMenu extends Document {
  @Prop({ required: true, enum: ['Fijo', 'Temporada', 'Limitado'] })
  tipoItem: string;

  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  descripcion: string;

  @Prop({ required: true })
  precio: number;

  @Prop({ required: true })
  imagenReferenciaTamanoUrl: string;

  @Prop({ default: true })
  activo: boolean; // Toggle de disponible / agotado (RF-07)

  @Prop({ type: FechasDisponibilidad })
  fechasDisponibilidad?: FechasDisponibilidad;
}

export const ItemMenuSchema = SchemaFactory.createForClass(ItemMenu);