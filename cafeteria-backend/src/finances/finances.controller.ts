import { Controller, Post, Get, Body } from '@nestjs/common';
import { FinancesService } from './finances.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CreateTransaccionDto } from './dto/create-transaccion.dto';

@ApiTags('Finances')
@Controller('finances')
export class FinancesController {
    constructor(private readonly financesService: FinancesService) { }

    @ApiOperation({ summary: 'Crear una nueva finanza' })
    @ApiResponse({ status: 201, description: 'Finanza creada correctamente' })
    @ApiResponse({ status: 400, description: 'Error al momento de crear finanza revisar campos de creacion' })
    @Post()
    crearTransaccion(@Body() createTransaccionDto: CreateTransaccionDto) {
        return this.financesService.crearTransaccion(createTransaccionDto)
    }

    @ApiOperation({ summary: 'Obtener el resumen de ventas diario' })
    @ApiResponse({ status: 200, description: 'Resumen diario generado correctamente' })
    @ApiResponse({ status: 400, description: 'No se pudo Generar el resumen diario' })
    @Get('Resumen-Diario')
    obtenerCorteCaja() {
        return this.financesService.resumenDiario()
    }

    @ApiOperation({ summary: 'Obtener finanzas' })
    @ApiResponse({ status: 200, description: 'Finanzas obtenidas correctamente' })
    @ApiResponse({ status: 400, description: 'Error al obtener finanzas' })
    @Get()
    obtenerTransacciones() {
        return this.financesService.obtenerTransacciones()
    }

}
