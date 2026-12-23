// LogiControl AI — contrôle pur des numéros de facture fournisseur.
import type { ControlEvidence, ControlFinding } from "./control-audit.ts";

export interface InvoiceRecord {
  id: string;
  workspace_id: string;
  supplier?: string | null;
  invoice_number?: string | null;
  invoice_date?: string | null;
  currency: string;
  total_amount?: number | string | null;
}

/**
 * Détecte les numéros de facture répétés pour un même fournisseur et un même
 * workspace. Un numéro seul, sans fournisseur ou sans référence, ne suffit pas.
 * Le résultat reste une alerte à vérifier : une facture rectificative ou une
 * copie légitime peut expliquer la répétition.
 */
export function detectDuplicateSupplierInvoiceNumbers(
  invoices: readonly InvoiceRecord[],
  detectedAt: string,
): ControlFinding[] {
  const groups = new Map<string, InvoiceRecord[]>();

  for (const invoice of invoices) {
    const supplier = invoice.supplier?.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");
    const number = invoice.invoice_number?.normalize("NFKC").trim().replace(/\s+/g, "").toLocaleUpperCase("fr");
    if (!supplier || !number || !invoice.workspace_id) continue;

    const key = [invoice.workspace_id, supplier, number].join("::");
    groups.set(key, [...(groups.get(key) ?? []), invoice]);
  }

  const findings: ControlFinding[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;

    for (const invoice of group) {
      const evidence: ControlEvidence[] = group.map((item) => ({
        source_type: "invoice",
        source_id: item.id,
        field: "supplier + invoice_number",
        observed_value: `${item.supplier ?? ""} / ${item.invoice_number ?? ""}`,
        expected_value: "Une référence de facture unique par fournisseur",
        explanation: "Facture incluse dans un groupe partageant le même fournisseur et le même numéro.",
      }));

      findings.push({
        finding_id: `invoice-duplicate-supplier-number:${invoice.id}`,
        workspace_id: invoice.workspace_id,
        domain: "invoices",
        rule_id: "DUPLICATE_SUPPLIER_INVOICE_NUMBER",
        title: "Numéro de facture fournisseur répété",
        description: `Le fournisseur « ${invoice.supplier} » a plusieurs factures portant la référence « ${invoice.invoice_number} ». Vérifier les dates, montants, devises et éventuelles factures rectificatives avant toute décision.`,
        severity: "high",
        status: "open",
        detected_at: detectedAt,
        detected_by: "rule_engine",
        confidence: 1,
        evidence,
      });
    }
  }
  return findings;
}
