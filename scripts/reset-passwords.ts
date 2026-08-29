/**
 * Resets staff account passwords.
 *
 *   NEW_PASSWORD='...' npx tsx scripts/reset-passwords.ts
 *   NEW_PASSWORD='...' npx tsx scripts/reset-passwords.ts superadmin@unitesolar.in
 *
 * With no email argument every account is reset; with one or more emails, only those.
 *
 * `npm run seed` deliberately does not do this: it only sets a password when it creates
 * an account, so re-seeding never silently changes a live user's credentials. Rotating is
 * a separate, explicit action — which is what this script is.
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const NEW_PASSWORD = process.env.NEW_PASSWORD;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env.");
  process.exit(1);
}

if (!NEW_PASSWORD) {
  console.error("Set NEW_PASSWORD, e.g.\n\n  NEW_PASSWORD='...' npx tsx scripts/reset-passwords.ts\n");
  process.exit(1);
}

// Matches the floor enforced by the API's Zod schema and by Supabase Auth itself.
if (NEW_PASSWORD.length < 12) {
  console.error(`NEW_PASSWORD must be at least 12 characters (got ${NEW_PASSWORD.length}).`);
  process.exit(1);
}

const only = new Set(process.argv.slice(2).map((e) => e.toLowerCase()));

async function main() {
  const supabase = createClient(SUPABASE_URL!, SUPABASE_SECRET_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) {
    console.error(`Could not list users: ${error.message}`);
    process.exit(1);
  }

  const targets = (data.users ?? []).filter(
    (user) => only.size === 0 || only.has((user.email ?? "").toLowerCase())
  );

  if (targets.length === 0) {
    console.error("No matching accounts.");
    process.exit(1);
  }

  let updated = 0;
  for (const user of targets) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
      password: NEW_PASSWORD
    });

    if (updateError) {
      console.error(`  failed  ${user.email}: ${updateError.message}`);
    } else {
      updated += 1;
      console.log(`  reset   ${user.email}`);
    }
  }

  console.log(`\n${updated}/${targets.length} account(s) updated.`);

  if (updated > 0) {
    console.log(
      "\nExisting sessions are not revoked by a password change. Anyone already signed in\n" +
        "stays signed in until their token expires; deactivate the account instead if you\n" +
        "need to cut access immediately."
    );
  }
}

main().catch((err) => {
  console.error("Reset failed:", err);
  process.exit(1);
});
