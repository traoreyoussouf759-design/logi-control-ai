'use strict';

/**
 * Deterministic document checks for LogiControl AI.
 *
 * This module analyses fields already extracted by a trusted parser or entered
 * by a user. It does not perform OCR, read files, call external services, or
 * persist data. Missing information is reported, never guessed.
 */

const TEXT_FIELDS = ['invoiceNumber', 'client', 'vehicleRegistration', 'currency'];
const DATE_FIELDS = ['documentDate', 'loadingDate', 'deliveryDate'];

function cleanText(value) {
  return value == null ? '' : String(value).trim();
}

function normalizeIdentifier(value) {
  return cleanText(value).toUpperCase().replace(/[\s-]+/g, '');
}

function normalizeDate(value) {
  const text = cleanText(value);
  if (!text) return '';
  // Accept only an unambiguous ISO calendar date.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return '';
  const date = new Date(text + 'T00:00:00.000Z');
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text ? '' : text;
}

function normalizeAmount(value) {
  if (value == null || cleanText(value) === '') return null;
  const amount = typeof value === 'number' ? value : Number(String(value).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : null;
}

function normalizeDocument(input = {}) {
  const document = {};
  for (const field of TEXT_FIELDS) document[field] = cleanText(input[field]);
  for (const field of DATE_FIELDS) document[field] = normalizeDate(input[field]);
  document.amount = normalizeAmount(input.amount);
  document.documentType = cleanText(input.documentType).toLowerCase();
  document.source = cleanText(input.source);
  return document;
}

function finding(code, severity, message, evidence = [], confidence = 'high') {
  return { code, severity, message, evidence, confidence };
}

function analyzeDocumentPair(invoiceInput, transportInput) {
  const invoice = normalizeDocument(invoiceInput);
  const transport = normalizeDocument(transportInput);
  const findings = [];

  if (invoice.documentType && invoice.documentType !== 'invoice') {
    findings.push(finding('INVOICE_TYPE_UNEXPECTED', 'warning',
      'Le premier document n’est pas identifié comme une facture.', ['invoice.documentType']));
  }
  if (transport.documentType && !['transport', 'delivery_note', 'bon_livraison'].includes(transport.documentType)) {
    findings.push(finding('TRANSPORT_TYPE_UNEXPECTED', 'warning',
      'Le second document n’est pas identifié comme un document de transport.', ['transport.documentType']));
  }

  for (const field of ['invoiceNumber', 'client', 'amount', 'currency']) {
    if (invoice[field] === '' || invoice[field] === null) {
      findings.push(finding('INVOICE_FIELD_MISSING', 'warning',
        'Information absente de la facture : ' + field + '.', ['invoice.' + field], 'high'));
    }
  }

  const comparisons = [
    ['client', 'CLIENT_MISMATCH', 'Le client indiqué sur les documents est différent.'],
    ['vehicleRegistration', 'VEHICLE_MISMATCH', 'Le matricule du véhicule est différent.'],
    ['loadingDate', 'LOADING_DATE_MISMATCH', 'La date de chargement est différente.'],
    ['deliveryDate', 'DELIVERY_DATE_MISMATCH', 'La date de livraison est différente.'],
    ['currency', 'CURRENCY_MISMATCH', 'La devise indiquée sur les documents est différente.']
  ];

  for (const [field, code, message] of comparisons) {
    if (invoice[field] && transport[field] &&
        normalizeIdentifier(invoice[field]) !== normalizeIdentifier(transport[field])) {
      findings.push(finding(code, 'critical', message,
        ['invoice.' + field, 'transport.' + field]));
    }
  }

  if (invoice.amount !== null && transport.amount !== null &&
      Math.abs(invoice.amount - transport.amount) > 0.01) {
    findings.push(finding('AMOUNT_MISMATCH', 'critical',
      'Les montants indiqués sur les documents sont différents.',
      ['invoice.amount', 'transport.amount']));
  }

  if (invoice.documentDate && transport.documentDate &&
      invoice.documentDate > transport.documentDate) {
    findings.push(finding('INVOICE_DATE_AFTER_TRANSPORT', 'warning',
      'La date de facture est postérieure à la date du document de transport.',
      ['invoice.documentDate', 'transport.documentDate']));
  }

  const critical = findings.some(item => item.severity === 'critical');
  const warning = findings.some(item => item.severity === 'warning');
  return {
    status: critical ? 'anomaly' : warning ? 'review' : 'consistent',
    findings,
    summary: critical ? 'Écart important détecté : contrôle humain requis.'
      : warning ? 'Informations incomplètes ou à vérifier.'
      : 'Aucun écart détecté parmi les champs comparés.',
    analysedFields: ['client', 'vehicleRegistration', 'loadingDate', 'deliveryDate', 'amount', 'currency']
      .filter(field => invoice[field] !== '' && invoice[field] !== null &&
        transport[field] !== '' && transport[field] !== null)
  };
}

function findDuplicateInvoices(documents = []) {
  const seen = new Map();
  const duplicates = [];
  documents.forEach((input, index) => {
    const doc = normalizeDocument(input);
    if (!doc.invoiceNumber) return;
    const workspace = cleanText(input.workspaceId) || 'default';
    const key = workspace + '::' + normalizeIdentifier(doc.invoiceNumber);
    if (seen.has(key)) {
      duplicates.push({
        code: 'DUPLICATE_INVOICE_NUMBER',
        severity: 'critical',
        invoiceNumber: doc.invoiceNumber,
        firstIndex: seen.get(key),
        duplicateIndex: index,
        workspaceId: workspace,
        confidence: 'high'
      });
    } else {
      seen.set(key, index);
    }
  });
  return duplicates;
}

module.exports = { normalizeDocument, analyzeDocumentPair, findDuplicateInvoices };
