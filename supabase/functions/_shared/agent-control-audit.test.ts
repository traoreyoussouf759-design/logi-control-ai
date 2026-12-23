import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { evaluateAgentActionForAudit } from "./agent-control-audit.ts";

const delegation = {
  workspace_id: "w1", agent_id: "a1", connector_id: "c1", status: "active" as const,
  scopes: ["orders.read", "orders.write"], resource_ids: ["order-1"],
  autonomy_level: 2 as const, expires_at: "2027-01-01T00:00:00.000Z",
  max_actions: 10, actions_used: 1,
};
const action = {
  workspace_id: "w1", agent_id: "a1", connector_id: "c1",
  scope: "orders.write", resource_id: "order-1",
  operation: "write" as const, risk: "low" as const,
};

Deno.test("transforme une action en attente de confirmation en constat", () => {
  const result = evaluateAgentActionForAudit({
    action_id: "action-1", attempted_at: "2026-12-23T10:00:00.000Z",
    delegation, action,
  }, new Date("2026-12-23T10:00:00.000Z"));
  assertEquals(result.decision.decision, "approval_required");
  assertEquals(result.finding?.rule_id, "AGENT_ACTION_REQUIRES_HUMAN_APPROVAL");
});

Deno.test("transforme une permission refusée en constat", () => {
  const result = evaluateAgentActionForAudit({
    action_id: "action-2", attempted_at: "2026-12-23T10:00:00.000Z",
    delegation, action: { ...action, scope: "payments.write" },
  }, new Date("2026-12-23T10:00:00.000Z"));
  assertEquals(result.decision.decision, "deny");
  assertEquals(result.finding?.rule_id, "AGENT_ACTION_DENIED_BY_POLICY");
});

Deno.test("ne crée pas d'alerte pour une lecture autorisée", () => {
  const result = evaluateAgentActionForAudit({
    action_id: "action-3", attempted_at: "2026-12-23T10:00:00.000Z",
    delegation, action: { ...action, scope: "orders.read", operation: "read" },
  }, new Date("2026-12-23T10:00:00.000Z"));
  assertEquals(result.decision.decision, "allow");
  assertEquals(result.finding, null);
});
