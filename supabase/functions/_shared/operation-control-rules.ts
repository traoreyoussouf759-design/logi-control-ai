// LogiControl AI — règles déterministes pures sur les opérations logistiques.
import type { ControlEvidence, ControlFinding } from "./control-audit.ts";

export interface LogisticsOperationRecord {
  id: string;
  workspace_id: string;
  truck: string;
  loading_date: string;
  delivery_date?: string | null;
  origin?: string | null;
  destination?: string | null;
}

function normalizeTruck(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/g, "").toLocaleUpperCase("fr");
}

/**
 * Signale chaque opération appartenant à un groupe où le même camion est
 * enregistré plusieurs fois dans le même workspace à la même date de chargement.
 * Deux opérations sur des dates différentes ne sont jamais considérées comme doublons.
 */
export function detectDuplicateTruckLoadingDate(
  operations: readonly LogisticsOperationRecord[],
  detectedAt: string,
): ControlFinding[] {
  const groups = new Map<string, LogisticsOperationRecord[]>();

  for (const operation of operations) {
    const truck = normalizeTruck(operation.truck);
    if (!truck || !operation.workspace_id || !operation.loading_date) continue;
    const key = [operation.workspace_id, truck, operation.loading_date].join("::");
    groups.set(key, [...(groups.get(key) ?? []), operation]);
  }

  const findings: ControlFinding[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const truck = normalizeTruck(group[0].truck);
    const date = group[0].loading_date;
    const references = group.map((item) => item.id).sort();

    for (const operation of group) {
      const evidence: ControlEvidence[] = group.map((item) => ({
        source_type: "operation",
        source_id: item.id,
        field: "truck + loading_date",
        observed_value: `${item.truck} / ${item.loading_date}`,
        expected_value: "Une seule opération par camion et date de chargement",
        explanation: "Opération incluse dans un groupe de même immatriculation et même date.",
      }));

      findings.push({
        finding_id: `operation-duplicate-truck-date:${operation.id}`,
        workspace_id: operation.workspace_id,
        domain: "operations",
        rule_id: "DUPLICATE_TRUCK_LOADING_DATE",
        title: "Même camion enregistré plusieurs fois le même jour",
        description: `L'immatriculation normalisée ${truck} apparaît dans ${group.length} opérations à la date ${date}. Vérifier s'il s'agit d'un doublon de saisie ou de missions distinctes réellement autorisées.`,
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
