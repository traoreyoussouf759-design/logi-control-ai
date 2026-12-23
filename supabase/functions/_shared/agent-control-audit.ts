// LogiControl AI — transforme une décision d'autorisation d'agent en constat d'audit.
import type { ControlFinding } from "./control-audit.ts";
import {
  evaluateAgentAction,
  type AgentDelegation,
  type ProposedAgentAction,
  type PolicyDecision,
} from "./agent-authorization.ts";

export interface AuditedAgentAction {
  action_id: string;
  attempted_at: string;
  delegation: AgentDelegation;
  action: ProposedAgentAction;
}

/**
 * Évalue une action avec le moteur d'autorisation existant et produit un constat
 * explicable si elle est refusée ou nécessite une approbation humaine.
 * La fonction ne lance jamais l'action et ne remplace pas la validation serveur.
 */
export function evaluateAgentActionForAudit(
  input: AuditedAgentAction,
  now = new Date(),
): { decision: PolicyDecision; finding: ControlFinding | null } {
  const decision = evaluateAgentAction(input.delegation, input.action, now);
  if (decision.decision === "allow") return { decision, finding: null };

  const approval = decision.decision === "approval_required";
  const finding: ControlFinding = {
    finding_id: `agent-action-control:${input.action_id}`,
    workspace_id: input.action.workspace_id,
    domain: "agents",
    rule_id: approval ? "AGENT_ACTION_REQUIRES_HUMAN_APPROVAL" : "AGENT_ACTION_DENIED_BY_POLICY",
    title: approval ? "Action d'agent en attente d'approbation" : "Action d'agent refusée par la politique",
    description: decision.reason,
    severity: approval ? "medium" : "high",
    status: "open",
    detected_at: input.attempted_at,
    detected_by: "rule_engine",
    confidence: 1,
    evidence: [{
      source_type: "system_event",
      source_id: input.action_id,
      field: "authorization_decision",
      observed_value: decision.decision,
      expected_value: "allow uniquement dans les limites de la délégation",
      explanation: decision.reason,
    }],
  };
  return { decision, finding };
}
