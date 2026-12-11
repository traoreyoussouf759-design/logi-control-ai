// LogiControl AI — deterministic cross-document checks
// Deploy with Supabase CLI. Uses the caller's JWT and RLS; never uses service_role.
// POST { "workspace_id": "<uuid>", "document_ids": ["<uuid>", "..."] }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const FIELDS = [
  { key: "shipment_reference", label: "Référence d'expédition", group: "identity" },
  { key: "transport_reference", label: "Référence de transport", group: "identity" },
  { key: "document_number", label: "Numéro de document", group: "identity" },
  { key: "currency", label: "Devise", group: "money" },
  { key: "declared_total", label: "Montant total déclaré", group: "money" },
  { key: "gross_weight", label: "Poids brut", group: "quantity" },
  { key: "net_weight", label: "Poids net", group: "quantity" },
  { key: "package_count", label: "Nombre de colis", group: "quantity" },
  { key: "quantity", label: "Quantité", group: "quantity" },
  { key: "consignee", label: "Destinataire", group: "party" },
  { key: "shipper", label: "Expéditeur", group: "party" },
  { key: "origin", label: "Origine", group: "route" },
  { key: "destination", label: "Destination", group: "route" },
  { key: "vehicle_registration", label: "Immatriculation", group: "vehicle" },
] as const;

function canonical(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : null;
  return String(value).normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");
}

function display(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Connexion requise." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return json({ error: "Configuration serveur incomplète." }, 500);

  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return json({ error: "Session invalide." }, 401);

  let input: { workspace_id?: string; document_ids?: string[] };
  try { input = await req.json(); } catch { return json({ error: "JSON invalide." }, 400); }

  const workspaceId = input.workspace_id;
  const ids = input.document_ids;
  if (!workspaceId || !Array.isArray(ids) || ids.length < 2 || ids.length > 20 ||
      ids.some((id) => typeof id !== "string") || new Set(ids).size !== ids.length) {
    return json({ error: "Fournissez un espace et entre 2 et 20 documents distincts." }, 400);
  }

  // RLS on workspace_members and documents verifies that the caller belongs to the workspace.
  const { data: membership, error: membershipError } = await supabase
    .from("workspace_members").select("role")
    .eq("workspace_id", workspaceId).eq("user_id", authData.user.id).maybeSingle();
  if (membershipError || !membership) return json({ error: "Accès à cet espace refusé." }, 403);

  const { data: docs, error: docsError } = await supabase
    .from("logistics_documents")
    .select("id, workspace_id, document_type, original_filename, extracted_fields, extraction_status")
    .eq("workspace_id", workspaceId).in("id", ids);
  if (docsError) return json({ error: "Impossible de lire les documents autorisés." }, 400);
  if (!docs || docs.length !== ids.length) return json({ error: "Un document est introuvable ou inaccessible." }, 404);

  const findings: Array<Record<string, unknown>> = [];
  const now = new Date().toISOString();

  for (const field of FIELDS) {
    const values = docs.map((doc) => ({
      doc,
      raw: field.key === "shipment_reference" ? doc.extracted_fields?.shipment_reference :
           field.key === "transport_reference" ? doc.extracted_fields?.transport_reference :
           field.key === "document_number" ? doc.document_number :
           field.key === "currency" ? doc.currency ?? doc.extracted_fields?.currency :
           field.key === "declared_total" ? doc.declared_total ?? doc.extracted_fields?.declared_total :
           doc.extracted_fields?.[field.key],
    })).filter((x) => canonical(x.raw) !== null);

    const distinct = new Set(values.map((x) => canonical(x.raw)));
    if (distinct.size > 1 && values.length > 1) {
      for (const item of values) {
        const otherValues = values.filter((x) => x.doc.id !== item.doc.id);
        findings.push({
          workspace_id: workspaceId,
          document_id: item.doc.id,
          finding_code: "CROSS_DOCUMENT_MISMATCH",
          severity: field.group === "identity" || field.group === "money" ? "high" : "warning",
          field_name: field.key,
          observed_value: display(item.raw),
          expected_value: otherValues.map((x) => `${x.doc.original_filename}: ${display(x.raw)}`).join(" | "),
          evidence: `Comparaison de ${field.label} entre ${docs.length} documents du même dossier.`,
          explanation: `La valeur de « ${field.label} » diffère entre les documents sélectionnés. Cette différence peut être justifiée selon le type de document ; elle doit être vérifiée.`,
          recommendation: "Comparer les pièces originales et confirmer ou corriger la valeur avec un responsable.",
          confidence: 1,
          status: "open",
        });
      }
    }
  }

  // Duplicate document number within the selected shipment pack.
  const numberGroups = new Map<string, typeof docs>();
  for (const doc of docs) {
    const number = canonical(doc.document_number);
    if (!number) continue;
    numberGroups.set(number, [...(numberGroups.get(number) ?? []), doc]);
  }
  for (const [number, group] of numberGroups) {
    if (group.length > 1) for (const doc of group) findings.push({
      workspace_id: workspaceId, document_id: doc.id,
      finding_code: "POSSIBLE_DUPLICATE_DOCUMENT_NUMBER", severity: "warning",
      field_name: "document_number", observed_value: number,
      expected_value: "Numéro unique (à confirmer selon le type de pièce)",
      evidence: group.map((d) => d.original_filename).join(" | "),
      explanation: "Plusieurs documents sélectionnés portent le même numéro. Il peut s'agir d'un doublon ou d'une référence commune légitime.",
      recommendation: "Vérifier le type, l'émetteur et l'original de chaque pièce.",
      confidence: 1, status: "open",
    });
  }

  const perDocument: Array<{ document_id: string; check_id: string; findings: number }> = [];
  for (const doc of docs) {
    const { data: check, error: checkError } = await supabase
      .from("document_checks")
      .insert({
        workspace_id: workspaceId, document_id: doc.id,
        check_type: "cross_document_comparison",
        status: "completed", engine_version: "rules-0.1.0",
        summary: "Comparaison déterministe des champs déjà extraits. Une revue humaine reste nécessaire.",
        checked_by: authData.user.id, completed_at: now,
      }).select("id").single();
    if (checkError || !check) return json({ error: "Échec de l'enregistrement du contrôle." }, 400);

    const rows = findings.filter((f) => f.document_id === doc.id)
      .map((f) => ({ ...f, check_id: check.id }));
    if (rows.length) {
      const { error: insertError } = await supabase.from("document_findings").insert(rows);
      if (insertError) return json({ error: "Échec de l'enregistrement des anomalies." }, 400);
    }
    perDocument.push({ document_id: doc.id, check_id: check.id, findings: rows.length });
  }

  return json({
    status: findings.length ? "needs_human_review" : "no_mismatch_detected",
    documents_checked: docs.length,
    findings_created: findings.length,
    results: perDocument,
    note: "Ce moteur compare uniquement les champs déjà extraits. Il ne lit pas les fichiers et ne certifie pas leur authenticité.",
  });
});
