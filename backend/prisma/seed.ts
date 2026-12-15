import 'dotenv/config';
import { PrismaClient, Priority, Role, TaskStatus } from '@prisma/client';
import { hash } from 'bcryptjs';

const db = new PrismaClient();
const accounts = [
  { email: 'admin@example.test', fullName: 'Minh Anh', role: Role.ADMIN },
  { email: 'linh@example.test', fullName: 'Thùy Linh', role: Role.MEMBER },
  { email: 'nam@example.test', fullName: 'Hoàng Nam', role: Role.MEMBER },
];

const projects = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Website giới thiệu agency',
    description: 'Xây dựng website giới thiệu dịch vụ và dự án tiêu biểu.',
    titles: ['Viết nội dung dịch vụ', 'Dựng trang chủ', 'Duyệt bộ nhận diện', 'Chốt sơ đồ trang'],
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'Chiến dịch ra mắt sản phẩm',
    description: 'Chuẩn bị nội dung và lịch phát hành cho chiến dịch.',
    titles: ['Lên lịch gửi email', 'Thiết kế banner', 'Duyệt nội dung quảng cáo', 'Chốt đối tượng mục tiêu'],
  },
];
const statuses = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW, TaskStatus.DONE];
const priorities = [Priority.LOW, Priority.HIGH, Priority.MEDIUM, Priority.MEDIUM];

async function seed() {
  const secret = process.env.SEED_PASSWORD;
  if (!secret?.trim()) throw new Error('Hãy đặt SEED_PASSWORD trong backend/.env');
  const password = await hash(secret, 12);

  await db.$transaction(async (tx) => {
    // Email trùng với tài khoản khác sẽ làm giao dịch rollback, tránh gán nhầm quyền.
    const users = [];
    for (const [index, account] of accounts.entries()) {
      const id = '30000000-0000-4000-8000-00000000000' + (index + 1);
      users.push(await tx.user.upsert({
        where: { id }, create: { id, ...account, password }, update: {},
      }));
    }

    for (const [index, project] of projects.entries()) {
      const { titles, ...data } = project;
      await tx.project.upsert({
        where: { id: data.id }, create: { ...data, ownerId: users[index].id }, update: {},
      });
      for (const [step, title] of titles.entries()) {
        const id = '20000000-0000-4000-8000-00000000000' + (index * 4 + step + 1);
        await tx.task.upsert({
          where: { id },
          create: {
            id, title, projectId: data.id, description: title + ' cho ' + data.name,
            status: statuses[step], priority: priorities[step],
            assigneeId: step === 0 ? null : users[1 + (index + step) % 2].id,
            deadline: step === 0 ? null : new Date(Date.UTC(2026, 11, 15 + step)),
          },
          update: {},
        });
      }
    }
  });
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => db.$disconnect());
