import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { validateFindingInput } from "./control-audit.ts";
import { detectFleetDocumentExpiry, type FleetComplianceRecord } from "./fleet-control-rules.ts";

const base: FleetComplianceRecord = {
  id: "fleet-doc-1", workspace_id: "workspace-1", vehicle_registration: "CI 456 EF",
  document_type: "insurance", expires_on: "2026-12-25",
};

Deno.test("signale un document arrivant à échéance", () => {
  const findings = detectFleetDocumentExpiry([base], "2026-12-23", 30);
  assertEquals(findings.length, 1);
  assertEquals(findings[0].rule_id, "FLEET_DOCUMENT_EXPIRING");
  assertEquals(validateFindingInput(findings[0]).ok, true);
});

Deno.test("signale un document expiré avec sévérité élevée", () => {
  const findings = detectFleetDocumentExpiry([{ ...base, expires_on: "2026-12-20" }], "2026-12-23");
  assertEquals(findings[0].severity, "high");
  assertEquals(findings[0].rule_id, "FLEET_DOCUMENT_EXPIRED");
});

Deno.test("signale une date d'expiration absente sans l'inventer", () => {
  const findings = detectFleetDocumentExpiry([{ ...base, expires_on: null }], "2026-12-23");
  assertEquals(findings[0].confidence, null);
  assertEquals(findings[0].rule_id, "FLEET_DOCUMENT_EXPIRY_MISSING");
});

Deno.test("ignore les documents hors fenêtre", () => {
  assertEquals(detectFleetDocumentExpiry([{ ...base, expires_on: "2027-06-01" }], "2026-12-23").length, 0);
});
