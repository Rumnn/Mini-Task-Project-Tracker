import { Controller, Get, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma, TaskStatus } from '@prisma/client';
import { Database } from '../prisma/database';

@ApiTags('Dashboard') @ApiBearerAuth()
@Controller('dashboard')
class DashboardController {
  constructor(private db: Database) {}

  @Get('stats') async stats() {
    const now = new Date();
    const until = new Date(now.getTime() + 72 * 60 * 60 * 1000);
    const counts = this.db.task.groupBy({ by: ['status'], _count: { _all: true } });
    const [totalProjects, groups, upcomingTasks] = await this.db.$transaction([
      this.db.project.count(),
      counts,
      this.db.task.findMany({
        where: { status: { not: TaskStatus.DONE }, deadline: { gte: now, lte: until } },
        orderBy: [{ deadline: 'asc' }, { id: 'asc' }],
      }),
    ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
    const tasksByStatus = { TODO: 0, IN_PROGRESS: 0, REVIEW: 0, DONE: 0 };
    for (const group of groups) tasksByStatus[group.status] = group._count._all;
    const totalTasks = Object.values(tasksByStatus).reduce((sum, count) => sum + count, 0);
    return { totalProjects, totalTasks, tasksByStatus, upcomingTasks };
  }
}
@Module({ controllers: [DashboardController] })
export class DashboardModule {}
