// LogiControl AI — contrôles purs des quantités de stock.
import type { ControlEvidence, ControlFinding } from "./control-audit.ts";

export interface InventoryMovement {
  id: string;
  workspace_id: string;
  item_id: string;
  quantity: number;
  direction: "in" | "out" | "adjustment";
  supporting_document_id?: string | null;
}

export interface InventoryCount {
  id: string;
  workspace_id: string;
  item_id: string;
  physical_quantity: number;
  counted_at: string;
}

function validQuantity(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

/**
 * Compare les mouvements connus au comptage physique fourni.
 * Les mouvements d'ajustement peuvent être positifs ou négatifs ; les entrées
 * et sorties doivent rester positives. Aucune donnée manquante n'est devinée.
 */
export function auditInventory(
  movements: readonly InventoryMovement[],
  counts: readonly InventoryCount[],
  detectedAt: string,
): ControlFinding[] {
  if (!Number.isFinite(Date.parse(detectedAt))) {
    throw new Error("Date de contrôle invalide.");
  }

  const grouped = new Map<string, InventoryMovement[]>();
  const findings: ControlFinding[] = [];

  for (const movement of movements) {
    if (!movement.id || !movement.workspace_id || !movement.item_id ||
        !Number.isFinite(movement.quantity) ||
        (movement.direction !== "adjustment" && movement.quantity < 0)) continue;

    if (!movement.supporting_document_id) {
      findings.push({
        finding_id: `inventory-missing-support:${movement.id}`,
        workspace_id: movement.workspace_id,
        domain: "inventory",
        rule_id: "INVENTORY_MOVEMENT_MISSING_SUPPORT",
        title: "Mouvement de stock sans justificatif référencé",
        description: `Le mouvement ${movement.id} ne référence aucun document justificatif. Vérifier la pièce avant validation.`,
        severity: "medium",
        status: "open",
        detected_at: detectedAt,
        detected_by: "rule_engine",
        confidence: 1,
        evidence: [{
          source_type: "system_event",
          source_id: movement.id,
          field: "supporting_document_id",
          observed_value: null,
          expected_value: "Référence d'un justificatif",
          explanation: "Aucun identifiant de justificatif n'est renseigné.",
        }],
      });
    }

    const key = `${movement.workspace_id}::${movement.item_id}`;
    grouped.set(key, [...(grouped.get(key) ?? []), movement]);
  }

  for (const [key, items] of grouped) {
    const [workspaceId, itemId] = key.split("::");
    const theoretical = items.reduce((total, movement) => {
      if (movement.direction === "in") return total + movement.quantity;
      if (movement.direction === "out") return total - movement.quantity;
      return total + movement.quantity;
    }, 0);

    if (theoretical < 0) {
      findings.push({
        finding_id: `inventory-negative:${workspaceId}:${itemId}`,
        workspace_id: workspaceId,
        domain: "inventory",
        rule_id: "INVENTORY_NEGATIVE_THEORETICAL_STOCK",
        title: "Stock théorique négatif",
        description: `Les mouvements fournis produisent un stock théorique de ${theoretical}. Vérifier les mouvements, leur ordre et les quantités.`,
        severity: "high",
        status: "open",
        detected_at: detectedAt,
        detected_by: "rule_engine",
        confidence: 1,
        evidence: items.map((movement): ControlEvidence => ({
          source_type: "system_event",
          source_id: movement.id,
          field: "quantity",
          observed_value: movement.quantity,
          explanation: `Mouvement ${movement.direction} pris en compte dans le calcul.`,
        })),
      });
    }

    const matchingCounts = counts.filter((count) =>
      count.workspace_id === workspaceId && count.item_id === itemId &&
      validQuantity(count.physical_quantity)
    );
    for (const count of matchingCounts) {
      const difference = count.physical_quantity - theoretical;
      if (difference === 0) continue;
      findings.push({
        finding_id: `inventory-variance:${count.id}`,
        workspace_id: workspaceId,
        domain: "inventory",
        rule_id: "INVENTORY_PHYSICAL_THEORETICAL_VARIANCE",
        title: "Écart entre stock physique et stock théorique",
        description: `Pour l'article ${itemId}, le comptage physique (${count.physical_quantity}) diffère du calcul théorique (${theoretical}) de ${difference} unité(s). Vérifier la période couverte par les mouvements et le comptage.`,
        severity: "medium",
        status: "open",
        detected_at: detectedAt,
        detected_by: "rule_engine",
        confidence: 1,
        evidence: [
          ...items.map((movement): ControlEvidence => ({
            source_type: "system_event",
            source_id: movement.id,
            field: "quantity",
            observed_value: movement.quantity,
            explanation: `Mouvement ${movement.direction} utilisé dans le calcul théorique.`,
          })),
          {
            source_type: "system_event",
            source_id: count.id,
            field: "physical_quantity",
            observed_value: count.physical_quantity,
            expected_value: theoretical,
            explanation: "Résultat du comptage physique comparé au solde calculé.",
          },
        ],
      });
    }
  }
  return findings;
}
