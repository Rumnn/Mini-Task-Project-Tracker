import { Controller, Get, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Database } from '../prisma/database';

@ApiTags('Users') @ApiBearerAuth()
@Controller('users')
class UsersController {
  constructor(private db: Database) {}
  @Get() list() {
    return this.db.user.findMany({
      select: { id: true, email: true, fullName: true, role: true },
      orderBy: [{ fullName: 'asc' }, { id: 'asc' }],
    });
  }
}
@Module({ controllers: [UsersController] })
export class UsersModule {}
