import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { 
  IsArray, 
  IsEnum, 
  IsMongoId, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsPositive, 
  IsString, 
  ValidateNested 
} from 'class-validator';

// DTO para cada elemento dentro del arreglo 'items'
export class ItemOrdenDto {
  @ApiProperty({example: '65f1a2b3c4d5e6f7a8b9c0d1', description: 'Id unico de cada producto'})
  @IsMongoId({ message: 'El ID del producto debe ser un MongoID válido' })
  @IsNotEmpty()
  productoId: string;

  @ApiProperty({example: 'Cerveza de Mantequilla', description: 'Nombre del producto'})
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({example: '1', description: 'Cantidad consumida del producto'})
  @IsNumber()
  @IsPositive()
  cantidad: number;

  @ApiProperty({example: '90', description: 'Precio unitario de cada producto'})
  @IsNumber()
  @IsPositive()
  precioUnitario: number;
}

// DTO principal para crear una comanda
export class CreateOrderDto {
  @ApiProperty({ example: 'Mesa 3', description: 'Nombre o identificador de la mesa atendida'})
  @IsString()
  @IsNotEmpty({ message: 'El cliente o mesa es obligatorio' })
  clienteOMesa: string;

  @ApiProperty({ type: [ItemOrdenDto], description: 'Lista de productos que la mesa consume'})
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemOrdenDto)
  @IsNotEmpty()
  items: ItemOrdenDto[];

  @ApiPropertyOptional({enum: ['Pendiente', 'En Preparacion', 'Lista', 'Pagada', 'Cancelada'], example: 'En Preparacion', description: 'Estado actual del pedido en el flujo de cocina'})
  @IsOptional()
  @IsEnum(['Pendiente', 'En Preparacion', 'Lista', 'Pagada', 'Cancelada'])
  estado?: string;
}