import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { validateFindingInput } from "./control-audit.ts";
import { toControlFinding, type DocumentFindingRecord } from "./document-finding-adapter.ts";

const fixture: DocumentFindingRecord = {
  id: "finding-001",
  workspace_id: "workspace-001",
  document_id: "document-001",
  finding_code: "CROSS_DOCUMENT_MISMATCH",
  severity: "warning",
  status: "open",
  field_name: "gross_weight",
  observed_value: "1200",
  expected_value: "1250",
  page_number: 2,
  evidence: "Packing list page 2",
  explanation: "Le poids brut diffère entre les pièces.",
  recommendation: "Comparer les documents originaux.",
  confidence: 0.92,
  created_at: "2026-12-23T10:00:00.000Z",
};

Deno.test("adapte un écart documentaire au domaine audit", () => {
  const result = toControlFinding(fixture);
  assertEquals(result.domain, "documents");
  assertEquals(result.severity, "medium");
  assertEquals(result.status, "open");
  assertEquals(result.detected_by, "rule_engine");
  assertEquals(result.evidence[0].source_id, "document-001");
  assertEquals(result.evidence[0].page, 2);
  assertEquals(result.evidence[0].observed_value, "1200");
  assertEquals(result.confidence, 0.92);
});

Deno.test("traduit les statuts historiques sans perdre leur sens", () => {
  assertEquals(toControlFinding({ ...fixture, status: "dismissed" }).status, "false_positive");
  assertEquals(toControlFinding({ ...fixture, status: "corrected" }).status, "resolved");
  assertEquals(toControlFinding({ ...fixture, status: "confirmed" }).status, "confirmed");
});

Deno.test("le constat converti respecte le contrat transversal", () => {
  const result = validateFindingInput(toControlFinding(fixture));
  assertEquals(result.ok, true);
});

Deno.test("ne fabrique pas une confiance ou une page absente", () => {
  const result = toControlFinding({
    ...fixture,
    confidence: null,
    page_number: null,
    evidence: null,
  });
  assertEquals(result.confidence, null);
  assertEquals(result.evidence[0].page, null);
  assertEquals(result.evidence[0].explanation, fixture.explanation);
});
