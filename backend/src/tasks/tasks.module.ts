import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, Module, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Admin, CurrentUser, Identity } from '../auth/access';
import { Database } from '../prisma/database';
import { CreateTaskDto, TaskFilters, UpdateTaskDto } from './task.dto';

@ApiTags('Tasks') @ApiBearerAuth()
@Controller()
class TasksController {
  constructor(private db: Database) {}

  @Get('projects/:projectId/tasks')
  async list(@Param('projectId', ParseUUIDPipe) projectId: string, @Query() filters: TaskFilters) {
    const { search, status, priority, assigneeId } = filters;
    await this.db.project.findUniqueOrThrow({ where: { id: projectId }, select: { id: true } });
    return this.db.task.findMany({
      where: {
        projectId, status, priority, assigneeId,
        title: search ? { contains: search.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' } : undefined,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    });
  }

  @Get('tasks/:id') get(@Param('id', ParseUUIDPipe) id: string) {
    return this.db.task.findUniqueOrThrow({ where: { id } });
  }

  @Admin() @Post('tasks') create(@Body() data: CreateTaskDto) {
    return this.db.task.create({ data });
  }

  @Patch('tasks/:id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() data: UpdateTaskDto, @CurrentUser() user: Identity) {
    if (user.role === 'ADMIN') return this.db.task.update({ where: { id }, data });
    if (!data.status || Object.keys(data).some(key => data[key as keyof UpdateTaskDto] !== undefined && key !== 'status')) {
      throw new ForbiddenException('Members can update only the status of assigned tasks');
    }
    return this.db.task.update({ where: { id, assigneeId: user.id }, data: { status: data.status } });
  }

  @Admin() @HttpCode(204) @Delete('tasks/:id') async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.db.task.delete({ where: { id } });
  }
}
@Module({ controllers: [TasksController] })
export class TasksModule {}
