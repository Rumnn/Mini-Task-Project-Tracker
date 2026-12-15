import 'dotenv/config';
import assert from 'node:assert/strict';
import { PrismaClient, TaskStatus } from '@prisma/client';

const db = new PrismaClient();

async function verify() {
  const [admins, members, projects, tasks] = await db.$transaction([
    db.user.count({ where: { role: 'ADMIN' } }),
    db.user.count({ where: { role: 'MEMBER' } }),
    db.project.findMany({ select: { id: true, name: true } }),
    db.task.findMany({ select: { status: true, projectId: true } }),
  ]);
  assert.equal(admins, 1, 'Số ADMIN');
  assert.equal(members, 2, 'Số MEMBER');
  assert.equal(projects.length, 2, 'Số dự án');
  assert.equal(tasks.length, 8, 'Số task');
  for (const project of projects) {
    for (const status of Object.values(TaskStatus)) {
      assert.equal(tasks.filter(t => t.projectId === project.id && t.status === status).length,
        1, project.name + ' / ' + status);
    }
  }
  console.log('PostgreSQL OK | 1 ADMIN, 2 MEMBER | 2 projects | 8 tasks | 2 per status');
}

verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => db.$disconnect());
