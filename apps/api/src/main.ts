import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  app.enableCors({
    origin: corsOrigin.split(',').map((o) => o.trim()),
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());

  // Інтерактивна OpenAPI / Swagger документація на /api/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('PitchPulse — Football Tournament API')
    .setDescription(
      'Повноцінний REST API на NestJS 11: JWT-авторизація, RBAC, управління турнірами, автоматична генерація сіток плей-оф та розрахунок турнірних таблиць.',
    )
    .setVersion('2.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT ?? 5000);
  await app.listen(port);
  console.log(`PitchPulse NestJS API: http://localhost:${port}/api/v1`);
  console.log(`Swagger OpenAPI UI:    http://localhost:${port}/api/docs`);
}

void bootstrap();
