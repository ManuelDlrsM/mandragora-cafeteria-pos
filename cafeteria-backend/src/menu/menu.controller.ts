import { Controller, Get, Post, Body, Param, Patch, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import {CreateItemMenuDto} from './dto/create-item-menu.dto'
import { UpdateItemMenuDto } from './dto/update-item-menu.dto';
import { MenuService } from './menu.service';


@ApiTags('Menu')
@Controller('menu')
export class MenuController {
    constructor(private readonly menuService: MenuService){}

    @ApiOperation({summary: 'Obtener el menu de productos (por defecto solo activos)'})
    @ApiQuery({ name: 'incluirInactivos', required: false, type: Boolean })
    @ApiResponse({status: 200, description: 'Menu obtenido correctamente'})
    @ApiResponse({status: 400, description: 'No se pudo obtener el menu en este momento'})
    @Get()
    getMenu(@Query('incluirInactivos') incluirInactivos?: string){
        if (incluirInactivos === 'true') {
            return this.menuService.obtenerTodos();
        }
        return this.menuService.obtenerMenuActivo()
    }

    @ApiOperation({summary: 'Obtener por id de producto'})
    @ApiResponse({status: 200, description: 'Producto del menu obtenido correctamente'})
    @ApiResponse({status: 404, description: 'No se pudo obtener el producto con ese id'})
    @Get(':id')
    getPorID(@Param('id') idProducto: string){
        return this.menuService.obtenerPorId(idProducto);
    }

    @ApiOperation({summary: 'Actualizar producto por ID'})
    @ApiResponse({status: 200, description: 'Producto actualizado correctamente'})
    @ApiResponse({status: 404, description: 'No se pudo actualizar el producto'})
    @Patch(':id')
    actualizarPorId(@Param('id') idProducto:string,
                    @Body() cambios: UpdateItemMenuDto){
        return this.menuService.actualizarPorId(idProducto, cambios);
    }

    @ApiOperation({summary: 'Borrar producto por ID'})
    @ApiResponse({status: 200, description: 'Producto eliminado correctamente'})
    @ApiResponse({status: 404, description: 'No se pudo eliminar el producto'})
    @Delete(':id')
    borrarPorId(@Param('id') idProducto:string){
        return this.menuService.eliminarProducto(idProducto);
    }

    @ApiOperation({summary: 'Dar de alta un producto en el menu'})
    @ApiResponse({status: 201, description: 'Producto agregado correctamente'})
    @ApiResponse({status: 400, description: 'No se pudo agregar el producto'})
    @Post()
    crearItem(@Body() datosProducto: CreateItemMenuDto){
        return this.menuService.crearProducto(datosProducto)
    }
}
