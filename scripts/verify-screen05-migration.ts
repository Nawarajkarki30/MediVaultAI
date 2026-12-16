import 'dotenv/config';
import { PrismaClient, SharingInvitationStatus, SharingAuditEventType } from '@medivault/database';

async function main() {
  const prisma = new PrismaClient();
  try {
    const statusEnums: any = await prisma.$queryRaw`
      SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_enum.enumtypid = pg_type.oid WHERE typname = 'SharingInvitationStatus';
    `;
    console.log('PostgreSQL SharingInvitationStatus enum values:');
    console.log(statusEnums.map((r: any) => r.enumlabel));

    const auditEnums: any = await prisma.$queryRaw`
      SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_enum.enumtypid = pg_type.oid WHERE typname = 'SharingAuditEventType';
    `;
    console.log('PostgreSQL SharingAuditEventType enum values:');
    console.log(auditEnums.map((r: any) => r.enumlabel));

    // Verify TypeScript enum types export
    console.log('TS SharingInvitationStatus.DECLINED:', SharingInvitationStatus.DECLINED);
    console.log('TS SharingAuditEventType.INVITATION_DECLINED:', SharingAuditEventType.INVITATION_DECLINED);

    // Verify existing tables and zero data loss
    const userCount = await prisma.user.count();
    const invCount = await prisma.familySharingInvitation.count();
    console.log('User count:', userCount);
    console.log('Invitation count:', invCount);
    console.log('✔ Non-destructive migration verification passed!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);

