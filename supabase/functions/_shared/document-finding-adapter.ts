// LogiControl AI — passerelle pure des constats documentaires vers l'audit transversal.
// Aucun accès réseau, aucune lecture/écriture en base et aucune modification de statut.
import type {
  ControlEvidence,
  ControlFinding,
  FindingSeverity,
  FindingStatus,
} from "./control-audit.ts";

export interface DocumentFindingRecord {
  id: string;
  workspace_id: string;
  document_id: string;
  finding_code: string;
  severity: "info" | "warning" | "high" | "critical";
  status: "open" | "confirmed" | "dismissed" | "corrected";
  field_name?: string | null;
  observed_value?: string | null;
  expected_value?: string | null;
  page_number?: number | null;
  evidence?: string | null;
  explanation: string;
  recommendation?: string | null;
  confidence?: number | null;
  created_at: string;
}

const SEVERITY_MAP: Record<DocumentFindingRecord["severity"], FindingSeverity> = {
  info: "info",
  warning: "medium",
  high: "high",
  critical: "critical",
};

const STATUS_MAP: Record<DocumentFindingRecord["status"], FindingStatus> = {
  open: "open",
  confirmed: "confirmed",
  dismissed: "false_positive",
  corrected: "resolved",
};

/** Convertit un constat documentaire existant sans inventer de preuve. */
export function toControlFinding(
  source: DocumentFindingRecord,
): ControlFinding {
  const evidence: ControlEvidence = {
    source_type: "document",
    source_id: source.document_id,
    ...(source.field_name ? { field: source.field_name } : {}),
    ...(source.page_number !== undefined ? { page: source.page_number } : {}),
    ...(source.observed_value !== undefined
      ? { observed_value: source.observed_value }
      : {}),
    ...(source.expected_value !== undefined
      ? { expected_value: source.expected_value }
      : {}),
    explanation: [
      source.evidence?.trim(),
      source.explanation.trim(),
    ].filter(Boolean).join(" — "),
  };

  const description = [
    source.explanation.trim(),
    source.recommendation?.trim()
      ? `Action recommandée : ${source.recommendation.trim()}`
      : null,
  ].filter(Boolean).join("\n");

  return {
    finding_id: `document-finding:${source.id}`,
    workspace_id: source.workspace_id,
    domain: "documents",
    rule_id: source.finding_code,
    title: source.field_name
      ? `Contrôle documentaire : ${source.field_name}`
      : "Contrôle documentaire",
    description,
    severity: SEVERITY_MAP[source.severity],
    status: STATUS_MAP[source.status],
    detected_at: source.created_at,
    detected_by: "rule_engine",
    confidence: source.confidence ?? null,
    evidence: [evidence],
    ...(source.status === "corrected"
      ? { resolution_note: "Constat documentaire marqué comme corrigé dans le système source." }
      : {}),
  };
}
