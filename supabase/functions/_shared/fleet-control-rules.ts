// LogiControl AI — règles pures de contrôle flotte et échéances.
import type { ControlEvidence, ControlFinding } from "./control-audit.ts";

export interface FleetComplianceRecord {
  id: string;
  workspace_id: string;
  vehicle_registration: string;
  document_type: "insurance" | "technical_inspection" | "permit" | "other";
  expires_on: string | null;
}

/** Validation stricte d'une date civile ISO (YYYY-MM-DD), sans normalisation implicite. */
function validDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31, leapYear ? 29 : 28, 31, 30, 31, 30,
    31, 31, 30, 31, 30, 31,
  ][month - 1];
  return day <= daysInMonth;
}

/** Signale les pièces absentes/expirées ou arrivant à échéance dans une fenêtre donnée. */
export function detectFleetDocumentExpiry(
  records: readonly FleetComplianceRecord[],
  asOfDate: string,
  warningDays = 30,
): ControlFinding[] {
  if (!validDate(asOfDate) || !Number.isInteger(warningDays) || warningDays < 0 || warningDays > 365) {
    throw new Error("Date de référence ou fenêtre d'alerte invalide.");
  }
  const today = Date.parse(`${asOfDate}T00:00:00.000Z`);
  const findings: ControlFinding[] = [];

  for (const record of records) {
    if (!record.id || !record.workspace_id || !record.vehicle_registration.trim()) continue;
    if (record.expires_on !== null && !validDate(record.expires_on)) continue;

    const daysRemaining = record.expires_on === null
      ? null
      : Math.floor((Date.parse(`${record.expires_on}T00:00:00.000Z`) - today) / 86_400_000);
    if (daysRemaining !== null && daysRemaining > warningDays) continue;

    const expired = daysRemaining !== null && daysRemaining < 0;
    const missing = record.expires_on === null;
    const label = record.document_type === "insurance" ? "assurance"
      : record.document_type === "technical_inspection" ? "visite technique"
      : record.document_type === "permit" ? "permis / autorisation"
      : "document véhicule";
    const evidence: ControlEvidence = {
      source_type: "system_event",
      source_id: record.id,
      field: "expires_on",
      observed_value: record.expires_on,
      expected_value: "Une date d'expiration valide et à jour",
      explanation: missing ? "La date d'expiration n'est pas renseignée."
        : expired ? "La date d'expiration est antérieure à la date de contrôle."
        : "La date d'expiration approche selon la fenêtre d'alerte configurée.",
    };
    findings.push({
      finding_id: `fleet-expiry:${record.id}`,
      workspace_id: record.workspace_id,
      domain: "fleet",
      rule_id: missing ? "FLEET_DOCUMENT_EXPIRY_MISSING"
        : expired ? "FLEET_DOCUMENT_EXPIRED" : "FLEET_DOCUMENT_EXPIRING",
      title: missing ? `Date absente — ${label}`
        : expired ? `Document expiré — ${label}` : `Document bientôt expiré — ${label}`,
      description: missing
        ? `La date d'expiration du document ${label} du véhicule ${record.vehicle_registration} n'est pas renseignée. Vérification humaine nécessaire.`
        : expired
        ? `Le document ${label} du véhicule ${record.vehicle_registration} est expiré depuis ${Math.abs(daysRemaining!)} jour(s).`
        : `Le document ${label} du véhicule ${record.vehicle_registration} arrive à échéance dans ${daysRemaining} jour(s).`,
      severity: expired ? "high" : missing ? "medium" : "low",
      status: "open",
      detected_at: `${asOfDate}T00:00:00.000Z`,
      detected_by: "rule_engine",
      confidence: missing ? null : 1,
      evidence: [evidence],
    });
  }
  return findings;
}
