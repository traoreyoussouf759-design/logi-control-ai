import { consolidateControlFindings } from "./control-audit-engine.ts";
import type { ControlFinding } from "./control-audit.ts";

const base: ControlFinding = {
  finding_id: "finding-001",
  workspace_id: "workspace-001",
  domain: "operations",
  rule_id: "DUPLICATE_TRUCK_LOADING_DATE",
  title: "Camion répété",
  description: "Même camion enregistré deux fois à la même date.",
  severity: "high",
  status: "open",
  detected_at: "2026-12-23T10:00:00.000Z",
  detected_by: "rule_engine",
  confidence: 1,
  evidence: [{
    source_type: "operation",
    source_id: "operation-001",
    explanation: "Preuve issue de l'opération.",
  }],
};

Deno.test("consolide les constats et calcule les métriques", () => {
  const result = consolidateControlFindings("workspace-001", [
    base,
    { ...base, finding_id: "finding-002", domain: "fleet", severity: "critical" },
    { ...base, finding_id: "finding-003", status: "resolved" },
  ]);
  if (result.findings.length !== 3 || result.metrics.total !== 3 ||
      result.metrics.by_domain.fleet !== 1 ||
      result.metrics.by_status.resolved !== 1 ||
      result.metrics.high_or_critical !== 2 ||
      result.metrics.requiring_attention !== 2) {
    throw new Error("Les métriques consolidées sont incorrectes.");
  }
});

Deno.test("élimine les doublons strictement identiques par finding_id", () => {
  const result = consolidateControlFindings("workspace-001", [base, { ...base }]);
  if (result.findings.length !== 1 || result.duplicate_count !== 1) {
    throw new Error("Le doublon identique n'a pas été éliminé.");
  }
});

Deno.test("écarte toutes les versions d'un ID conflictuel", () => {
  const result = consolidateControlFindings("workspace-001", [
    base,
    { ...base, description: "Description différente." },
  ]);
  if (result.findings.length !== 0 ||
      result.issues.filter((issue) => issue.code === "DUPLICATE_ID_CONFLICT").length !== 2) {
    throw new Error("Le conflit d'identifiant n'a pas été signalé.");
  }
});

Deno.test("isole strictement les espaces de travail", () => {
  const result = consolidateControlFindings("workspace-001", [
    base,
    { ...base, finding_id: "other-workspace", workspace_id: "workspace-002" },
  ]);
  if (result.findings.length !== 1 ||
      !result.issues.some((issue) => issue.code === "WORKSPACE_MISMATCH")) {
    throw new Error("Un constat d'un autre workspace a été accepté.");
  }
});

Deno.test("rejette les entrées invalides sans exposer leur contenu", () => {
  const result = consolidateControlFindings("workspace-001", [null, { ...base, severity: "urgent" }]);
  if (result.findings.length !== 0 || result.issues.length !== 2) {
    throw new Error("Les entrées invalides ne sont pas correctement rejetées.");
  }
});

Deno.test("ordonne les constats par gravité puis date", () => {
  const result = consolidateControlFindings("workspace-001", [
    { ...base, finding_id: "low", severity: "low" },
    { ...base, finding_id: "critical-old", severity: "critical", detected_at: "2026-12-20T10:00:00.000Z" },
    { ...base, finding_id: "critical-new", severity: "critical", detected_at: "2026-12-23T10:00:00.000Z" },
  ]);
  if (result.findings[0].finding_id !== "critical-new" ||
      result.findings[1].finding_id !== "critical-old" ||
      result.findings[2].finding_id !== "low") {
    throw new Error("L'ordre déterministe est incorrect.");
  }
});

Deno.test("retourne un résultat vide et stable sans entrée", () => {
  const result = consolidateControlFindings("workspace-001", []);
  if (result.metrics.total !== 0 || result.findings.length !== 0 || result.issues.length !== 0) {
    throw new Error("Le cas vide est incorrect.");
  }
});
