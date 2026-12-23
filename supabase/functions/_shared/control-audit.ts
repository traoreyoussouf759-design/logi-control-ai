// LogiControl AI — moteur pur de constats de contrôle et d'audit.
// Il formalise les constats ; il ne lit aucune base et ne déclenche aucune action.

export type ControlDomain =
  | "operations"
  | "fleet"
  | "documents"
  | "invoices"
  | "inventory"
  | "finance"
  | "access"
  | "agents"
  | "compliance";

export type FindingSeverity = "info" | "low" | "medium" | "high" | "critical";
export type FindingStatus =
  | "open"
  | "under_review"
  | "confirmed"
  | "false_positive"
  | "resolved"
  | "reopened";

export interface ControlEvidence {
  source_type: "document" | "operation" | "invoice" | "system_event" | "user_input";
  source_id: string;
  field?: string;
  page?: number | null;
  observed_value?: string | number | boolean | null;
  expected_value?: string | number | boolean | null;
  explanation: string;
}

export interface ControlFinding {
  finding_id: string;
  workspace_id: string;
  domain: ControlDomain;
  rule_id: string;
  title: string;
  description: string;
  severity: FindingSeverity;
  status: FindingStatus;
  detected_at: string;
  detected_by: "rule_engine" | "ai_assisted" | "human";
  confidence: number | null;
  evidence: ControlEvidence[];
  assigned_to?: string | null;
  resolution_note?: string | null;
  resolved_at?: string | null;
}

export interface FindingInput extends Omit<ControlFinding, "status"> {
  status?: FindingStatus;
}

const DOMAINS: readonly string[] = [
  "operations", "fleet", "documents", "invoices", "inventory",
  "finance", "access", "agents", "compliance",
];
const SEVERITIES: readonly string[] = ["info", "low", "medium", "high", "critical"];
const STATUSES: readonly string[] = [
  "open", "under_review", "confirmed", "false_positive", "resolved", "reopened",
];

const ALLOWED_TRANSITIONS: Record<FindingStatus, readonly FindingStatus[]> = {
  open: ["under_review", "confirmed", "false_positive", "resolved"],
  under_review: ["confirmed", "false_positive", "resolved", "open"],
  confirmed: ["resolved", "false_positive", "reopened"],
  false_positive: ["reopened"],
  resolved: ["reopened"],
  reopened: ["under_review", "confirmed", "false_positive", "resolved"],
};

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateFindingInput(
  input: unknown,
): { ok: true; value: ControlFinding } | { ok: false; errors: string[] } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["Le constat doit être un objet."] };
  }
  const value = input as Record<string, unknown>;
  const errors: string[] = [];

  for (const key of ["finding_id", "workspace_id", "rule_id", "title", "description"] as const) {
    if (!nonEmpty(value[key]) || value[key].length > 500) {
      errors.push(`${key} est obligatoire et doit contenir au maximum 500 caractères.`);
    }
  }
  if (!DOMAINS.includes(String(value.domain))) errors.push("domain est invalide.");
  if (!SEVERITIES.includes(String(value.severity))) errors.push("severity est invalide.");
  if (!STATUSES.includes(String(value.status ?? "open"))) errors.push("status est invalide.");
  if (!["rule_engine", "ai_assisted", "human"].includes(String(value.detected_by))) {
    errors.push("detected_by est invalide.");
  }
  if (typeof value.detected_at !== "string" || !Number.isFinite(Date.parse(value.detected_at))) {
    errors.push("detected_at doit être une date valide.");
  }
  if (value.confidence !== null &&
      (typeof value.confidence !== "number" || !Number.isFinite(value.confidence) ||
        value.confidence < 0 || value.confidence > 1)) {
    errors.push("confidence doit être entre 0 et 1 ou null.");
  }
  if (!Array.isArray(value.evidence) || value.evidence.length > 100) {
    errors.push("evidence doit être une liste de 0 à 100 éléments.");
  } else {
    value.evidence.forEach((entry, index) => {
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        errors.push(`evidence[${index}] doit être un objet.`);
        return;
      }
      const evidence = entry as Record<string, unknown>;
      if (!["document", "operation", "invoice", "system_event", "user_input"]
        .includes(String(evidence.source_type))) {
        errors.push(`evidence[${index}].source_type est invalide.`);
      }
      if (!nonEmpty(evidence.source_id) || !nonEmpty(evidence.explanation)) {
        errors.push(`evidence[${index}] doit identifier sa source et expliquer le constat.`);
      }
      if (evidence.page !== undefined && evidence.page !== null &&
          (!Number.isInteger(evidence.page) || (evidence.page as number) < 1)) {
        errors.push(`evidence[${index}].page doit être un entier positif ou null.`);
      }
    });
  }

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    value: {
      finding_id: value.finding_id as string,
      workspace_id: value.workspace_id as string,
      domain: value.domain as ControlDomain,
      rule_id: value.rule_id as string,
      title: value.title as string,
      description: value.description as string,
      severity: value.severity as FindingSeverity,
      status: (value.status ?? "open") as FindingStatus,
      detected_at: value.detected_at as string,
      detected_by: value.detected_by as ControlFinding["detected_by"],
      confidence: value.confidence as number | null,
      evidence: value.evidence as ControlEvidence[],
      ...(typeof value.assigned_to === "string" ? { assigned_to: value.assigned_to } : {}),
      ...(typeof value.resolution_note === "string" ? { resolution_note: value.resolution_note } : {}),
      ...(typeof value.resolved_at === "string" ? { resolved_at: value.resolved_at } : {}),
    },
  };
}

/**
 * Transitionne un constat en appliquant les règles de cycle de vie.
 * La validation de l'identité et du rôle de l'utilisateur reste côté serveur.
 */
export function transitionFinding(
  finding: ControlFinding,
  nextStatus: FindingStatus,
  note?: string,
  now = new Date(),
): { ok: true; value: ControlFinding } | { ok: false; reason: string } {
  if (!STATUSES.includes(nextStatus)) {
    return { ok: false, reason: "Statut cible invalide." };
  }
  if (!ALLOWED_TRANSITIONS[finding.status].includes(nextStatus)) {
    return { ok: false, reason: `Transition interdite : ${finding.status} → ${nextStatus}.` };
  }
  if (nextStatus === "resolved" && !nonEmpty(note)) {
    return { ok: false, reason: "Une note de résolution est obligatoire." };
  }
  if (nextStatus === "false_positive" && !nonEmpty(note)) {
    return { ok: false, reason: "La justification du faux positif est obligatoire." };
  }

  return {
    ok: true,
    value: {
      ...finding,
      status: nextStatus,
      ...(nextStatus === "resolved"
        ? { resolution_note: note!.trim(), resolved_at: now.toISOString() }
        : {}),
      ...(nextStatus === "false_positive" ? { resolution_note: note!.trim() } : {}),
      ...(nextStatus === "reopened"
        ? { resolution_note: undefined, resolved_at: undefined }
        : {}),
    },
  };
}

/** Résumé déterministe des constats d'un seul périmètre déjà filtré côté serveur. */
export function summarizeFindings(findings: readonly ControlFinding[]) {
  const summary = {
    total: findings.length,
    open: 0,
    under_review: 0,
    confirmed: 0,
    false_positive: 0,
    resolved: 0,
    reopened: 0,
    high_or_critical: 0,
  };
  for (const finding of findings) {
    summary[finding.status] += 1;
    if (finding.severity === "high" || finding.severity === "critical") {
      summary.high_or_critical += 1;
    }
  }
  return summary;
}
