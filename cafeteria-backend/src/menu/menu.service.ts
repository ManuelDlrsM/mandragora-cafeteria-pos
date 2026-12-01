import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ItemMenu } from '../schemas/item-menu.schema'; 
import { UpdateItemMenuDto } from './dto/update-item-menu.dto';
import { CreateItemMenuDto } from './dto/create-item-menu.dto';

@Injectable()
export class MenuService {
  constructor(
    @InjectModel(ItemMenu.name) private itemMenuModel: Model<ItemMenu>
  ) {}

  //Buscar por ID
  async obtenerPorId(id: string): Promise<ItemMenu>{
    const producto = await this.itemMenuModel.findById(id).exec();
    if (!producto) {
      throw new NotFoundException(`El producto con ID ${id} no fue encontrado`);
    }
    return producto;
  }


  //Actualizar un producto
  async actualizarPorId(id: string, cambios: UpdateItemMenuDto): Promise<ItemMenu>{
    const productoActualizado = await this.itemMenuModel.findByIdAndUpdate(id, cambios, {new: true}).exec();
    if(!productoActualizado){
      throw new NotFoundException(`No se pudo encontrar el producto con ID ${id} para ser actualizado`)
    }
    return productoActualizado;
  }


  //Borrar un producto
  async eliminarProducto(id: string): Promise<ItemMenu>{
    const productoAEliminar = await this.itemMenuModel.findByIdAndDelete(id).exec();
    if(!productoAEliminar){
      throw new NotFoundException(`El producto con el ID ${id} no pudo ser encontrado para su eliminacion`)
    }
    return productoAEliminar;
  }

  //Obtener el menu activo
  async obtenerMenuActivo(): Promise<ItemMenu[]> {
    return this.itemMenuModel.find({ activo: true }).exec();
  }

  //Obtener todo el menu (incluyendo productos agotados/inactivos para el POS)
  async obtenerTodos(): Promise<ItemMenu[]> {
    return this.itemMenuModel.find().sort({ nombre: 1 }).exec();
  }


  //Crear un producto
  async crearProducto(datosProducto: CreateItemMenuDto): Promise<ItemMenu> {
    const nuevoProducto = new this.itemMenuModel(datosProducto);
    return nuevoProducto.save();
  }
}