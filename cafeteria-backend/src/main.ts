import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './commons/filters/http-exception.filter';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, //Elimina propiedades que no estan en el DTO
  forbidNonWhitelisted: true, // Lanza un error si envían propiedades extras
  transform: true // Transforma los tipos de datos automaticamente
}));
  app.useGlobalFilters(new AllExceptionsFilter());

    //Configuracion de seguridad
    app.use((req: any, res: any, next:any) => {
  if (req.url.startsWith('/api')) {
    // Si entra a Swagger, ejecutamos helmet pero desactivando la CSP
    helmet({ contentSecurityPolicy: false })(req, res, next);
  } else {
    // Si es cualquier otra ruta de la API, ejecutamos helmet con todo activado
    helmet()(req, res, next);
  }
});


  // 1.Configuramos Swagger
  const config = new DocumentBuilder()
    .setTitle('Cafetería POS API')
    .setDescription('API oficial para el sistema de gestión y órdenes de la cafetería temática')
    .setVersion('1.0')
    .build();  

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Monta la documentación en http://localhost:3000/api

  // Habilitar CORS dinámicamente
  app.enableCors({
    origin: process.env.NODE_ENV === 'production' 
      ? 'https://tu-dominio-de-cafeteria.com' // URL real en producción
      : ['http://localhost:5173', 'http://localhost:3000'], // Puertos locales en desarrollo
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  // 2.Arrancamos el servidor
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();