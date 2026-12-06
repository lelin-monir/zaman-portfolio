import argon2 from 'argon2';
import { connectDb, disconnectDb } from '../config/db.js';
import { env } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';

async function main() {
  const email = (env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = env.ADMIN_PASSWORD;
  const name = env.ADMIN_NAME || 'Admin';

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment (server/.env locally, host env in production).');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('ADMIN_PASSWORD must be at least 10 characters.');
    process.exit(1);
  }

  await connectDb();

  const existing = await AdminUser.findOne({ email }).select('+passwordHash');
  if (existing) {
    console.log(`Admin already exists for ${email}. No changes made.`);
    console.log('Use the admin "change password" flow or update the record manually if needed.');
    await disconnectDb();
    return;
  }

  const passwordHash = await argon2.hash(password);
  await AdminUser.create({ name, email, passwordHash, role: 'admin', isActive: true });
  console.log(`Admin created: ${email}`);
  console.log('You can now sign in at /admin. Change the password after first login.');
  await disconnectDb();
}

main().catch(async (err) => {
  console.error(err);
  await disconnectDb().catch(() => {});
  process.exit(1);
});
