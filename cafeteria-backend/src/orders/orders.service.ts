import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Comanda} from '../schemas/comanda.schema';
import {Model} from 'mongoose';
import { CreateOrderDto } from './dto/create-order.dto';
import { KitchenGateway } from '../gateways/kitchen.gateway';
import { UpdateOrderItemsDto } from './dto/update-order-items.dto';

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Comanda.name) private comandaModel: Model<Comanda>,
        private readonly kitchenGateway: KitchenGateway
    ) {}

    //Crear comanda calculando el total automaticamente
    async crearOrden(createOrderDto: CreateOrderDto): Promise<Comanda>{
        const total = createOrderDto.items.reduce((acc, item) => {
            return acc + item.cantidad * item.precioUnitario;
        }, 0);
        const nuevaComanda = new this.comandaModel({...createOrderDto, total});
        const comandaGuardada= await nuevaComanda.save();
        this.kitchenGateway.notificarNuevaOrden(comandaGuardada);
        return comandaGuardada;
    }

    async obtenerOrdenes(estado?: string): Promise<Comanda[]>{
        const filtro = estado ? { estado } : {};
        return await this.comandaModel.find(filtro).sort({ createdAt: -1}).exec()
    }

    async cambiarEstado(id: string, nuevoEstado: string): Promise<Comanda>{
        const ordenActualizada = await this.comandaModel.findByIdAndUpdate(
            id, 
            { estado: nuevoEstado }, 
            { new: true }
        ).exec();

        if(!ordenActualizada){
            throw new NotFoundException(`No se encontró la comanda con ID ${id}`);
        }
        
        // Notificamos a caja y cocina que la orden cambió de estado
        this.kitchenGateway.notificarCambioEstado(ordenActualizada);
        return ordenActualizada;
    }

    async actualizarItems(id: string, dto: UpdateOrderItemsDto): Promise<Comanda> {
        const existente = await this.comandaModel.findById(id).exec();
        if (!existente) {
            throw new NotFoundException(`No se encontró la comanda con ID ${id}`);
        }
        if (existente.estado === 'Pagada' || existente.estado === 'Cancelada') {
            throw new BadRequestException(
                `No se pueden modificar productos de una comanda en estado ${existente.estado}`
            );
        }

        const total = dto.items.reduce((acc, item) => acc + item.cantidad * item.precioUnitario, 0);
        const payload: Record<string, unknown> = {
            items: dto.items,
            total,
        };
        if (dto.clienteOMesa) {
            payload.clienteOMesa = dto.clienteOMesa;
        }

        const ordenActualizada = await this.comandaModel
            .findByIdAndUpdate(id, payload, { new: true })
            .exec();

        if (!ordenActualizada) {
            throw new NotFoundException(`No se encontró la comanda con ID ${id}`);
        }

        this.kitchenGateway.notificarCambioEstado(ordenActualizada);
        return ordenActualizada;
    }
}
