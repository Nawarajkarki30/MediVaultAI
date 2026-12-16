import 'dotenv/config';
import { PrismaClient } from '@medivault/database';

async function main() {
  const prisma = new PrismaClient();
  try {
    const currentHash = '85b4fa0a243478620030627035a7dabca8048bcec58202aee920e846f9728204';
    const res = await prisma.$executeRaw`
      UPDATE _prisma_migrations 
      SET checksum = ${currentHash}
      WHERE migration_name = '20261103000000_add_family_sharing_models';
    `;
    console.log('Updated migration checksum rows:', res);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);

