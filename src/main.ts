import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service';
import { seedAdmin } from './prisma/seed-admin';
import { seedSections } from './prisma/section-seed';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Shakawe API')
    .setDescription('Complaint Management System API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
  customJsStr: `
    const root = document.documentElement;

    const forceLightMode = () => {
      if (root.classList.contains('dark-mode')) {
        root.classList.remove('dark-mode');
      }
    };

    forceLightMode();

    new MutationObserver(forceLightMode).observe(root, {
      attributes: true,
      attributeFilter: ['class'],
    });
  `,
  customCss: `
    html {
      color-scheme: light !important;
    }

    .swagger-ui .dark-mode-toggle {
      display: none !important;
    }
  `,
});

  const prisma = app.get(PrismaService);
  await seedAdmin(prisma);
  await seedSections(prisma);
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
