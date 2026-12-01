import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class TransaccionFinanciera extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Comanda' })
  comanda_id?: Types.ObjectId;

  @Prop({ required: true, enum: ['Ingreso', 'Egreso'] })
  tipoMovimiento: string;

  @Prop({ required: true })
  monto: number;

  @Prop({ 
    required: true, 
    enum: ['Efectivo', 'Clip', 'Amex', 'Contactless', 'Link', 'N/A'] 
  })
  metodoPago: string; // Patrón Strategy

  @Prop({ required: true })
  concepto: string;
}

export const TransaccionFinancieraSchema = SchemaFactory.createForClass(TransaccionFinanciera);