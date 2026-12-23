// LogiControl AI — contrat d'adaptateur OCR interchangeable.
// Ce module ne contacte aucun fournisseur et ne lit/stocke aucun fichier.

import {
  validateExtractionResult,
  type ExtractionResult,
} from "./document-extraction.ts";

export interface OcrDocumentInput {
  filename: string;
  mime_type: string;
  content: Uint8Array;
  document_type_hint?: string | null;
}

export interface OcrAdapter {
  readonly provider: string;
  extract(input: OcrDocumentInput): Promise<unknown>;
}

export type ExtractionOutcome =
  | { ok: true; provider: string; result: ExtractionResult }
  | { ok: false; provider: string; errors: string[] };

/**
 * Point d'entrée commun : tous les fournisseurs doivent passer par
 * la même validation avant que leurs résultats soient utilisés.
 */
export async function runOcrAdapter(
  adapter: OcrAdapter,
  input: OcrDocumentInput,
): Promise<ExtractionOutcome> {
  if (!adapter.provider.trim() || adapter.provider.length > 80) {
    return { ok: false, provider: "unknown", errors: ["Identifiant de fournisseur invalide."] };
  }
  if (!input.filename.trim() || input.filename.length > 255) {
    return { ok: false, provider: adapter.provider, errors: ["Nom de fichier invalide."] };
  }
  if (!input.mime_type.trim() || input.mime_type.length > 120) {
    return { ok: false, provider: adapter.provider, errors: ["Type MIME invalide."] };
  }
  if (!(input.content instanceof Uint8Array) || input.content.length === 0) {
    return { ok: false, provider: adapter.provider, errors: ["Le document est vide ou invalide."] };
  }

  try {
    const raw = await adapter.extract(input);
    const validated = validateExtractionResult(raw);
    if (!validated.ok) {
      return { ok: false, provider: adapter.provider, errors: validated.errors };
    }
    return { ok: true, provider: adapter.provider, result: validated.value };
  } catch {
    // Ne pas renvoyer au client les détails internes ou secrets d'un fournisseur.
    return {
      ok: false,
      provider: adapter.provider,
      errors: ["Le moteur OCR n'a pas pu traiter le document."],
    };
  }
}

/**
 * Adaptateur de fixture réservé aux tests.
 * Il renvoie un résultat fourni à l'avance : il ne réalise aucun OCR.
 */
export class FixtureOcrAdapter implements OcrAdapter {
  readonly provider = "fixture-test-only";

  constructor(private readonly fixture: unknown) {}

  async extract(_input: OcrDocumentInput): Promise<unknown> {
    return structuredClone(this.fixture);
  }
}
