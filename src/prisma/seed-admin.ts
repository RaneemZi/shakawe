import * as argon2 from 'argon2';
import { Role } from '../generated/prisma/client';
import type { PrismaService } from './prisma.service';

export async function seedAdmin(prisma: PrismaService): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email && !password) {
    return;
  }
  if (!email) {
    throw new Error('ADMIN_EMAIL is required for admin seeding');
  }

  const where = { email };
  const select = { role: true } as const;
  let user = await prisma.user.findUnique({ where, select });

  if (!user) {
    if (!password?.trim()) {
      throw new Error('ADMIN_PASSWORD is required to create the admin account');
    }

    await prisma.user.createMany({
      data: { email, password: await argon2.hash(password), role: Role.ADMIN },
      skipDuplicates: true,
    });
    user = await prisma.user.findUniqueOrThrow({ where, select });
  }

  if (user.role !== Role.ADMIN) {
    throw new Error('ADMIN_EMAIL already belongs to a non-admin account');
  }
}
