require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const prisma = require('./src/prisma');

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters and at most 72 bytes.');
  }

  const admin = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: 'Admin User', email, password: await bcrypt.hash(password, 10), role: 'ADMIN' },
    select: { role: true },
  });

  if (admin.role !== 'ADMIN') {
    throw new Error('ADMIN_EMAIL is already assigned to a non-admin user.');
  }

  console.log('Admin account is ready.');
}

main()
  .catch((err) => {
    console.error(err.code || err.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
