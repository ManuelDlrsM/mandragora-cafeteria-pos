import { IsString, IsNumber, IsBoolean, IsEnum, IsOptional, IsNotEmpty, IsPositive } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateItemMenuDto {
  @ApiProperty({ enum: ['Fijo', 'Temporada', 'Limitado'],example: 'Fijo', description: 'Tipo de producto que es'})
  @IsEnum(['Fijo', 'Temporada', 'Limitado'])
  @IsNotEmpty()
  tipoItem: string;

  @ApiProperty({example: 'Pan de muerto', description: 'Nombre de el producto'})
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({example: 'Pan de muerto tradicional espolvoreado con azucar', description: 'Una breve descripcion del producto'})
  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @ApiProperty({example: 60, description: 'Precio de cada producto en valor unitario'})
  @IsNumber()
  @IsPositive()
  precio: number;

  @ApiProperty({example: 'https://ejemplo.com/cerveza-mantequilla.jpg', description: 'Url para visualizar la imagen del producto'})
  @IsString()
  @IsOptional()
  imagenReferenciaTamanoUrl: string;

  @ApiPropertyOptional({example: false, description: 'Decir si el producto esta activo o no esta activo'})
  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}