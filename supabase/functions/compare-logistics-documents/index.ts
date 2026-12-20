// LogiControl AI — deterministic cross-document checks
// Compares only fields that are meaningful for the selected document types.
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

type DocumentRow = {
  id: string;
  workspace_id: string;
  document_type: string;
  original_filename: string;
  document_number: string | null;
  issuer: string | null;
  recipient: string | null;
  shipment_reference: string | null;
  transport_reference: string | null;
  currency: string | null;
  declared_total: number | string | null;
  extracted_fields: Record<string, unknown> | null;
};

type FieldRule = {
  key: string;
  label: string;
  group: "identity" | "money" | "quantity" | "party" | "route" | "vehicle";
  comparableTypes: readonly string[];
};

const ALL_SHIPMENT_DOCS = [
  "commercial_invoice", "transport_invoice", "bill_of_lading", "sea_waybill",
  "packing_list", "delivery_note", "proof_of_delivery", "road_waybill", "cmr",
  "customs_declaration", "transit_document", "certificate_of_origin",
  "purchase_order", "booking_confirmation", "cargo_manifest", "loading_order",
  "unloading_report", "warehouse_receipt", "warehouse_issue", "stock_report",
] as const;

const CARGO_DOCS = [
  "bill_of_lading", "sea_waybill", "packing_list", "customs_declaration",
  "cargo_manifest", "delivery_note", "proof_of_delivery", "transit_document",
] as const;

const FIELDS: readonly FieldRule[] = [
  { key: "shipment_reference", label: "Référence d'expédition", group: "identity", comparableTypes: ALL_SHIPMENT_DOCS },
  { key: "transport_reference", label: "Référence de transport", group: "identity", comparableTypes: [
    "bill_of_lading", "sea_waybill", "road_waybill", "cmr", "delivery_note",
    "proof_of_delivery", "booking_confirmation", "transit_document", "cargo_manifest",
  ] },
  // Amounts and currencies are compared only between documents of the same invoice type.
  { key: "currency", label: "Devise", group: "money", comparableTypes: ["commercial_invoice", "transport_invoice"] },
  { key: "declared_total", label: "Montant total déclaré", group: "money", comparableTypes: ["commercial_invoice", "transport_invoice"] },
  { key: "gross_weight", label: "Poids brut", group: "quantity", comparableTypes: CARGO_DOCS },
  { key: "net_weight", label: "Poids net", group: "quantity", comparableTypes: ["packing_list", "customs_declaration", "cargo_manifest"] },
  { key: "package_count", label: "Nombre de colis", group: "quantity", comparableTypes: CARGO_DOCS },
  { key: "quantity", label: "Quantité", group: "quantity", comparableTypes: ["packing_list", "customs_declaration", "cargo_manifest", "delivery_note", "proof_of_delivery"] },
  { key: "consignee", label: "Destinataire", group: "party", comparableTypes: ALL_SHIPMENT_DOCS },
  { key: "shipper", label: "Expéditeur", group: "party", comparableTypes: ALL_SHIPMENT_DOCS },
  { key: "origin", label: "Origine", group: "route", comparableTypes: ALL_SHIPMENT_DOCS },
  { key: "destination", label: "Destination", group: "route", comparableTypes: ALL_SHIPMENT_DOCS },
  { key: "vehicle_registration", label: "Immatriculation", group: "vehicle", comparableTypes: [
    "road_waybill", "cmr", "delivery_note", "proof_of_delivery", "loading_order", "unloading_report",
  ] },
];

function canonical(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : null;
  return String(value).normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");
}

function display(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function fieldValue(doc: DocumentRow, key: string): unknown {
  const extracted = doc.extracted_fields ?? {};
  switch (key) {
    case "shipment_reference": return doc.shipment_reference ?? extracted.shipment_reference;
    case "transport_reference": return doc.transport_reference ?? extracted.transport_reference;
    case "document_number": return doc.document_number;
    case "currency": return doc.currency ?? extracted.currency;
    case "declared_total": return doc.declared_total ?? extracted.declared_total;
    case "consignee": return extracted.consignee ?? doc.recipient;
    case "shipper": return extracted.shipper ?? doc.issuer;
    default: return extracted[key];
  }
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
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (typeof workspaceId !== "string" || !uuidPattern.test(workspaceId) ||
      !Array.isArray(ids) || ids.length < 2 || ids.length > 20 ||
      ids.some((id) => typeof id !== "string" || !uuidPattern.test(id)) ||
      new Set(ids).size !== ids.length) {
    return json({ error: "Fournissez un espace valide et entre 2 et 20 documents distincts." }, 400);
  }

  const { data: membership, error: membershipError } = await supabase
    .from("workspace_members").select("role")
    .eq("workspace_id", workspaceId).eq("user_id", authData.user.id).maybeSingle();
  if (membershipError || !membership) return json({ error: "Accès à cet espace refusé." }, 403);

  const { data: docs, error: docsError } = await supabase
    .from("logistics_documents")
    .select("id, workspace_id, document_type, original_filename, document_number, issuer, recipient, shipment_reference, transport_reference, currency, declared_total, extracted_fields, extraction_status")
    .eq("workspace_id", workspaceId).in("id", ids);
  if (docsError) return json({ error: "Impossible de lire les documents autorisés." }, 400);
  if (!docs || docs.length !== ids.length) return json({ error: "Un document est introuvable ou inaccessible." }, 404);

  const typedDocs = docs as DocumentRow[];
  const findings: Array<Record<string, unknown>> = [];

  for (const field of FIELDS) {
    const values = typedDocs
      .filter((doc) => field.comparableTypes.includes(doc.document_type))
      .map((doc) => ({ doc, raw: fieldValue(doc, field.key) }))
      .filter((item) => canonical(item.raw) !== null);

    // Invoice totals and currencies are meaningful only within the same invoice type.
    const comparisonGroups = field.group === "money"
      ? [...new Set(values.map((item) => item.doc.document_type))]
          .map((type) => values.filter((item) => item.doc.document_type === type))
      : [values];

    for (const group of comparisonGroups) {
      const distinct = new Set(group.map((item) => canonical(item.raw)));
      if (group.length < 2 || distinct.size < 2) continue;

      for (const item of group) {
        const otherValues = group.filter((other) => other.doc.id !== item.doc.id);
        findings.push({
          workspace_id: workspaceId,
          document_id: item.doc.id,
          finding_code: "CROSS_DOCUMENT_MISMATCH",
          severity: field.group === "identity" || field.group === "money" ? "high" : "warning",
          field_name: field.key,
          observed_value: display(item.raw),
          expected_value: otherValues.map((other) => `${other.doc.original_filename}: ${display(other.raw)}`).join(" | "),
          evidence: `Comparaison de ${field.label} entre documents de types compatibles.`,
          explanation: `La valeur de « ${field.label} » diffère entre des documents pour lesquels ce champ est comparable. Cette différence peut être justifiée ; elle doit être vérifiée.`,
          recommendation: "Comparer les pièces originales et confirmer ou corriger la valeur avec un responsable.",
          confidence: 1,
          status: "open",
        });
      }
    }
  }

  // A document number is a possible duplicate only within the same type and issuer.
  const numberGroups = new Map<string, DocumentRow[]>();
  for (const doc of typedDocs) {
    const number = canonical(doc.document_number);
    if (!number) continue;
    const key = [doc.document_type, canonical(doc.issuer) ?? "", number].join("::");
    numberGroups.set(key, [...(numberGroups.get(key) ?? []), doc]);
  }
  for (const [key, group] of numberGroups) {
    if (group.length < 2) continue;
    const number = key.split("::").at(-1) ?? "";
    for (const doc of group) findings.push({
      workspace_id: workspaceId,
      document_id: doc.id,
      finding_code: "POSSIBLE_DUPLICATE_DOCUMENT_NUMBER",
      severity: "warning",
      field_name: "document_number",
      observed_value: number,
      expected_value: "Numéro à vérifier pour ce type de pièce et cet émetteur",
      evidence: group.map((item) => item.original_filename).join(" | "),
      explanation: "Plusieurs pièces du même type et du même émetteur portent ce numéro. Il peut s'agir d'un doublon ou d'une copie légitime.",
      recommendation: "Vérifier les originaux, les dates et le contexte de l'expédition.",
      confidence: 1,
      status: "open",
    });
  }

  const now = new Date().toISOString();
  const perDocument: Array<{ document_id: string; check_id: string; findings: number }> = [];
  for (const doc of typedDocs) {
    const rowsForDocument = findings.filter((finding) => finding.document_id === doc.id);
    const { data: check, error: checkError } = await supabase
      .from("document_checks")
      .insert({
        workspace_id: workspaceId,
        document_id: doc.id,
        check_type: "cross_document_comparison",
        status: rowsForDocument.length ? "needs_human_review" : "completed",
        engine_version: "rules-0.2.0",
        summary: rowsForDocument.length
          ? "Écarts potentiels détectés sur des champs comparables. Revue humaine requise."
          : "Aucun écart détecté parmi les champs comparables renseignés.",
        checked_by: authData.user.id,
        completed_at: now,
      }).select("id").single();
    if (checkError || !check) return json({ error: "Échec de l'enregistrement du contrôle. Aucun résultat ne doit être considéré comme validé." }, 400);

    const rows = rowsForDocument.map((finding) => ({ ...finding, check_id: check.id }));
    if (rows.length) {
      const { error: insertError } = await supabase.from("document_findings").insert(rows);
      if (insertError) return json({ error: "Échec de l'enregistrement des anomalies. Le contrôle doit être relancé après vérification." }, 400);
    }
    perDocument.push({ document_id: doc.id, check_id: check.id, findings: rows.length });
  }

  return json({
    status: findings.length ? "needs_human_review" : "no_mismatch_detected",
    documents_checked: typedDocs.length,
    findings_created: findings.length,
    results: perDocument,
    note: "Comparaison limitée aux champs renseignés et compatibles avec les types de pièces sélectionnés. Le moteur ne lit pas les fichiers et ne certifie pas leur authenticité ni leur conformité douanière.",
  });
});
