import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { validateFindingInput } from "./control-audit.ts";
import {
  detectDuplicateSupplierInvoiceNumbers,
  type InvoiceRecord,
} from "./invoice-control-rules.ts";

const base: InvoiceRecord = {
  id: "invoice-1",
  workspace_id: "workspace-1",
  supplier: "Transport ABC",
  invoice_number: "FAC-2026-001",
  invoice_date: "2026-12-20",
  currency: "XOF",
  total_amount: "250000",
};

Deno.test("détecte une référence répétée chez le même fournisseur", () => {
  const findings = detectDuplicateSupplierInvoiceNumbers([
    base,
    { ...base, id: "invoice-2", invoice_number: " fac-2026-001 " },
  ], "2026-12-23T10:00:00.000Z");

  assertEquals(findings.length, 2);
  assertEquals(findings[0].domain, "invoices");
  assertEquals(findings[0].rule_id, "DUPLICATE_SUPPLIER_INVOICE_NUMBER");
  assertEquals(findings[0].evidence.length, 2);
  assertEquals(validateFindingInput(findings[0]).ok, true);
});

Deno.test("ne signale pas deux numéros identiques de fournisseurs différents", () => {
  const findings = detectDuplicateSupplierInvoiceNumbers([
    base,
    { ...base, id: "invoice-2", supplier: "Autre fournisseur" },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.length, 0);
});

Deno.test("ne mélange pas les espaces de travail", () => {
  const findings = detectDuplicateSupplierInvoiceNumbers([
    base,
    { ...base, id: "invoice-2", workspace_id: "workspace-2" },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.length, 0);
});

Deno.test("ignore les factures sans fournisseur ou numéro exploitable", () => {
  const findings = detectDuplicateSupplierInvoiceNumbers([
    { ...base, supplier: null },
    { ...base, id: "invoice-2", invoice_number: " " },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.length, 0);
});
