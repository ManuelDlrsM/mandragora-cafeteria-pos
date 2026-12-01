import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { ItemMenu, ItemMenuSchema } from '../schemas/item-menu.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ItemMenu.name, schema: ItemMenuSchema }])
  ],
  controllers: [MenuController],
  providers: [MenuService]
})
export class MenuModule {}