const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.join(__dirname, '..');
function load(relative, mocks = {}, globals = {}) {
  const filename = path.join(root, relative);
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const loadedModule = { exports: {} }; const nativeRequire = createRequire(filename);
  const dependencies = name => Object.hasOwn(mocks, name) ? mocks[name] : nativeRequire(name);
  vm.runInThisContext(`(function(require,module,exports,fetch,window){${compiled}\n})`, { filename })(dependencies, loadedModule, loadedModule.exports, globals.fetch, globals.window);
  return loadedModule.exports;
}
const stock = load('lib/stock.ts');
const fixture = (value = 0) => ({ id: 'testproduct', title: 'Test product', stock: value, price: 100, images: [], reviews: [], tags: [], description: 'Test product description', isFeatured: false });
const nextServer = { NextResponse: { json: (body, options) => Response.json(body, options) } };
const buttonMocks = { 'next-auth/react': { useSession: () => ({ data: null, status: 'unauthenticated' }) }, 'next/navigation': { useRouter: () => ({ push() {} }) }, '@/lib/guest-storage': { readGuestCart: () => [], writeGuestCart() {} }, '@/lib/stock': stock };
const { AddToCartButton } = load('app/components/add-to-cart-button.tsx', buttonMocks);
test('stock zero and negative are unavailable; positive stock allows purchases within limit', () => {
  assert.match(stock.getStockIssue(0), /out of stock/i); assert.match(stock.getStockIssue(-1), /out of stock/i);
  assert.equal(stock.getStockIssue(1, 1), null); assert.match(stock.getStockIssue(1, 2), /Only 1 item is available/);
});
test('both purchase modes render a disabled Out of stock button at zero stock', () => {
  for (const mode of ['add', 'buy-now']) {
    const html = renderToStaticMarkup(React.createElement(AddToCartButton, { productId: 'testproduct', stock: 0, mode }));
    assert.match(html, /disabled=""/); assert.match(html, /Out of stock/);
    const positive = renderToStaticMarkup(React.createElement(AddToCartButton, { productId: 'testproduct', stock: 2, mode }));
    assert.ok(!positive.includes('disabled=""'));
  }
});
test('a stale guest product cannot be added or purchased when fresh server stock is zero', async () => {
  for (const mode of ['add', 'buy-now']) {
    let writes = 0, navigations = 0; const updates = [];
    const fakeReact = { ...React, useEffect() {}, useMemo: fn => fn(), useState: initial => [typeof initial === 'function' ? initial() : initial, value => updates.push(value)] };
    const { AddToCartButton: Button } = load('app/components/add-to-cart-button.tsx', { ...buttonMocks, react: fakeReact, 'next/navigation': { useRouter: () => ({ push: () => navigations++ }) }, '@/lib/guest-storage': { readGuestCart: () => [], writeGuestCart: () => writes++ } }, { fetch: async () => Response.json({ items: [{ product: fixture(0) }] }), window: { setTimeout() {} } });
    const tree = Button({ productId: 'testproduct', stock: 5, mode });
    await tree.props.children[0].props.onClick();
    assert.equal(writes, 0); assert.equal(navigations, 0); assert.ok(updates.some(value => value?.message?.includes('out of stock')));
  }
});
test('catalog displays a prominent sold-out message and disabled actions', () => {
  const motion = new Proxy({}, { get: (_, tag) => ({ children, ...props }) => { for (const key of ['layout','initial','animate','exit','transition','variants']) delete props[key]; return React.createElement(tag, props, children); } });
  const { ProductsGrid } = load('app/components/products-grid.tsx', { 'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) }, 'framer-motion': { motion, AnimatePresence: ({ children }) => children }, '../components/add-to-cart-button': { AddToCartButton } });
  const html = renderToStaticMarkup(React.createElement(ProductsGrid, { products: [fixture(0)], title: 'Products', showCategories: false }));
  assert.match(html, /OUT OF STOCK/); assert.match(html, /Currently unavailable. Please check back later/); assert.equal((html.match(/disabled=""/g) || []).length, 2);
});
test('product detail page displays a clear restock message with disabled purchase controls', async () => {
  const { default: Page } = load('app/products/[id]/page.tsx', { '@/lib/prisma': { prisma: { product: { findUnique: async () => fixture(0) } } }, '@/lib/stock': stock, 'next/navigation': { notFound: () => { throw new Error('not found'); } }, '../../components/add-to-cart-button': { AddToCartButton }, './ProductGallery': { ProductGallery: () => null }, './ProductReviews': { ProductReviews: () => null } });
  const html = renderToStaticMarkup(await Page({ params: Promise.resolve({ id: 'testproduct' }) }));
  assert.match(html, /This product is currently out of stock/); assert.match(html, /Currently unavailable/); assert.equal((html.match(/disabled=""/g) || []).length, 2);
});
test('guest and authenticated cart responses include current stock', async () => {
  const guest = load('app/api/guest-cart/route.ts', { 'next/server': nextServer, '@/lib/prisma': { prisma: { product: { findMany: async () => [fixture(0)] } } } });
  const response = await guest.POST(new Request('http://localhost:3000/api/guest-cart', { method: 'POST', body: JSON.stringify({ items: [{ productId: 'testproduct', quantity: 1 }] }) }));
  assert.equal((await response.json()).items[0].product.stock, 0);
  const cart = load('app/api/cart/route.ts', { 'next/server': nextServer, '@/auth': { auth: async () => ({ user: { id: 'testuser' } }) }, '@/lib/stock': stock, '@/lib/prisma': { prisma: { cartItem: { findMany: async () => [{ id: 'cartitem', quantity: 1, product: fixture(0) }] } } } });
  assert.equal((await (await cart.GET(new Request('http://localhost:3000/api/cart'))).json()).items[0].product.stock, 0);
});
test('cart add and quantity updates reject products with zero stock', async () => {
  const cart = load('app/api/cart/route.ts', { 'next/server': nextServer, '@/auth': { auth: async () => ({ user: { id: 'testuser' } }) }, '@/lib/stock': stock, '@/lib/prisma': { prisma: { product: { findUnique: async () => fixture(0) } } } });
  for (const method of ['POST', 'PATCH']) {
    const response = await cart[method](new Request('http://localhost:3000/api/cart', { method, body: JSON.stringify({ productId: 'testproduct', quantity: 1 }) }));
    assert.equal(response.status, 400); assert.equal((await response.json()).code, 'OUT_OF_STOCK');
  }
});
test('both checkout paths reject zero stock before creating orders or clearing carts', async () => {
  for (const authenticated of [false, true]) {
    let orders = 0, clears = 0;
    const prisma = { cartItem: { findMany: async () => [{ productId: 'testproduct', quantity: 1, product: fixture(0) }], deleteMany: async () => clears++ }, product: { findMany: async () => [fixture(0)] }, order: { create: async () => orders++ } };
    const route = load('app/api/orders/route.ts', { 'next/server': nextServer, '@/auth': { auth: async () => authenticated ? { user: { id: 'testuser' } } : null }, '@/lib/prisma': { prisma } });
    const response = await route.POST(new Request('http://localhost:3000/api/orders', { method: 'POST', body: JSON.stringify({ address: { fullName: 'Test user' }, paymentMethod: 'COD', items: [{ productId: 'testproduct', quantity: 1 }] }) }));
    assert.equal(response.status, 400); assert.equal((await response.json()).code, 'OUT_OF_STOCK'); assert.equal(orders, 0); assert.equal(clears, 0);
  }
});

test('cart and checkout show stock warnings and block proceeding for existing unavailable items', () => {
  const item = { id: 'cartitem', quantity: 1, product: fixture(0) };
  const stateReact = { ...React, useEffect() {}, useState: initial => [Array.isArray(initial) ? [item] : initial === true ? false : initial, () => {}] };
  const navigation = { useRouter: () => ({ refresh() {} }) };
  const link = { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) };
  const { default: Cart } = load('app/cart/CartClient.tsx', { react: stateReact, 'next/link': link, 'next/navigation': navigation, 'next-auth/react': buttonMocks['next-auth/react'], '@/lib/stock': stock, './CartItemsList': { CartItemsList: () => null } });
  const cartHtml = renderToStaticMarkup(React.createElement(Cart));
  assert.match(cartHtml, /Some products are unavailable/); assert.match(cartHtml, /Checkout unavailable/); assert.ok(!cartHtml.includes('href="/checkout"'));
  const motion = new Proxy({}, { get: (_, tag) => ({ children, ...props }) => { for (const key of ['initial','animate','exit','transition','variants','whileHover','whileTap']) delete props[key]; return React.createElement(tag, props, children); } });
  const { default: Checkout } = load('app/checkout/page.tsx', { react: stateReact, 'next/navigation': navigation, 'next-auth/react': buttonMocks['next-auth/react'], '@/lib/stock': stock, '@/lib/store-config': { storeConfig: {} }, '@/lib/upload-image': {}, '@/lib/guest-storage': {}, 'framer-motion': { motion, AnimatePresence: ({ children }) => children } });
  const checkoutHtml = renderToStaticMarkup(React.createElement(Checkout));
  assert.match(checkoutHtml, /Some items cannot be ordered/); assert.match(checkoutHtml, /This product is currently out of stock/); assert.match(checkoutHtml, /disabled=""/);
});
