// LogiControl AI — contrôle pur des délégations d'agents IA.
// Aucun accès réseau, stockage, base de données ou secret dans ce module.

export type AutonomyLevel = 1 | 2 | 3;
export type DelegationStatus =
  | "pending"
  | "active"
  | "suspended"
  | "expired"
  | "revoked";
export type ActionOperation = "read" | "write";
export type ActionRisk = "low" | "sensitive";

export interface AgentDelegation {
  workspace_id: string;
  agent_id: string;
  connector_id: string;
  status: DelegationStatus;
  scopes: string[];
  resource_ids: string[];
  autonomy_level: AutonomyLevel;
  expires_at: string;
  max_actions: number;
  actions_used: number;
  max_amount?: number | null;
}

export interface ProposedAgentAction {
  workspace_id: string;
  agent_id: string;
  connector_id: string;
  scope: string;
  resource_id: string;
  operation: ActionOperation;
  risk: ActionRisk;
  amount?: number | null;
}

export type PolicyDecision =
  | { decision: "allow"; reason: string }
  | { decision: "approval_required"; reason: string }
  | { decision: "deny"; reason: string };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Décide si une action peut être exécutée, doit être approuvée ou doit être refusée.
 * Les métadonnées de risque et l'identité de l'action doivent provenir du serveur,
 * jamais d'une instruction libre fournie par le modèle IA.
 */
export function evaluateAgentAction(
  delegation: AgentDelegation,
  action: ProposedAgentAction,
  now = new Date(),
): PolicyDecision {
  if (!isNonEmptyString(delegation.workspace_id) ||
      !isNonEmptyString(delegation.agent_id) ||
      !isNonEmptyString(delegation.connector_id) ||
      !isNonEmptyString(action.workspace_id) ||
      !isNonEmptyString(action.agent_id) ||
      !isNonEmptyString(action.connector_id) ||
      !isNonEmptyString(action.scope) ||
      !isNonEmptyString(action.resource_id)) {
    return { decision: "deny", reason: "Identifiants ou périmètre incomplets." };
  }

  if (delegation.status !== "active") {
    return { decision: "deny", reason: "La délégation n'est pas active." };
  }

  const expiry = Date.parse(delegation.expires_at);
  if (!Number.isFinite(expiry) || expiry <= now.getTime()) {
    return { decision: "deny", reason: "La délégation est expirée ou sa date est invalide." };
  }

  if (delegation.workspace_id !== action.workspace_id ||
      delegation.agent_id !== action.agent_id ||
      delegation.connector_id !== action.connector_id) {
    return { decision: "deny", reason: "L'action ne correspond pas à cette délégation." };
  }

  if (!Array.isArray(delegation.scopes) ||
      !delegation.scopes.includes(action.scope)) {
    return { decision: "deny", reason: "Permission non accordée." };
  }

  if (!Array.isArray(delegation.resource_ids) ||
      !delegation.resource_ids.includes(action.resource_id)) {
    return { decision: "deny", reason: "Ressource hors du périmètre autorisé." };
  }

  if (!Number.isInteger(delegation.max_actions) || delegation.max_actions < 1 ||
      !Number.isInteger(delegation.actions_used) || delegation.actions_used < 0 ||
      delegation.actions_used >= delegation.max_actions) {
    return { decision: "deny", reason: "Limite d'utilisation atteinte ou invalide." };
  }

  if (action.operation !== "read" && action.operation !== "write") {
    return { decision: "deny", reason: "Type d'opération invalide." };
  }

  if (action.risk !== "low" && action.risk !== "sensitive") {
    return { decision: "deny", reason: "Niveau de risque invalide." };
  }

  if (action.amount !== undefined && action.amount !== null) {
    if (!Number.isFinite(action.amount) || action.amount < 0) {
      return { decision: "deny", reason: "Montant invalide." };
    }
    if (delegation.max_amount === undefined || delegation.max_amount === null ||
        !Number.isFinite(delegation.max_amount) ||
        delegation.max_amount < 0 ||
        action.amount > delegation.max_amount) {
      return { decision: "deny", reason: "Plafond de montant absent ou dépassé." };
    }
  }

  if (delegation.autonomy_level !== 1 &&
      delegation.autonomy_level !== 2 &&
      delegation.autonomy_level !== 3) {
    return { decision: "deny", reason: "Niveau d'autonomie invalide." };
  }

  if (action.risk === "sensitive") {
    return {
      decision: "approval_required",
      reason: "Une action sensible exige une validation humaine.",
    };
  }

  if (action.operation === "read") {
    return { decision: "allow", reason: "Lecture autorisée dans le périmètre accordé." };
  }

  if (delegation.autonomy_level === 1) {
    return { decision: "deny", reason: "Le mode lecture seule interdit toute modification." };
  }

  if (delegation.autonomy_level === 2) {
    return {
      decision: "approval_required",
      reason: "Le mode préparation exige une confirmation avant toute modification.",
    };
  }

  return {
    decision: "allow",
    reason: "Modification non sensible autorisée par la délégation limitée.",
  };
}
