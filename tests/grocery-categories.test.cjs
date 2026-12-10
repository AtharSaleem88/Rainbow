const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function compile(relativePath) {
  return ts.transpileModule(fs.readFileSync(path.join(__dirname, relativePath), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, experimentalDecorators: true }
  }).outputText;
}

function setup() {
  const metadata = {};
  vm.runInNewContext(compile('../src/app/core/models/grocery-categories.ts'), { exports: metadata });
  const exports = {};
  vm.runInNewContext(compile('../src/app/core/services/product.service.ts'), { exports, require: name => {
    if (name === '@angular/core') return { Injectable: () => target => target, signal: value => () => value };
    if (name === '../models/grocery-categories') return metadata;
    throw new Error(`Unexpected dependency: ${name}`);
  }});
  return new exports.ProductService();
}

test('Groceries is available alongside the requested departments', () => {
  const service = setup();
  assert.equal(service.getCategories().length, 20);
  assert.ok(service.getCategories().every(category => category.image && fs.existsSync(path.join(__dirname, '..', category.image))));
  assert.ok(service.getCategories().some(category => category.slug === 'car-accessories'));
  assert.ok(!service.getCategories().some(category => category.slug === 'commercial-bakery'));
  assert.equal(service.getCategories()[0].name, 'Baby Products');
  assert.equal(service.getCategories().find(category => category.slug === 'groceries').name, 'Groceries');
  const sections = service.getGrocerySections();
  assert.ok(sections.length >= 12);
  assert.equal(new Set(sections.map(section => section.name)).size, sections.length);
  for (const section of sections) assert.ok(fs.existsSync(path.join(__dirname, '..', section.image)), section.image);
});

test('Cosmetics products are removed from the storefront', () => {
  const service = setup();
  assert.ok(service.getCategories().some(category => category.slug === 'cosmetics'));
  const sections = service.getPersonalCareSections();
  assert.equal(sections.length, 16);
  assert.equal(new Set(sections.map(section => section.name)).size, sections.length);
  for (const section of sections) assert.ok(fs.existsSync(path.join(__dirname, '..', section.image)), section.image);
  const facial = service.getProducts({ category: 'personal-care', subCategory: 'Facial Care' });
  assert.equal(facial.length, 0);
  assert.equal(service.getProducts({ category: 'cosmetics' }).length, 0);
  assert.equal(service.getProducts().filter(product => product.categorySlug === 'personal-care').length, 0);
  assert.equal(service.getProducts({ category: 'personal-care', subCategory: 'Makeup' }).length, 0);
});

test('Grocery includes existing pantry, fresh and dairy products without duplicating them', () => {
  const products = setup().getProducts({ category: 'grocery' });
  assert.ok(products.some(product => product.categorySlug === 'grocery'));
  assert.ok(products.some(product => product.categorySlug === 'ultra-fresh'));
  assert.ok(products.some(product => product.categorySlug === 'dairy-eggs'));
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
});

test('grocery subcategories combine matching labels and their products', () => {
  const service = setup();
  const sections = service.getDepartmentSections('groceries').map(section => section.name);
  for (const duplicate of ['Rice', 'Spread', 'Cereals', 'Packed Spices', 'Olive Oil', 'Oil & Ghee']) assert.ok(!sections.includes(duplicate));
  for (const [section, names] of [['Rice & Grains', ['Rice', 'Rice & Grains']], ['Spreads', ['Spread']], ['Cooking Oil', ['Cooking Oil', 'Olive Oil', 'Oil & Ghee']]]) {
    const products = service.getProducts({ category: 'groceries', subCategory: section });
    for (const name of names) assert.ok(products.some(product => product.subCategory === name), `${section} includes ${name}`);
  }
});

test('related products stay in the same subcategory and exclude the current product', () => {
  const service = setup();
  const flour = service.getProducts({ category: 'groceries', subCategory: 'Flour' })[0];
  const related = service.getRelatedProducts(flour);
  assert.ok(related.length);
  assert.ok(related.every(product => product.id !== flour.id && product.categorySlug === flour.categorySlug && product.subCategory === flour.subCategory));
  assert.equal(service.getRelatedProducts({ ...flour, subCategory: undefined }).length, 0);
});

test('grocery section selections return only matching products and retain normal filters', () => {
  const service = setup();
  const rice = service.getProducts({ category: 'grocery', subCategory: 'Atta, Rice & Dal' });
  assert.ok(rice.length);
  assert.ok(rice.every(product => product.categorySlug === 'grocery' && ['Rice & Grains', 'Pulses'].includes(product.subCategory)));
  const dairy = service.getProducts({ category: 'grocery', subCategory: 'Dairy, Bread & Eggs', maxPrice: 200 });
  assert.ok(dairy.length);
  assert.ok(dairy.every(product => product.categorySlug === 'dairy-eggs' && product.price <= 200));
  assert.ok(service.getProducts({ category: 'frozen-food' }).every(product => product.categorySlug === 'frozen-food'));
});

test('flour catalog retains supplied barcodes, groups, and prices', () => {
  const service = setup();
  const flour = service.getProducts({ category: 'groceries', subCategory: 'Flour' });
  assert.equal(flour.length, 35);
  assert.equal(new Set(flour.map(product => product.subSubCategory)).size, 14);
  assert.equal(new Set(flour.map(product => product.barcode)).size, 35);
  assert.ok(flour.every(product => product.price > 0 && product.priceAvailable !== false));
  assert.equal(flour.filter(product => product.image).length, 35);
  assert.ok(flour.filter(product => product.image).every(product => fs.existsSync(path.join(__dirname, '..', product.image))));
  assert.equal(flour.find(product => product.barcode === '644925484295').price, 2995);
  assert.equal(flour.find(product => product.barcode === '124046').price, 1275);
  assert.ok(flour.every(product => !/\bkis{1,2}an\b/i.test(product.brand)));
  assert.equal(service.getProducts({ category: 'groceries', subCategory: 'Flour', minPrice: 1 }).length, 35);
  assert.equal(service.getProducts({ category: 'grocery', subCategory: 'Flour' }).length, 35);
});

test('Coca-Cola catalog retains supplied barcodes, SAP codes, and prices', () => {
  const service = setup();
  const products = service.getProducts({ brand: 'Coca-Cola', subCategory: 'Carbonated Drinks' });
  assert.equal(products.length, 14);
  assert.equal(new Set(products.map(product => product.barcode)).size, 14);
  assert.equal(new Set(products.map(product => product.sapCode)).size, 14);
  assert.ok(products.every(product => product.price > 0 && product.priceAvailable !== false && product.subSubCategory === 'Soda'));
  assert.equal(products.filter(product => product.image).length, 14);
  assert.ok(products.filter(product => product.image).every(product => fs.existsSync(path.join(__dirname, '..', product.image))));
  assert.equal(products.find(product => product.barcode === '5449000133328').price, 119);
  assert.equal(products.find(product => product.barcode === '5449000131805').price, 439);
  assert.equal(service.getProducts({ searchQuery: 'FD-011432' })[0]?.barcode, '5449000133328');
});

test('new promotions retain the supplied prices and appear in their departments', () => {
  const service = setup();
  const products = service.getProducts();
  assert.equal(products.filter(product => product.offerSection === 'price-drop').length, 9);
  assert.equal(products.filter(product => product.offerSection === 'monthly').length, 11);
  const fish = service.getProducts({ category: 'fresh-produce', subCategory: 'Sea Food' }).find(product => product.barcode === '17577');
  assert.equal(fish.price, 599);
  assert.equal(fish.oldPrice, 640);
  assert.ok(service.getProducts({ category: 'confectionery', subCategory: 'Chocolate' }).some(product => product.barcode === '79346'));
  assert.ok(service.getProducts({ category: 'groceries', subCategory: 'Dry Fruit' }).some(product => product.barcode === '62197'));
  assert.ok(products.filter(product => product.offerSection).every(product => product.oldPrice > product.price));
  const picturedOffers = products.filter(product => product.offerSection && product.image);
  assert.equal(picturedOffers.length, 20);
  assert.ok(picturedOffers.every(product => fs.existsSync(path.join(__dirname, '..', product.image))));
  assert.ok(products.find(product => product.barcode === '620514001036').image);
});

test('Fresh From Farm products use the supplied kilogram prices', () => {
  const service = setup();
  const farm = service.getProducts().filter(product => product.freshFromFarm);
  assert.equal(farm.length, 11);
  assert.equal(farm.filter(product => product.image).length, 11);
  assert.ok(farm.filter(product => product.image).every(product => fs.existsSync(path.join(__dirname, '..', product.image))));
  const eggplant = farm.find(product => product.title.includes('Eggplant'));
  assert.equal(eggplant.price, 49);
  assert.equal(eggplant.variants.find(variant => variant.id === '1kg').price, 49);
  assert.ok(!farm.some(product => product.subCategory === 'Chicken'));
});

test('demo top-selling badges identify a limited set of in-stock popular products', () => {
  const service = setup();
  const products = service.getProducts();
  const featured = products.filter(product => service.isTopSelling(product));
  assert.equal(featured.length, 12);
  assert.ok(featured.every(product => product.inStock && product.reviewCount > 0));
  assert.ok(products.some(product => !service.isTopSelling(product)));
  assert.equal(service.isTopSelling({ ...featured[0], inStock: false }), false);
});

test('sponsored brand links have products in the demo catalog', () => {
  const service = setup();
  for (const brand of ['Coca-Cola', 'Shan', 'Guard']) {
    assert.ok(service.getProducts({ brand }).length > 0, `${brand} should have products`);
  }
});
