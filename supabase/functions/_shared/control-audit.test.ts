import {
  summarizeFindings,
  transitionFinding,
  validateFindingInput,
  type ControlFinding,
} from "./control-audit.ts";

const sample: ControlFinding = {
  finding_id: "finding-001",
  workspace_id: "workspace-001",
  domain: "operations",
  rule_id: "duplicate-truck-loading-date",
  title: "Immatriculation répétée le même jour",
  description: "Deux opérations semblent utiliser le même véhicule à la même date.",
  severity: "high",
  status: "open",
  detected_at: "2026-12-23T10:00:00.000Z",
  detected_by: "rule_engine",
  confidence: 1,
  evidence: [{
    source_type: "operation",
    source_id: "operation-123",
    field: "vehicle_registration",
    observed_value: "CI-123-AB",
    explanation: "L'immatriculation apparaît dans deux opérations du même jour.",
  }],
};

Deno.test("valide un constat traçable avec preuve", () => {
  const result = validateFindingInput(sample);
  if (!result.ok) throw new Error(result.errors.join(" "));
});

Deno.test("refuse un constat sans espace de travail", () => {
  const result = validateFindingInput({ ...sample, workspace_id: "" });
  if (result.ok) throw new Error("Un constat sans workspace doit être refusé.");
});

Deno.test("exige une justification pour clôturer un constat", () => {
  const result = transitionFinding(sample, "resolved");
  if (result.ok) throw new Error("La clôture sans note doit être refusée.");
});

Deno.test("permet la clôture justifiée puis la réouverture", () => {
  const closed = transitionFinding(
    sample, "resolved", "Vérification effectuée par le responsable.",
    new Date("2026-12-23T11:00:00.000Z"),
  );
  if (!closed.ok) throw new Error(closed.reason);
  const reopened = transitionFinding(closed.value, "reopened");
  if (!reopened.ok || reopened.value.status !== "reopened") {
    throw new Error("La réouverture n'a pas fonctionné.");
  }
});

Deno.test("refuse un faux positif sans justification", () => {
  const result = transitionFinding(sample, "false_positive");
  if (result.ok) throw new Error("Un faux positif doit être justifié.");
});

Deno.test("calcule les indicateurs de contrôle", () => {
  const summary = summarizeFindings([
    sample,
    { ...sample, finding_id: "finding-002", status: "resolved" },
    { ...sample, finding_id: "finding-003", status: "under_review", severity: "critical" },
  ]);
  if (summary.total !== 3 || summary.open !== 1 ||
      summary.resolved !== 1 || summary.high_or_critical !== 2) {
    throw new Error("Le résumé des constats est incorrect.");
  }
});
