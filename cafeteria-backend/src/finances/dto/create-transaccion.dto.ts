import { Type } from 'class-transformer';
import {ApiProperty} from '@nestjs/swagger'
import {  
  IsEnum, 
  IsMongoId, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsPositive, 
  IsString, 
  Min, 
} from 'class-validator';


export class CreateTransaccionDto{
    @IsMongoId({ message: 'El ID del producto debe ser un MongoID válido' })
    @ApiProperty({example: '6abf0094600050e80973bb3c', description: 'Id unico de la comanda'})
    @IsOptional()
    @IsString()
    comanda_id: string

    @ApiProperty({enum: ['Ingreso', 'Egreso'], example: 'Ingreso', description: 'Tipo de transaccion'})
    @IsEnum(['Ingreso','Egreso'])
    @IsNotEmpty()
    @IsString()
    tipoMovimiento: string

    @ApiProperty({example: 135.50, description: 'Monto total de la comanda a cobrar'})
    @IsNumber()
    @Min(0.01)
    @IsNotEmpty()
    @IsPositive()
    monto: number

    @ApiProperty({enum: ['Efectivo', 'Clip', 'Amex', 'Contactless', 'Link', 'N/A'], example: 'Contactless', description: 'Metodo con el que se pago'})
    @IsEnum(['Efectivo', 'Clip', 'Amex', 'Contactless', 'Link', 'N/A'])
    @IsNotEmpty()
    metodoPago: string

    @ApiProperty({example: 'Cuenta de la mesa X'})
    @IsString()
    @IsNotEmpty()
    concepto: string
}