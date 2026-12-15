import 'reflect-metadata';
import 'dotenv/config';
import { Module, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseErrors, DatabaseModule } from './prisma/database';

@Module({ imports: [DatabaseModule, AuthModule, UsersModule, ProjectsModule, TasksModule, DashboardModule] })
class AppModule {}

export async function createApp() {
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, forbidNonWhitelisted: true, transform: true,
    validationError: { target: false, value: false },
  }));
  app.useGlobalFilters(new DatabaseErrors());
  const config = new DocumentBuilder().setTitle('Mini Task & Project Tracker')
    .setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  return app;
}
