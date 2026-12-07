const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const ts = require('typescript');
const { randomUUID } = require('node:crypto');
const root = path.join(__dirname, '..');

// Compile the actual TypeScript modules using the project's existing compiler.
// Only external boundaries (database, authentication, SMTP) are replaced.
function load(relative, mocks = {}, env = {}) {
  const filename = path.join(root, relative);
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const loadedModule = { exports: {} };
  const nativeRequire = createRequire(filename);
  const dependencies = name => {
    if (name === 'server-only') return {};
    return Object.hasOwn(mocks, name) ? mocks[name] : nativeRequire(name);
  };
  vm.runInThisContext(`(function(require,module,exports,process){${compiled}\n})`, { filename })(dependencies, loadedModule, loadedModule.exports, { env });
  return loadedModule.exports;
}
const validation = load('lib/contact-validation.ts');
function input(overrides = {}) { return { submissionId: randomUUID(), name: 'Contact Test', email: 'tester@example.com', whatsapp: '', message: 'Please tell me about this product.', website: '', ...overrides }; }
function request(body, options = {}) {
  return new Request('http://localhost:3000/api/contact', { method: 'POST', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json', ...options.headers }, body: options.raw ?? JSON.stringify(body) });
}
function contactRoute({ smtp = 'NOT_CONFIGURED', failStore = false, recent = 0 } = {}) {
  const rows = new Map(); let sends = 0;
  const contactMessage = {
    findUnique: async ({ where }) => rows.get(where.submissionId) ?? null,
    count: async () => recent,
    create: async ({ data }) => { if (failStore) throw new Error('database unavailable'); const row = { ...data, id: 'ctestmessage' }; rows.set(data.submissionId, row); return row; },
    update: async ({ where, data }) => { const row = [...rows.values()].find(row => row.id === where.id); Object.assign(row, data); return row; },
  };
  const prisma = { contactMessage, $transaction: async callback => callback({ contactMessage, $executeRaw: async () => 1 }) };
  const route = load('app/api/contact/route.ts', { 'next/server': { NextResponse: { json: (body, options) => Response.json(body, options) } }, '@/lib/prisma': { prisma }, '@/lib/contact-validation': validation, '@/lib/contact-mail': { getContactMailConfig: () => smtp === 'NOT_CONFIGURED' ? null : {}, sendContactNotification: async () => { sends++; return smtp; } } });
  return { ...route, rows, sends: () => sends };
}

test('validates and normalizes contact fields without allowing email header injection', () => {
  const parsed = validation.parseContactInput(input({ name: '  Test Sender  ', email: 'TESTER@EXAMPLE.COM' }));
  assert.equal(parsed.name, 'Test Sender'); assert.equal(parsed.email, 'tester@example.com'); assert.equal(parsed.whatsapp, null);
  for (const value of [input({ email: 'a@example.com\r\nBcc:other@example.com' }), input({ name: 'a\nBcc:b' }), input({ message: 'x'.repeat(5001) }), input({ submissionId: 'bad-id' }), input({ whatsapp: '<script>' }), [], null]) assert.throws(() => validation.parseContactInput(value));
});
test('honeypot submissions do not reach persistence or SMTP', async () => {
  const route = contactRoute(); const response = await route.POST(request(input({ website: 'spam.example' })));
  assert.equal(response.status, 200); assert.equal(route.rows.size, 0); assert.equal(route.sends(), 0);
});
test('rejects invalid origin, non-JSON, malformed JSON, and oversized streamed bodies', async () => {
  const route = contactRoute();
  assert.equal((await route.POST(request(input(), { headers: { origin: 'https://other.example' } }))).status, 403);
  assert.equal((await route.POST(request(input(), { headers: { 'content-type': 'text/plain' } }))).status, 415);
  assert.equal((await route.POST(request(null, { raw: '{' }))).status, 400);
  assert.equal((await route.POST(request(null, { raw: ' '.repeat(24001) }))).status, 400);
  assert.equal(route.rows.size, 0);
});
test('stores messages without SMTP and suppresses duplicate retry submissions', async () => {
  const route = contactRoute(); const body = input();
  assert.equal((await route.POST(request(body))).status, 201);
  assert.equal((await route.POST(request(body))).status, 200);
  assert.equal(route.rows.size, 1); assert.equal(route.sends(), 1);
  assert.equal([...route.rows.values()][0].emailStatus, 'NOT_CONFIGURED');
});
test('SMTP delivery failure does not lose the saved message or report a failed submission', async () => {
  const route = contactRoute({ smtp: 'FAILED' });
  assert.equal((await route.POST(request(input()))).status, 201);
  const row = [...route.rows.values()][0]; assert.equal(row.emailStatus, 'FAILED'); assert.equal(row.emailSentAt, null);
});
test('successful SMTP delivery records SENT and a timestamp', async () => {
  const route = contactRoute({ smtp: 'SENT' });
  assert.equal((await route.POST(request(input()))).status, 201);
  const row = [...route.rows.values()][0]; assert.equal(row.emailStatus, 'SENT'); assert.ok(row.emailSentAt instanceof Date);
});
test('returns 503 on persistence failure instead of pretending the message was received', async () => {
  const route = contactRoute({ failStore: true });
  assert.equal((await route.POST(request(input()))).status, 503); assert.equal(route.sends(), 0);
});
test('enforces sender rate limit before creating a record or sending mail', async () => {
  const route = contactRoute({ recent: 5 }); const response = await route.POST(request(input()));
  assert.equal(response.status, 429); assert.equal(response.headers.get('retry-after'), '900'); assert.equal(route.rows.size, 0); assert.equal(route.sends(), 0);
});

const env = { SMTP_HOST: 'smtp.example.com', SMTP_PORT: '587', SMTP_USER: 'smtp-user', SMTP_PASSWORD: 'test-only-password', SMTP_FROM: 'sender@example.com', CONTACT_EMAIL: 'owner@example.com' };
test('SMTP is optional, uses authenticated TLS, fixed owner recipient, and customer Reply-To', async () => {
  let options, payload;
  const mail = load('lib/contact-mail.ts', { './contact-validation': validation, 'contact-mailer': { createTransport: value => { options = value; return { sendMail: async value => { payload = value; return { accepted: ['owner@example.com'] }; } }; } } }, env);
  assert.equal(await mail.sendContactNotification({ ...input(), id: 'test-id' }), 'SENT');
  assert.equal(options.requireTLS, true); assert.equal(options.secure, false); assert.equal(options.auth.user, 'smtp-user');
  assert.equal(options.disableFileAccess, true); assert.equal(options.disableUrlAccess, true);
  assert.equal(payload.to, 'owner@example.com'); assert.equal(payload.from, 'sender@example.com'); assert.equal(payload.replyTo.address, 'tester@example.com'); assert.ok(!payload.html);
  const withoutSMTP = load('lib/contact-mail.ts', { './contact-validation': validation, 'contact-mailer': { createTransport: () => assert.fail('SMTP should not be attempted') } });
  assert.equal(await withoutSMTP.sendContactNotification({ ...input(), id: 'test-id' }), 'NOT_CONFIGURED');
});
test('SMTP rejects invalid configuration and treats provider failures as FAILED', async () => {
  const failure = load('lib/contact-mail.ts', { './contact-validation': validation, 'contact-mailer': { createTransport: () => ({ sendMail: async () => { throw new Error('test SMTP failure'); } }) } }, env);
  assert.equal(await failure.sendContactNotification({ ...input(), id: 'test-id' }), 'FAILED');
  const invalid = load('lib/contact-mail.ts', { './contact-validation': validation }, { ...env, SMTP_FROM: 'sender@example.com\r\nBcc:attacker@example.com' });
  assert.equal(invalid.getContactMailConfig(), null);
});
test('admin authorization checks both session and current database role', async () => {
  for (const [session, dbRole, expected] of [[null, 'ADMIN', false], [{ user: { id: 'test-user', role: 'USER' } }, 'ADMIN', false], [{ user: { id: 'test-user', role: 'ADMIN' } }, 'USER', false], [{ user: { id: 'test-user', role: 'ADMIN' } }, 'ADMIN', true]]) {
    const helper = load('lib/contact-admin.ts', { '@/auth': { auth: async () => session }, '@/lib/prisma': { prisma: { user: { findUnique: async () => ({ id: 'test-user', role: dbRole }) } } } });
    assert.equal(Boolean(await helper.getContactAdmin()), expected);
  }
});
test('read status API rejects visitors and invalid updates, and permits an authorized admin', async () => {
  let allowed = false, updates = 0;
  const api = load('app/api/admin/messages/[id]/route.ts', { 'next/server': { NextResponse: { json: (body, options) => Response.json(body, options) } }, '@/lib/contact-admin': { getContactAdmin: async () => allowed ? { id: 'test-admin' } : null }, '@/lib/prisma': { prisma: { contactMessage: { updateMany: async () => { updates++; return { count: 1 }; } } } } });
  const context = { params: Promise.resolve({ id: 'ctestmessage' }) };
  const patch = body => new Request('http://localhost:3000/api/admin/messages/ctestmessage', { method: 'PATCH', headers: { origin: 'http://localhost:3000', 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await api.PATCH(patch({ isRead: true }), context)).status, 403); assert.equal(updates, 0);
  allowed = true;
  assert.equal((await api.PATCH(patch({ isRead: 'yes' }), context)).status, 400);
  assert.equal((await api.PATCH(patch({ isRead: true }), context)).status, 200); assert.equal(updates, 1);
});

test('admin inbox renders escaped messages and an unread filter with working navigation', async () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { MessageCard } = load('app/admin/messages/MessageCard.tsx', { 'next/navigation': { useRouter: () => ({ refresh() {} }) } });
  let authorized = true, unreadFilter;
  const row = { id: 'ctestmessage', name: 'Test Sender', email: 'sender@example.com', whatsapp: null, message: '<script>unsafe()</script>', isRead: false, emailStatus: 'NOT_CONFIGURED', createdAt: new Date('2026-12-05T12:00:00Z') };
  const { default: Page } = load('app/admin/messages/page.tsx', {
    'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) },
    'next/navigation': { redirect: url => { throw new Error('redirect:' + url); } },
    '@/lib/contact-admin': { getContactAdmin: async () => authorized ? { id: 'test-admin' } : null },
    '@/lib/contact-mail': { getContactMailConfig: () => null },
    '@/lib/prisma': { prisma: { contactMessage: { count: async () => 1, findMany: async ({ where }) => { unreadFilter = where.isRead; return [row]; } } } },
    './MessageCard': { MessageCard },
  });
  const html = renderToStaticMarkup(await Page({ searchParams: Promise.resolve({ filter: 'unread', page: '-2' }) }));
  assert.equal(unreadFilter, false);
  assert.ok(html.includes('Contact inbox')); assert.ok(html.includes('Test Sender')); assert.ok(html.includes('Mark read'));
  assert.ok(html.includes('&lt;script&gt;unsafe()&lt;/script&gt;')); assert.ok(!html.includes('<script>unsafe()'));
  assert.ok(html.includes('mailto:sender@example.com')); assert.ok(html.includes('email not configured'));
  authorized = false;
  await assert.rejects(Page({ searchParams: Promise.resolve({}) }), /redirect:\/login/);
});
