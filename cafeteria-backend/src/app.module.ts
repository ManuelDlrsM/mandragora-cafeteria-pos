import { existsSync } from 'node:fs';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MenuModule } from './menu/menu.module';
import { OrdersModule } from './orders/orders.module';
import { FinancesModule } from './finances/finances.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

if (existsSync('.env') && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile('.env');
}

@Module({
  imports: [
    // 1. Configuración de límites de peticiones (Throttler)
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,    // 1 segundo
        limit: 15,    // Máximo 15 peticiones por segundo
      },
      {
        name: 'medium',
        ttl: 60000,   // 1 minuto
        limit: 120,   // Máximo 120 peticiones por minuto
      },
    ]),

    // 2. Conexión a MongoDB mediante variable de entorno
    MongooseModule.forRoot(
      process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/cafeteria_pos',
      {
        dbName: process.env.MONGODB_DB_NAME ?? 'cafeteria_pos',
      },
    ),

    // 3. Tus módulos de la aplicación (Deben ir en 'imports')
    MenuModule,
    OrdersModule,
    FinancesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard, // Aplica el guard de forma global correctamente
    },
  ],
})
export class AppModule {}