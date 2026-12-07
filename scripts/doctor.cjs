const { loadEnvironment, checkNode, checkDatabase, getSetupIssues } = require('./setup-runtime.cjs');
async function main() {
  if (!checkNode()) { process.exitCode = 1; return; }
  loadEnvironment();
  console.log('Store setup check (secret values are never printed)');
  const issues = getSetupIssues();
  if (issues.length) { for (const issue of issues) console.error(`- ${issue.message}`); process.exitCode = 1; return; }
  console.log('Required environment settings: OK');
  const database = await checkDatabase();
  if (database) {
    console.error(database === 'tables' ? 'Database connected, but tables are missing. Run npm run db:setup.' : 'Database connection failed. Check your URLs, encoded password, project status and network access.');
    process.exitCode = 1; return;
  }
  console.log('Database connection and required tables: OK');
  console.log(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && !/YOUR_/i.test(process.env.NEXT_PUBLIC_SUPABASE_URL + process.env.SUPABASE_SERVICE_ROLE_KEY) ? 'Storage credentials: present (bucket existence and uploads must be tested separately).' : 'Optional storage is not configured: add your own Supabase URL and service-role key before uploading pictures.');
  console.log(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM && process.env.CONTACT_EMAIL ? 'SMTP settings: present (delivery must be tested with your provider).' : 'Contact inbox: enabled. Optional SMTP notifications: not configured.');
  console.log('No shared admin credentials are included. Register your own account and follow the README to make it an administrator.');
}
main().catch(() => { console.error('Setup check failed. Run npm install and check your environment configuration.'); process.exitCode = 1; });
