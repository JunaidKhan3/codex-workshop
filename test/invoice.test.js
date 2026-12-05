const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001, coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 100, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 200, discount: 0, tax: 17, cgst: 8.5, sgst: 8.5, total: 217 }
  },
  {
    id: 1002, coupon: 'SAVE10',
    items: [{ name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 }],
    expected: { subtotal: 600, discount: 60, tax: 27, cgst: 13.5, sgst: 13.5, total: 567 }
  },
  {
    id: 1004, coupon: 'SAVE10',
    items: [{ name: 'Rice', price: 2240, qty: 1, hsn: '1006', gstRate: 5 }],
    expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    id: 1008, coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 1, hsn: '0902', gstRate: 18 },
      { name: 'Coffee', price: 200, qty: 1, hsn: '0901', gstRate: 18 }
    ],
    expected: { subtotal: 300, discount: 0, tax: 54, cgst: 27, sgst: 27, total: 354 }
  }
];

for (const order of orders) {
  test(`CURRENT BEHAVIOUR: invoice figures for #${order.id}`, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    }, order.expected);

    assert.ok(checkoutFigures);
    assert.equal(invoiceFigures.rows.length, order.items.length);
  });
}

test('invoice matches checkout totals, HSN slabs, and capped pre-tax coupon', () => {
  for (const order of orders) {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    }, {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total
    }, `invoice and checkout differ for order #${order.id}`);
  }
});
const correctFigures = (order) => {
  const figures = invoice.computeInvoiceFigures(order);
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  };
};

test('correct behaviour: SAVE10 reduces taxable value before GST for #1002', () => {
  const order = orders.find((candidate) => candidate.id === 1002);
  const checkout = pricing.computeTotals(order.items, order.coupon);
  assert.deepEqual(correctFigures(order), {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  });
  assert.equal(checkout.discount, 60);
  assert.equal(checkout.tax, 27);
  assert.equal(checkout.total, 567);
});

test('correct behaviour: SAVE10 cap applies before GST for #1004', () => {
  const order = orders.find((candidate) => candidate.id === 1004);
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const figures = invoice.computeInvoiceFigures(order);
  assert.deepEqual(correctFigures(order), {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total
  });
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 104.5);
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.total, 2194.5);
});
