import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'codersvox@gmail.com';
  const passwordHash = await bcrypt.hash('Password@123', 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      firstName: 'CodersVox',
      lastName: 'Executive',
      designation: 'Sales Executive',
      role: 'salescrm',
      status: 'active',
      password: passwordHash,
    },
    create: {
      empcode: 'EMP-CV01',
      firstName: 'CodersVox',
      lastName: 'Executive',
      phone: '9835011299',
      mobile: '9835011299',
      designation: 'Sales Executive',
      email,
      password: passwordHash,
      role: 'salescrm',
      status: 'active',
    },
  });

  console.log(`Test executive ready: ${user.email} (id=${user.id}, role=${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
