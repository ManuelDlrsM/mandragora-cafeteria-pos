import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {Model} from 'mongoose'
import { TransaccionFinanciera } from '../schemas/transaccion-financiera.schema';
import { CreateTransaccionDto } from './dto/create-transaccion.dto';

@Injectable()
export class FinancesService {
constructor(@InjectModel(TransaccionFinanciera.name) private transaccionModel: Model<TransaccionFinanciera>,
){}


    async crearTransaccion(createTransaccionDto: CreateTransaccionDto): Promise<TransaccionFinanciera>{
    const nuevaTransaccion = new this.transaccionModel(createTransaccionDto);
    return nuevaTransaccion.save();
    }

    async obtenerTransacciones(){
    return await this.transaccionModel.find().sort({ createdAt: -1}).exec();

    }

    async resumenDiario(){

        const inicioDia = new Date();
        inicioDia.setHours(0, 0, 0, 0);

        const finDia = new Date();
        finDia.setHours(23, 59, 59, 999)

        const reporte = await this.transaccionModel.aggregate([
            {
                //transacciones de el dia de hoy
                $match: {
                    createdAt: {$gte: inicioDia, $lte: finDia}
                }
            },
            {
                //Usamos $facet para una sola consulta con varios reportes
                $facet: {
                    //Total de ingresos y egresos por el tipo de pago
                    balanceGeneral: [
                        {
                            $group: {
                                _id: '$tipoMovimiento', //ingreso o egreso
                                total: {$sum: '$monto'}
                            }
                        }
                    ],
                    desgloseMetodoPago: [
                        {
                            $group: {
                                _id: '$metodoPago',
                                total: {$sum: '$monto'},
                                cantidadTransacciones: {$sum: 1}
                            }
                        }
                    ]
                }
            }
        ]);
        return reporte[0]
    }
}
