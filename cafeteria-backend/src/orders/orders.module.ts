import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { KitchenGateway } from '../gateways/kitchen.gateway';
import {Comanda, ComandaSchema} from '../schemas/comanda.schema'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Comanda.name, schema: ComandaSchema }])
  ],
  controllers: [OrdersController],
  providers: [OrdersService, KitchenGateway],
})
export class OrdersModule {}
