// Safe production cleanup script for removing seeded SHOKH demo data from MongoDB.
// Defaults to --dry-run preview; pass --confirm to delete demo orders, flags, and accounts.

import mongoose from 'mongoose';
import { connectDatabase } from '../config/database';
import { env } from '../config/env';
import {
  AddressModel,
  AuthTokenModel,
  OrderModel,
  PhoneFlagModel,
  UserModel,
} from '../models';

// --- Demo Identifiers ---

const DEMO_ORDER_REGEX = /^SHK-DEMO-/;
const DEMO_FLAG_PHONES = ['01819000111', '01911223344'];
const DEMO_ADMIN_EMAIL = 'admin@shokh.bd';
const DEMO_CUSTOMER_EMAIL = 'customer@shokh.bd';

// --- Cleanup Runner ---

async function runCleanup(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is required (in apps/api/.env or inline env var).',
    );
  }

  const isConfirmed = process.argv.includes('--confirm');
  const isDryRun = !isConfirmed || process.argv.includes('--dry-run');

  console.log(
    isDryRun
      ? '[DRY RUN] Scanning database for seeded demo records (no changes will be made)...'
      : '[CONFIRM] Removing seeded demo records from database...',
  );

  await connectDatabase();

  // 1. Check whether another real ADMIN exists before deleting demo admin
  const otherAdminCount = await UserModel.countDocuments({
    role: 'ADMIN',
    email: { $ne: DEMO_ADMIN_EMAIL },
  });

  const targetUserEmails = [DEMO_CUSTOMER_EMAIL];
  if (otherAdminCount > 0) {
    targetUserEmails.push(DEMO_ADMIN_EMAIL);
  } else {
    console.warn(
      `[SAFETY] Keeping ${DEMO_ADMIN_EMAIL} because no other ADMIN account was found in the database.`,
    );
  }

  const demoUsers = await UserModel.find({
    email: { $in: targetUserEmails },
  })
    .select('_id email role')
    .lean();
  const demoUserIds = demoUsers.map((u) => u._id);

  // 2. Count all matching demo records
  const [orderCount, phoneFlagCount, addressCount, tokenCount] =
    await Promise.all([
      OrderModel.countDocuments({ orderNumber: { $regex: DEMO_ORDER_REGEX } }),
      PhoneFlagModel.countDocuments({ phone: { $in: DEMO_FLAG_PHONES } }),
      demoUserIds.length > 0
        ? AddressModel.countDocuments({ userId: { $in: demoUserIds } })
        : Promise.resolve(0),
      demoUserIds.length > 0
        ? AuthTokenModel.countDocuments({ userId: { $in: demoUserIds } })
        : Promise.resolve(0),
    ]);

  console.log('--- Demo Records Found ---');
  console.log(`Orders (SHK-DEMO-*):       ${orderCount}`);
  console.log(`Demo COD phone flags:      ${phoneFlagCount}`);
  console.log(
    `Demo users:                ${demoUsers.length} (${demoUsers.map((u) => u.email).join(', ') || 'none'})`,
  );
  console.log(`Demo user addresses:       ${addressCount}`);
  console.log(`Demo user auth tokens:     ${tokenCount}`);

  if (isDryRun) {
    console.log(
      '\nDry run complete. Re-run with `-- --confirm` to delete these records.',
    );
    return;
  }

  // 3. Delete demo records only
  const [deletedOrders, deletedFlags] = await Promise.all([
    OrderModel.deleteMany({ orderNumber: { $regex: DEMO_ORDER_REGEX } }),
    PhoneFlagModel.deleteMany({ phone: { $in: DEMO_FLAG_PHONES } }),
  ]);

  let deletedAddresses = 0;
  let deletedTokens = 0;
  let deletedUsers = 0;

  if (demoUserIds.length > 0) {
    const [addrRes, tokenRes, userRes] = await Promise.all([
      AddressModel.deleteMany({ userId: { $in: demoUserIds } }),
      AuthTokenModel.deleteMany({ userId: { $in: demoUserIds } }),
      UserModel.deleteMany({ _id: { $in: demoUserIds } }),
    ]);
    deletedAddresses = addrRes.deletedCount;
    deletedTokens = tokenRes.deletedCount;
    deletedUsers = userRes.deletedCount;
  }

  console.log('--- Cleanup Complete ---');
  console.log(`Deleted orders:            ${deletedOrders.deletedCount}`);
  console.log(`Deleted phone flags:       ${deletedFlags.deletedCount}`);
  console.log(`Deleted users:             ${deletedUsers}`);
  console.log(`Deleted addresses:         ${deletedAddresses}`);
  console.log(`Deleted auth tokens:       ${deletedTokens}`);
}

runCleanup()
  .catch((error) => {
    console.error('Demo cleanup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => undefined);
  });
