import { Controller, Post, Body , Get, Patch, Param, Query} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDTO } from './dto/updateOrderStatus.dto';


@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
    constructor(private readonly ordersService : OrdersService){}

    @Post()
    @ApiOperation({ summary:'Crear una nueva Comanda'})
    @ApiResponse({status: 201, description:'La comanda fue creada exitosamente'})
    @ApiResponse({status: 400, description:'Datos invalidos en DTO'})
    crearOrden(@Body() createOrderDto : CreateOrderDto){
        return this.ordersService.crearOrden(createOrderDto);
    }

    @Get()
    @ApiOperation({ summary:'Obtener el historial de ordenes'})
    @ApiResponse({status: 200, description: 'Lista de comandas devuelta correctamente'})
    obtenerOrdenes(@Query('estado') estado?: string){
        return this.ordersService.obtenerOrdenes(estado);
    }

    @Patch(':id/estado')
    @ApiOperation({ summary: 'Cambiar el estado de una comanda' })
    @ApiResponse({ status: 200, description: 'Estado de la comanda cambiado correctamente' })
    @ApiResponse({ status: 400, description: 'Fallo con el Body favor de revisarlo' })
    cambiarEstado(
        @Param('id') id: string, 
        @Body() updateOrderStatusDTO: UpdateOrderStatusDTO
    ) {
        // Extraemos la propiedad 'estado' del DTO validado y se la pasamos al servicio
        return this.ordersService.cambiarEstado(id, updateOrderStatusDTO.estado);
    }
}
