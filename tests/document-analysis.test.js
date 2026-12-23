'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeDocument, analyzeDocumentPair, findDuplicateInvoices } = require('../src/document-analysis');

test('normalizes fields without inventing missing values', () => {
  const result = normalizeDocument({ invoiceNumber: ' fa- 001 ', amount: '1 250,50', loadingDate: '2026-11-06' });
  assert.equal(result.invoiceNumber, 'fa- 001');
  assert.equal(result.amount, 1250.5);
  assert.equal(result.loadingDate, '2026-11-06');
  assert.equal(result.client, '');
  assert.equal(normalizeDocument({ loadingDate: '06/11/2026' }).loadingDate, '');
});

test('reports matching documents as consistent', () => {
  const invoice = { documentType: 'invoice', invoiceNumber: 'F-001', client: 'Client A', amount: 1250, currency: 'XOF', vehicleRegistration: 'CI456EF', loadingDate: '2026-11-06', deliveryDate: '2026-11-07' };
  const transport = { documentType: 'transport', client: 'Client A', amount: 1250, currency: 'XOF', vehicleRegistration: 'CI456EF', loadingDate: '2026-11-06', deliveryDate: '2026-11-07' };
  const result = analyzeDocumentPair(invoice, transport);
  assert.equal(result.status, 'consistent');
  assert.deepEqual(result.findings, []);
});

test('flags amount and vehicle mismatches as critical', () => {
  const result = analyzeDocumentPair(
    { amount: 1250, vehicleRegistration: 'CI456EF' },
    { amount: 1400, vehicleRegistration: 'CI999ZZ' }
  );
  assert.equal(result.status, 'anomaly');
  assert.deepEqual(result.findings.map(item => item.code), ['VEHICLE_MISMATCH', 'AMOUNT_MISMATCH']);
});

test('marks missing invoice fields for human review', () => {
  const result = analyzeDocumentPair({}, {});
  assert.equal(result.status, 'review');
  assert.ok(result.findings.some(item => item.code === 'INVOICE_FIELD_MISSING'));
});

test('detects duplicate invoice numbers within a workspace only', () => {
  const docs = [
    { workspaceId: 'A', invoiceNumber: 'FAC-001' },
    { workspaceId: 'A', invoiceNumber: 'fac 001' },
    { workspaceId: 'B', invoiceNumber: 'FAC-001' }
  ];
  const duplicates = findDuplicateInvoices(docs);
  assert.equal(duplicates.length, 1);
  assert.equal(duplicates[0].firstIndex, 0);
  assert.equal(duplicates[0].duplicateIndex, 1);
});
