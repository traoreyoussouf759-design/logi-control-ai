// LogiControl AI — contrat d'audit minimal pour les actions des agents délégués.
// Ce module prépare la structure des événements sans écrire dans une base de données.

export const AGENT_AUDIT_EVENTS = [
  "proposed",
  "approval_requested",
  "approved",
  "refused",
  "executed",
  "failed",
  "revoked",
] as const;

export type AgentAuditEventType = (typeof AGENT_AUDIT_EVENTS)[number];

export interface AgentAuditEvent {
  event_type: AgentAuditEventType;
  workspace_id: string;
  agent_id: string;
  connector_id: string;
  action_id: string;
  occurred_at: string;
  actor_type: "user" | "agent" | "system";
  decision: "allow" | "approval_required" | "deny" | "success" | "error";
  reason_code: string;
  metadata?: Record<string, unknown>;
}

const SENSITIVE_KEY_PATTERN =
  /(password|passwd|secret|token|authorization|credential|api.?key|private.?key|access.?key)/i;
const MAX_DEPTH = 4;
const MAX_OBJECT_KEYS = 30;
const MAX_ARRAY_ITEMS = 20;
const MAX_STRING_LENGTH = 500;

/**
 * Nettoie les métadonnées avant journalisation.
 * Les valeurs sensibles sont masquées par nom de propriété.
 * Ne jamais transmettre de corps de document, mot de passe ou jeton au journal.
 */
export function sanitizeAuditMetadata(
  input: Record<string, unknown>,
): Record<string, unknown> {
  const seen = new WeakSet<object>();

  function clean(value: unknown, depth: number): unknown {
    if (value === null || typeof value === "boolean" || typeof value === "number") {
      return typeof value === "number" && !Number.isFinite(value) ? null : value;
    }
    if (typeof value === "string") return value.slice(0, MAX_STRING_LENGTH);
    if (typeof value !== "object") return "[unsupported]";
    if (depth >= MAX_DEPTH || seen.has(value)) return "[omitted]";
    seen.add(value);

    if (Array.isArray(value)) {
      return value.slice(0, MAX_ARRAY_ITEMS).map((item) => clean(item, depth + 1));
    }

    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value).slice(0, MAX_OBJECT_KEYS)) {
      result[key.slice(0, 100)] = SENSITIVE_KEY_PATTERN.test(key)
        ? "[redacted]"
        : clean(nested, depth + 1);
    }
    return result;
  }

  const cleaned = clean(input, 0);
  return cleaned !== null && typeof cleaned === "object" && !Array.isArray(cleaned)
    ? cleaned as Record<string, unknown>
    : {};
}

/** Validation structurelle minimale avant remise à une couche de persistance. */
export function validateAgentAuditEvent(
  input: unknown,
): { ok: true; value: AgentAuditEvent } | { ok: false; errors: string[] } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: ["L'événement doit être un objet."] };
  }

  const value = input as Record<string, unknown>;
  const errors: string[] = [];
  const required = [
    "workspace_id",
    "agent_id",
    "connector_id",
    "action_id",
    "reason_code",
  ] as const;

  for (const key of required) {
    if (typeof value[key] !== "string" || !value[key].trim() || value[key].length > 160) {
      errors.push(`${key} est invalide.`);
    }
  }

  if (!(AGENT_AUDIT_EVENTS as readonly unknown[]).includes(value.event_type)) {
    errors.push("event_type est invalide.");
  }
  if (!["user", "agent", "system"].includes(String(value.actor_type))) {
    errors.push("actor_type est invalide.");
  }
  if (!["allow", "approval_required", "deny", "success", "error"].includes(String(value.decision))) {
    errors.push("decision est invalide.");
  }
  if (typeof value.occurred_at !== "string" ||
      !Number.isFinite(Date.parse(value.occurred_at))) {
    errors.push("occurred_at doit être une date valide.");
  }
  if (value.metadata !== undefined &&
      (typeof value.metadata !== "object" || value.metadata === null ||
        Array.isArray(value.metadata))) {
    errors.push("metadata doit être un objet.");
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      event_type: value.event_type as AgentAuditEventType,
      workspace_id: value.workspace_id as string,
      agent_id: value.agent_id as string,
      connector_id: value.connector_id as string,
      action_id: value.action_id as string,
      occurred_at: value.occurred_at as string,
      actor_type: value.actor_type as AgentAuditEvent["actor_type"],
      decision: value.decision as AgentAuditEvent["decision"],
      reason_code: value.reason_code as string,
      ...(value.metadata === undefined
        ? {}
        : { metadata: sanitizeAuditMetadata(value.metadata as Record<string, unknown>) }),
    },
  };
}
