import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ItemOrdenDto } from './create-order.dto';

export class UpdateOrderItemsDto {
  @ApiProperty({
    type: [ItemOrdenDto],
    description: 'Lista actualizada de productos de la comanda (mínimo 1 producto)',
  })
  @IsArray()
  @ArrayMinSize(1, {
    message: 'La comanda debe tener al menos un producto; para anularla cambia su estado a Cancelada',
  })
  @ValidateNested({ each: true })
  @Type(() => ItemOrdenDto)
  items: ItemOrdenDto[];

  @ApiPropertyOptional({
    example: 'Mesa 3',
    description: 'Identificador opcional actualizado de mesa o cliente',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  clienteOMesa?: string;
}
