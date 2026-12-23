import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { validateFindingInput } from "./control-audit.ts";
import { auditInventory, type InventoryMovement, type InventoryCount } from "./inventory-control-rules.ts";

const movements: InventoryMovement[] = [
  { id: "m1", workspace_id: "w1", item_id: "item1", quantity: 10, direction: "in", supporting_document_id: "doc1" },
  { id: "m2", workspace_id: "w1", item_id: "item1", quantity: 3, direction: "out", supporting_document_id: "doc2" },
];

Deno.test("compare le stock physique au solde théorique", () => {
  const counts: InventoryCount[] = [{ id: "c1", workspace_id: "w1", item_id: "item1", physical_quantity: 6, counted_at: "2026-12-23" }];
  const findings = auditInventory(movements, counts, "2026-12-23T10:00:00.000Z");
  assertEquals(findings.length, 1);
  assertEquals(findings[0].rule_id, "INVENTORY_PHYSICAL_THEORETICAL_VARIANCE");
  assertEquals(validateFindingInput(findings[0]).ok, true);
});

Deno.test("détecte un stock théorique négatif", () => {
  const findings = auditInventory([
    { id: "m1", workspace_id: "w1", item_id: "item1", quantity: 4, direction: "out", supporting_document_id: "doc1" },
  ], [], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.some((f) => f.rule_id === "INVENTORY_NEGATIVE_THEORETICAL_STOCK"), true);
});

Deno.test("signale un mouvement sans justificatif référencé", () => {
  const findings = auditInventory([
    { id: "m1", workspace_id: "w1", item_id: "item1", quantity: 2, direction: "in" },
  ], [], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.some((f) => f.rule_id === "INVENTORY_MOVEMENT_MISSING_SUPPORT"), true);
});

Deno.test("n'assimile pas les stocks de deux workspaces", () => {
  const findings = auditInventory([
    ...movements,
    { id: "m3", workspace_id: "w2", item_id: "item1", quantity: 100, direction: "in", supporting_document_id: "doc3" },
  ], [{ id: "c1", workspace_id: "w1", item_id: "item1", physical_quantity: 7, counted_at: "2026-12-23" }], "2026-12-23T10:00:00.000Z");
  assertEquals(findings.length, 0);
});
