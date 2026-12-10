import type { PrismaService } from './prisma.service';

export async function seedSections(
  prisma: Pick<PrismaService, 'section'>,
): Promise<void> {
  await prisma.section.createMany({
    data: [{ name: 'Maintenance' }, { name: 'Services' }],
    skipDuplicates: true,
  });
}
