// LogiControl AI — consolidation pure des constats de contrôle.
// Aucun accès réseau/DB, aucune mutation et aucune exécution d'action.

import {
  validateFindingInput,
  type ControlDomain,
  type ControlFinding,
  type FindingSeverity,
  type FindingStatus,
} from "./control-audit.ts";

export interface ConsolidationIssue {
  index: number;
  code: "INVALID_FINDING" | "WORKSPACE_MISMATCH" | "DUPLICATE_ID_CONFLICT";
  reason: string;
}

export interface ControlAuditMetrics {
  total: number;
  by_domain: Record<ControlDomain, number>;
  by_severity: Record<FindingSeverity, number>;
  by_status: Record<FindingStatus, number>;
  high_or_critical: number;
  requiring_attention: number;
}

export interface ConsolidationResult {
  workspace_id: string;
  findings: ControlFinding[];
  metrics: ControlAuditMetrics;
  duplicate_count: number;
  issues: ConsolidationIssue[];
}

const DOMAINS: readonly ControlDomain[] = [
  "operations", "fleet", "documents", "invoices", "inventory",
  "finance", "access", "agents", "compliance",
];
const SEVERITIES: readonly FindingSeverity[] = [
  "info", "low", "medium", "high", "critical",
];
const STATUSES: readonly FindingStatus[] = [
  "open", "under_review", "confirmed", "false_positive", "resolved", "reopened",
];
const SEVERITY_ORDER: Record<FindingSeverity, number> = {
  critical: 0, high: 1, medium: 2, low: 3, info: 4,
};

function emptyCounts<T extends string>(keys: readonly T[]): Record<T, number> {
  const counts = {} as Record<T, number>;
  for (const key of keys) counts[key] = 0;
  return counts;
}

function createMetrics(findings: readonly ControlFinding[]): ControlAuditMetrics {
  const metrics: ControlAuditMetrics = {
    total: findings.length,
    by_domain: emptyCounts(DOMAINS),
    by_severity: emptyCounts(SEVERITIES),
    by_status: emptyCounts(STATUSES),
    high_or_critical: 0,
    requiring_attention: 0,
  };

  for (const finding of findings) {
    metrics.by_domain[finding.domain] += 1;
    metrics.by_severity[finding.severity] += 1;
    metrics.by_status[finding.status] += 1;
    if (finding.severity === "high" || finding.severity === "critical") {
      metrics.high_or_critical += 1;
    }
    if (["open", "under_review", "confirmed", "reopened"].includes(finding.status)) {
      metrics.requiring_attention += 1;
    }
  }
  return metrics;
}

/**
 * Consolide uniquement les constats d'un workspace donné.
 * Les IDs identiques et contenus identiques sont dédupliqués.
 * Un même ID associé à des contenus différents est entièrement écarté,
 * car le moteur ne peut pas choisir arbitrairement quelle version est vraie.
 */
export function consolidateControlFindings(
  workspaceId: string,
  inputs: readonly unknown[],
): ConsolidationResult {
  const issues: ConsolidationIssue[] = [];
  const validById = new Map<string, Array<{ index: number; value: ControlFinding; fingerprint: string }>>();
  let duplicateCount = 0;

  if (typeof workspaceId !== "string" || !workspaceId.trim()) {
    return {
      workspace_id: "",
      findings: [],
      metrics: createMetrics([]),
      duplicate_count: 0,
      issues: [{ index: -1, code: "WORKSPACE_MISMATCH", reason: "Un workspace_id valide est obligatoire." }],
    };
  }

  inputs.forEach((input, index) => {
    const validation = validateFindingInput(input);
    if (!validation.ok) {
      issues.push({
        index,
        code: "INVALID_FINDING",
        reason: validation.errors.join(" "),
      });
      return;
    }

    if (validation.value.workspace_id !== workspaceId) {
      issues.push({
        index,
        code: "WORKSPACE_MISMATCH",
        reason: "Le constat appartient à un autre espace de travail.",
      });
      return;
    }

    const value = validation.value;
    const fingerprint = JSON.stringify(value);
    const entries = validById.get(value.finding_id) ?? [];
    entries.push({ index, value, fingerprint });
    validById.set(value.finding_id, entries);
  });

  const findings: ControlFinding[] = [];
  for (const entries of validById.values()) {
    if (entries.length > 1) {
      const fingerprints = new Set(entries.map((entry) => entry.fingerprint));
      if (fingerprints.size > 1) {
        for (const entry of entries) {
          issues.push({
            index: entry.index,
            code: "DUPLICATE_ID_CONFLICT",
            reason: "Même finding_id associé à des contenus différents ; toutes les versions sont écartées.",
          });
        }
        continue;
      }
      duplicateCount += entries.length - 1;
    }
    findings.push(entries[0].value);
  }

  findings.sort((a, b) =>
    SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
    Date.parse(b.detected_at) - Date.parse(a.detected_at) ||
    a.finding_id.localeCompare(b.finding_id)
  );

  return {
    workspace_id: workspaceId,
    findings,
    metrics: createMetrics(findings),
    duplicate_count: duplicateCount,
    issues: issues.sort((a, b) => a.index - b.index || a.code.localeCompare(b.code)),
  };
}
