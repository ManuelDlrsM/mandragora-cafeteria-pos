import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class UpdateOrderStatusDTO {
    @ApiProperty({
        enum: ['Pendiente', 'En Preparacion', 'Lista', 'Pagada', 'Cancelada'],
        example: 'En Preparacion',
        description: 'Nuevo estado de la comanda'
    })
    @IsNotEmpty({ message: 'El campo estado no puede estar vacío' })
    @IsString()
    @IsEnum(['Pendiente', 'En Preparacion', 'Lista', 'Pagada', 'Cancelada'], {
        message: 'El estado proporcionado no es válido'
    })
    estado: string;
}