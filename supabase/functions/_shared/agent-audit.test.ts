import {
  sanitizeAuditMetadata,
  validateAgentAuditEvent,
} from "./agent-audit.ts";

Deno.test("masque les clés sensibles dans les métadonnées d'audit", () => {
  const result = sanitizeAuditMetadata({
    connector: "gmail",
    access_token: "do-not-log",
    nested: { api_key: "also-secret", count: 2 },
  });
  if (result.access_token !== "[redacted]") throw new Error("Jeton non masqué.");
  const nested = result.nested as Record<string, unknown>;
  if (nested.api_key !== "[redacted]") throw new Error("Clé imbriquée non masquée.");
});

Deno.test("borne les chaînes et les collections du journal", () => {
  const result = sanitizeAuditMetadata({
    message: "x".repeat(800),
    items: Array.from({ length: 30 }, (_, index) => index),
  });
  if ((result.message as string).length !== 500) throw new Error("Chaîne non limitée.");
  if ((result.items as unknown[]).length !== 20) throw new Error("Tableau non limité.");
});

Deno.test("valide et nettoie un événement d'audit", () => {
  const result = validateAgentAuditEvent({
    event_type: "approval_requested",
    workspace_id: "workspace-a",
    agent_id: "agent-a",
    connector_id: "connector-a",
    action_id: "action-a",
    occurred_at: "2026-12-23T12:00:00.000Z",
    actor_type: "agent",
    decision: "approval_required",
    reason_code: "sensitive_action",
    metadata: { password: "hidden", field_count: 4 },
  });
  if (!result.ok) throw new Error(result.errors.join(" "));
  if (result.value.metadata?.password !== "[redacted]") {
    throw new Error("La donnée sensible doit être masquée.");
  }
});

Deno.test("refuse un événement sans identifiants obligatoires", () => {
  const result = validateAgentAuditEvent({ event_type: "executed" });
  if (result.ok) throw new Error("Un événement incomplet doit être refusé.");
});
