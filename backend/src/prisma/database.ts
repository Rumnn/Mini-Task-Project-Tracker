import { ArgumentsHost, Catch, ExceptionFilter, Global, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

@Injectable()
export class Database extends PrismaClient implements OnModuleDestroy {
  async onModuleDestroy() { await this.$disconnect(); }
}

@Global()
@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}

@Catch(Prisma.PrismaClientKnownRequestError)
export class DatabaseErrors implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const errors: Record<string, [number, string]> = {
      P2002: [409, 'Record already exists'],
      P2003: [409, 'Related record is missing or still in use'],
      P2025: [404, 'Record not found'],
    };
    const [statusCode, message] = errors[error.code] ?? [500, 'Database operation failed'];
    host.switchToHttp().getResponse().status(statusCode).json({ statusCode, message });
  }
}
