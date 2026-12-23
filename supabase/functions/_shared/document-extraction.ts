// LogiControl AI — contrat neutre du résultat OCR
// Module pur : aucun accès réseau, fichier, base de données ou fournisseur externe.

export const EXTRACTION_REVIEW_STATUSES = [
  "pending",
  "confirmed",
  "corrected",
  "rejected",
] as const;

export type ExtractionReviewStatus =
  (typeof EXTRACTION_REVIEW_STATUSES)[number];

export interface ExtractedField {
  key: string;
  raw_value: string;
  normalized_value: string | number | boolean | null;
  page: number | null;
  evidence: string | null;
  confidence: number | null;
  review_status: ExtractionReviewStatus;
}

export interface ExtractionResult {
  schema_version: "1.0";
  document_type: string;
  fields: ExtractedField[];
  warnings: string[];
}

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,79}$/;
const MAX_RAW_VALUE_LENGTH = 4000;
const MAX_EVIDENCE_LENGTH = 1000;
const MAX_FIELDS = 500;
const MAX_WARNINGS = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReviewStatus(value: unknown): value is ExtractionReviewStatus {
  return typeof value === "string" &&
    (EXTRACTION_REVIEW_STATUSES as readonly string[]).includes(value);
}

/**
 * Valide la structure renvoyée par un adaptateur OCR.
 * Refuse les données ambiguës plutôt que de fabriquer une valeur.
 */
export function validateExtractionResult(
  input: unknown,
): { ok: true; value: ExtractionResult } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ["Le résultat doit être un objet."] };

  if (input.schema_version !== "1.0") errors.push("schema_version doit être 1.0.");
  if (typeof input.document_type !== "string" ||
      input.document_type.trim().length === 0 ||
      input.document_type.length > 80) {
    errors.push("document_type est invalide.");
  }

  if (!Array.isArray(input.fields) || input.fields.length > MAX_FIELDS) {
    errors.push(`fields doit être une liste de 0 à ${MAX_FIELDS} éléments.`);
  }

  if (!Array.isArray(input.warnings) || input.warnings.length > MAX_WARNINGS ||
      input.warnings.some((warning) => typeof warning !== "string" || warning.length > 500)) {
    errors.push("warnings doit contenir au maximum 100 textes de 500 caractères.");
  }

  if (errors.length > 0 || !Array.isArray(input.fields) || !Array.isArray(input.warnings)) {
    return { ok: false, errors };
  }

  const seenKeys = new Set<string>();
  const fields: ExtractedField[] = [];

  input.fields.forEach((candidate, index) => {
    if (!isRecord(candidate)) {
      errors.push(`fields[${index}] doit être un objet.`);
      return;
    }

    const key = candidate.key;
    const raw = candidate.raw_value;
    const normalized = candidate.normalized_value;
    const page = candidate.page;
    const evidence = candidate.evidence;
    const confidence = candidate.confidence;
    const reviewStatus = candidate.review_status;

    if (typeof key !== "string" || !KEY_PATTERN.test(key)) {
      errors.push(`fields[${index}].key est invalide.`);
    } else if (seenKeys.has(key)) {
      errors.push(`La clé ${key} est présente plusieurs fois.`);
    } else {
      seenKeys.add(key);
    }

    if (typeof raw !== "string" || raw.length > MAX_RAW_VALUE_LENGTH) {
      errors.push(`fields[${index}].raw_value est invalide.`);
    }

    const normalizedValid = normalized === null ||
      typeof normalized === "string" ||
      (typeof normalized === "number" && Number.isFinite(normalized)) ||
      typeof normalized === "boolean";
    if (!normalizedValid) {
      errors.push(`fields[${index}].normalized_value est invalide.`);
    }

    if (page !== null && (!Number.isInteger(page) || (page as number) < 1)) {
      errors.push(`fields[${index}].page doit être un entier positif ou null.`);
    }

    if (evidence !== null &&
        (typeof evidence !== "string" || evidence.length > MAX_EVIDENCE_LENGTH)) {
      errors.push(`fields[${index}].evidence est invalide.`);
    }

    if (confidence !== null &&
        (typeof confidence !== "number" || !Number.isFinite(confidence) ||
          confidence < 0 || confidence > 1)) {
      errors.push(`fields[${index}].confidence doit être entre 0 et 1 ou null.`);
    }

    if (!isReviewStatus(reviewStatus)) {
      errors.push(`fields[${index}].review_status est invalide.`);
    }

    if (
      typeof key === "string" && KEY_PATTERN.test(key) &&
      typeof raw === "string" && raw.length <= MAX_RAW_VALUE_LENGTH &&
      normalizedValid &&
      (page === null || (Number.isInteger(page) && (page as number) >= 1)) &&
      (evidence === null || (typeof evidence === "string" && evidence.length <= MAX_EVIDENCE_LENGTH)) &&
      (confidence === null || (typeof confidence === "number" &&
        Number.isFinite(confidence) && confidence >= 0 && confidence <= 1)) &&
      isReviewStatus(reviewStatus)
    ) {
      fields.push({
        key,
        raw_value: raw,
        normalized_value: normalized as ExtractedField["normalized_value"],
        page: page as number | null,
        evidence: evidence as string | null,
        confidence: confidence as number | null,
        review_status: reviewStatus,
      });
    }
  });

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      schema_version: "1.0",
      document_type: (input.document_type as string).trim(),
      fields,
      warnings: (input.warnings as string[]).slice(),
    },
  };
}

/** Une confiance absente ou faible impose une revue humaine. */
export function requiresHumanReview(
  field: Pick<ExtractedField, "confidence" | "normalized_value">,
  threshold = 0.9,
): boolean {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new RangeError("Le seuil doit être compris entre 0 et 1.");
  }
  return field.normalized_value === null ||
    field.confidence === null ||
    field.confidence < threshold;
}
