import { PrismaService } from '../src/prisma/prisma.service';
import { seedAdmin } from '../src/prisma/seed-admin';
import { seedSections } from '../src/prisma/section-seed';

async function main() {
  const prisma = new PrismaService();
  try {
    await seedAdmin(prisma);
    await seedSections(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
