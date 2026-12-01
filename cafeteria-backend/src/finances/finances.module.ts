import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FinancesController } from './finances.controller';
import { FinancesService } from './finances.service';
import { TransaccionFinanciera , TransaccionFinancieraSchema } from '../schemas/transaccion-financiera.schema';



@Module({
  imports: [
    MongooseModule.forFeature([{ name: TransaccionFinanciera.name, schema: TransaccionFinancieraSchema}]) ],
  controllers: [FinancesController],
  providers: [FinancesService]
})
export class FinancesModule {}
