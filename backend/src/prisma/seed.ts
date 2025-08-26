import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'user1@example.com' },
    update: {},
    create: {
      email: 'user1@example.com',
      name: 'User One',
      passwordHash: passwordHash,
      googleAccessToken: null,
      googleRefreshToken: null,
      googleCalendarId: null,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@example.com' },
    update: {},
    create: {
      email: 'user2@example.com',
      name: 'User Two',
      passwordHash: passwordHash,
      googleAccessToken: null,
      googleRefreshToken: null,
      googleCalendarId: null,
    },
  });

  await prisma.event.createMany({
    data: [
      {
        title: 'First Meeting',
        description: 'Initial team meeting',
        startTime: new Date('2025-09-01T10:00:00.000Z'),
        endTime: new Date('2025-09-01T11:00:00.000Z'),
        userId: user1.id,
      },
      {
        title: 'Second Meeting',
        description: 'Project discussion',
        startTime: new Date('2025-09-02T14:00:00.000Z'),
        endTime: new Date('2025-09-02T15:30:00.000Z'),
        userId: user1.id,
      },
    ],
  });

  console.log({ user1, user2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
