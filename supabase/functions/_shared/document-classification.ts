// LogiControl AI — classification documentaire déterministe (sans OCR externe).
// Les indices sont des suggestions : ils ne prouvent jamais le type juridique du document.

export const DOCUMENT_TYPES = [
  "commercial_invoice",
  "transport_invoice",
  "bill_of_lading",
  "sea_waybill",
  "packing_list",
  "delivery_note",
  "proof_of_delivery",
  "road_waybill",
  "cmr",
  "customs_declaration",
  "transit_document",
  "certificate_of_origin",
  "purchase_order",
  "booking_confirmation",
  "cargo_manifest",
  "loading_order",
  "unloading_report",
  "warehouse_receipt",
  "warehouse_issue",
  "stock_report",
  "payment_receipt",
  "expense_receipt",
  "vehicle_registration",
  "vehicle_insurance",
  "technical_inspection",
  "driver_license",
  "permit",
  "contract",
  "other",
  "unknown",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export interface ClassificationInput {
  filename?: string | null;
  text_excerpt?: string | null;
}

export interface ClassificationResult {
  suggested_type: DocumentType;
  confidence: number;
  needs_human_review: boolean;
  signals: string[];
  alternatives: Array<{ document_type: DocumentType; score: number }>;
}

const RULES: Array<{ type: DocumentType; patterns: RegExp[]; weight: number }> = [
  { type: "bill_of_lading", patterns: [/\bBILL\s+OF\s+LADING\b/i, /\bB\s*\/\s*L\b/i, /\bCONNAISSEMENT\b/i], weight: 3 },
  { type: "sea_waybill", patterns: [/\bSEA\s+WAYBILL\b/i, /\bLETTRE\s+DE\s+TRANSPORT\s+MARITIME\b/i], weight: 3 },
  { type: "packing_list", patterns: [/\bPACKING\s+LIST\b/i, /\bLISTE\s+DE\s+COLISAGE\b/i, /\bCOLISAGE\b/i], weight: 3 },
  { type: "commercial_invoice", patterns: [/\bCOMMERCIAL\s+INVOICE\b/i, /\bFACTURE\s+COMMERCIALE\b/i], weight: 3 },
  { type: "transport_invoice", patterns: [/\bTRANSPORT\s+INVOICE\b/i, /\bFACTURE\s+DE\s+TRANSPORT\b/i, /\bFRAIS\s+DE\s+TRANSPORT\b/i], weight: 3 },
  { type: "customs_declaration", patterns: [/\bCUSTOMS\s+DECLARATION\b/i, /\bDECLARATION\s+EN\s+DOUANE\b/i, /\bDECLARATION\s+DOUANIERE\b/i], weight: 3 },
  { type: "transit_document", patterns: [/\bDOCUMENT\s+DE\s+TRANSIT\b/i, /\bT1\b/i, /\bTIR\b/i], weight: 2 },
  { type: "certificate_of_origin", patterns: [/\bCERTIFICATE\s+OF\s+ORIGIN\b/i, /\bCERTIFICAT\s+D['’]?ORIGINE\b/i], weight: 3 },
  { type: "purchase_order", patterns: [/\bPURCHASE\s+ORDER\b/i, /\bBON\s+DE\s+COMMANDE\b/i, /\bORDER\s+NO\b/i], weight: 3 },
  { type: "booking_confirmation", patterns: [/\bBOOKING\s+CONFIRMATION\b/i, /\bCONFIRMATION\s+DE\s+RESERVATION\b/i], weight: 3 },
  { type: "cargo_manifest", patterns: [/\bCARGO\s+MANIFEST\b/i, /\bMANIFESTE\s+DE\s+CARGAISON\b/i], weight: 3 },
  { type: "proof_of_delivery", patterns: [/\bPROOF\s+OF\s+DELIVERY\b/i, /\bPOD\b/i, /\bPREUVE\s+DE\s+LIVRAISON\b/i], weight: 3 },
  { type: "delivery_note", patterns: [/\bDELIVERY\s+NOTE\b/i, /\bBON\s+DE\s+LIVRAISON\b/i], weight: 3 },
  { type: "road_waybill", patterns: [/\bROAD\s+WAYBILL\b/i, /\bLETTRE\s+DE\s+VOITURE\b/i], weight: 3 },
  { type: "cmr", patterns: [/\bCMR\b/i, /\bCONVENTION\s+CMR\b/i], weight: 3 },
  { type: "loading_order", patterns: [/\bLOADING\s+ORDER\b/i, /\bORDRE\s+DE\s+CHARGEMENT\b/i], weight: 3 },
  { type: "unloading_report", patterns: [/\bUNLOADING\s+REPORT\b/i, /\bRAPPORT\s+DE\s+DECHARGEMENT\b/i], weight: 3 },
  { type: "warehouse_receipt", patterns: [/\bWAREHOUSE\s+RECEIPT\b/i, /\bBON\s+DE\s+RECEPTION\b/i], weight: 3 },
  { type: "warehouse_issue", patterns: [/\bWAREHOUSE\s+ISSUE\b/i, /\bBON\s+DE\s+SORTIE\b/i], weight: 3 },
  { type: "stock_report", patterns: [/\bSTOCK\s+REPORT\b/i, /\bETAT\s+DE\s+STOCK\b/i, /\bINVENTAIRE\b/i], weight: 3 },
  { type: "payment_receipt", patterns: [/\bPAYMENT\s+RECEIPT\b/i, /\bRECU\s+DE\s+PAIEMENT\b/i, /\bQUITTANCE\b/i], weight: 3 },
  { type: "expense_receipt", patterns: [/\bEXPENSE\s+RECEIPT\b/i, /\bJUSTIFICATIF\s+DE\s+DEPENSE\b/i, /\bTICKET\s+DE\s+CAISSE\b/i], weight: 3 },
  { type: "vehicle_registration", patterns: [/\bVEHICLE\s+REGISTRATION\b/i, /\bCARTE\s+GRISE\b/i, /\bCERTIFICAT\s+D['’]?IMMATRICULATION\b/i], weight: 3 },
  { type: "vehicle_insurance", patterns: [/\bVEHICLE\s+INSURANCE\b/i, /\bASSURANCE\s+VEHICULE\b/i, /\bCARTE\s+BRUNE\b/i], weight: 3 },
  { type: "technical_inspection", patterns: [/\bTECHNICAL\s+INSPECTION\b/i, /\bVISITE\s+TECHNIQUE\b/i], weight: 3 },
  { type: "driver_license", patterns: [/\bDRIVER'?S?\s+LICENSE\b/i, /\bPERMIS\s+DE\s+CONDUIRE\b/i], weight: 3 },
  { type: "permit", patterns: [/\bPERMIT\b/i, /\bAUTORISATION\b/i, /\bAGREMENT\b/i], weight: 1 },
  { type: "contract", patterns: [/\bCONTRACT\b/i, /\bCONTRAT\b/i], weight: 2 },
];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, " ")
    .replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

export function classifyDocument(input: ClassificationInput): ClassificationResult {
  const filename = typeof input.filename === "string" ? normalize(input.filename) : "";
  const excerpt = typeof input.text_excerpt === "string"
    ? normalize(input.text_excerpt.slice(0, 20_000))
    : "";
  const combined = `${filename} ${excerpt}`.trim();

  if (!combined) {
    return {
      suggested_type: "unknown",
      confidence: 0,
      needs_human_review: true,
      signals: [],
      alternatives: [],
    };
  }

  const scored = RULES.map((rule) => {
    const signals: string[] = [];
    let score = 0;
    for (const pattern of rule.patterns) {
      if (pattern.test(excerpt)) {
        score += rule.weight;
        signals.push(`Texte : ${pattern.source}`);
      } else if (pattern.test(filename)) {
        score += 1;
        signals.push(`Nom du fichier : ${pattern.source}`);
      }
    }
    return { type: rule.type, score, signals };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.type.localeCompare(b.type));

  if (scored.length === 0) {
    return {
      suggested_type: "unknown",
      confidence: 0,
      needs_human_review: true,
      signals: [],
      alternatives: [],
    };
  }

  const best = scored[0];
  const second = scored[1];
  const margin = best.score - (second?.score ?? 0);
  const confidence = Math.min(
    0.98,
    0.5 + Math.min(0.4, best.score * 0.1) + Math.min(0.08, Math.max(0, margin) * 0.04),
  );
  const ambiguous = second !== undefined && best.score === second.score;
  const needsHumanReview = confidence < 0.75 || ambiguous || excerpt.length === 0;

  return {
    suggested_type: needsHumanReview ? "unknown" : best.type,
    confidence: Number(confidence.toFixed(3)),
    needs_human_review: needsHumanReview,
    signals: best.signals,
    alternatives: scored.slice(0, 3).map(({ type, score }) => ({
      document_type: type,
      score,
    })),
  };
}
