import 'dotenv/config';
import { PrismaClient } from '@medivault/database';
const p = new PrismaClient();

async function main() {
  const rows: any = await p.$queryRaw`SELECT id, checksum, finished_at, migration_name FROM _prisma_migrations ORDER BY finished_at ASC`;
  console.log('Recorded migrations:');
  console.log(rows);
}

main().finally(() => p.$disconnect());

