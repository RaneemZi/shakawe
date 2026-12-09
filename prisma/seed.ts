import { PrismaService } from '../src/prisma/prisma.service';
import { seedAdmin } from '../src/prisma/seed-admin';

async function main() {
  const prisma = new PrismaService();
  try {
    await seedAdmin(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
