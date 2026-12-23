import {
  evaluateAgentAction,
  type AgentDelegation,
  type ProposedAgentAction,
} from "./agent-authorization.ts";

const NOW = new Date("2026-12-23T12:00:00.000Z");

function delegation(overrides: Partial<AgentDelegation> = {}): AgentDelegation {
  return {
    workspace_id: "workspace-a",
    agent_id: "agent-logistics",
    connector_id: "internal-logistics",
    status: "active",
    scopes: ["deliveries.read", "deliveries.update_status"],
    resource_ids: ["delivery-123"],
    autonomy_level: 3,
    expires_at: "2026-12-24T12:00:00.000Z",
    max_actions: 20,
    actions_used: 2,
    ...overrides,
  };
}

function action(overrides: Partial<ProposedAgentAction> = {}): ProposedAgentAction {
  return {
    workspace_id: "workspace-a",
    agent_id: "agent-logistics",
    connector_id: "internal-logistics",
    scope: "deliveries.read",
    resource_id: "delivery-123",
    operation: "read",
    risk: "low",
    ...overrides,
  };
}

function expectDecision(
  actual: ReturnType<typeof evaluateAgentAction>,
  expected: "allow" | "approval_required" | "deny",
): void {
  if (actual.decision !== expected) {
    throw new Error(`Attendu ${expected}, reçu ${actual.decision}: ${actual.reason}`);
  }
}

Deno.test("autorise une lecture dans le périmètre accordé", () => {
  expectDecision(evaluateAgentAction(delegation(), action(), NOW), "allow");
});

Deno.test("refuse une délégation révoquée ou suspendue", () => {
  expectDecision(
    evaluateAgentAction(delegation({ status: "revoked" }), action(), NOW),
    "deny",
  );
});

Deno.test("refuse une délégation expirée", () => {
  expectDecision(
    evaluateAgentAction(
      delegation({ expires_at: "2026-12-23T11:59:59.000Z" }),
      action(),
      NOW,
    ),
    "deny",
  );
});

Deno.test("refuse un accès entre deux workspaces", () => {
  expectDecision(
    evaluateAgentAction(delegation(), action({ workspace_id: "workspace-b" }), NOW),
    "deny",
  );
});

Deno.test("refuse un scope non accordé", () => {
  expectDecision(
    evaluateAgentAction(delegation(), action({ scope: "payments.execute" }), NOW),
    "deny",
  );
});

Deno.test("refuse une ressource hors périmètre", () => {
  expectDecision(
    evaluateAgentAction(delegation(), action({ resource_id: "delivery-other" }), NOW),
    "deny",
  );
});

Deno.test("le mode lecture seule refuse une modification", () => {
  expectDecision(
    evaluateAgentAction(
      delegation({ autonomy_level: 1 }),
      action({ scope: "deliveries.update_status", operation: "write" }),
      NOW,
    ),
    "deny",
  );
});

Deno.test("le mode préparation demande une approbation pour une modification", () => {
  expectDecision(
    evaluateAgentAction(
      delegation({ autonomy_level: 2 }),
      action({ scope: "deliveries.update_status", operation: "write" }),
      NOW,
    ),
    "approval_required",
  );
});

Deno.test("une action sensible exige toujours une approbation", () => {
  expectDecision(
    evaluateAgentAction(
      delegation({ autonomy_level: 3 }),
      action({ scope: "deliveries.update_status", operation: "write", risk: "sensitive" }),
      NOW,
    ),
    "approval_required",
  );
});

Deno.test("refuse quand le quota d'actions est atteint", () => {
  expectDecision(
    evaluateAgentAction(delegation({ actions_used: 20 }), action(), NOW),
    "deny",
  );
});

Deno.test("refuse un montant sans plafond explicitement défini", () => {
  expectDecision(
    evaluateAgentAction(delegation(), action({ amount: 1000 }), NOW),
    "deny",
  );
});

Deno.test("refuse un montant supérieur au plafond", () => {
  expectDecision(
    evaluateAgentAction(
      delegation({ max_amount: 500 }),
      action({ amount: 1000 }),
      NOW,
    ),
    "deny",
  );
});
