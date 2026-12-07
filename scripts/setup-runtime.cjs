const { loadEnvConfig } = require('@next/env');
const { getSetupIssues, isSupportedNode } = require('./setup-config.cjs');

function loadEnvironment() { loadEnvConfig(process.cwd(), true); }
function checkNode() {
  if (isSupportedNode(process.version)) return true;
  console.error(`Node ${process.version} is too old. Install Node.js 22 or 24 LTS, reopen your terminal, then run npm install again. Minimum: Node 20.9.`);
  return false;
}

async function checkDatabase() {
  const { PrismaClient } = require('@prisma/client');
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set('connect_timeout', '5');
  url.searchParams.set('pool_timeout', '5');
  const prisma = new PrismaClient({ datasources: { db: { url: url.toString() } } });
  try {
    const rows = await prisma.$queryRaw`SELECT to_regclass('public."Product"')::text AS product, to_regclass('public."User"')::text AS users, to_regclass('public."ContactMessage"')::text AS messages`;
    return rows[0]?.product && rows[0]?.users && rows[0]?.messages ? null : 'tables';
  } catch { return 'connection'; }
  finally { await prisma.$disconnect(); }
}

module.exports = { loadEnvironment, checkNode, checkDatabase, getSetupIssues };
