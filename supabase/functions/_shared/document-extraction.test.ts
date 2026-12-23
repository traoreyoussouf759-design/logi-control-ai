import {
  requiresHumanReview,
  validateExtractionResult,
} from "./document-extraction.ts";

Deno.test("accepte un champ OCR valide et conserve sa preuve", () => {
  const result = validateExtractionResult({
    schema_version: "1.0",
    document_type: "commercial_invoice",
    fields: [{
      key: "invoice_number",
      raw_value: "FAC-2026-014",
      normalized_value: "FAC-2026-014",
      page: 1,
      evidence: "N° facture : FAC-2026-014",
      confidence: 0.98,
      review_status: "pending",
    }],
    warnings: [],
  });

  if (!result.ok) throw new Error(result.errors.join(" "));
  if (result.value.fields[0].raw_value !== "FAC-2026-014") {
    throw new Error("La valeur brute doit être conservée.");
  }
  if (result.value.fields[0].page !== 1) {
    throw new Error("La page source doit être conservée.");
  }
});

Deno.test("refuse une confiance hors intervalle", () => {
  const result = validateExtractionResult({
    schema_version: "1.0",
    document_type: "commercial_invoice",
    fields: [{
      key: "total",
      raw_value: "125000",
      normalized_value: 125000,
      page: 1,
      evidence: "TOTAL 125000",
      confidence: 1.2,
      review_status: "pending",
    }],
    warnings: [],
  });

  if (result.ok) throw new Error("Une confiance supérieure à 1 doit être refusée.");
});

Deno.test("refuse les clés de champ dupliquées", () => {
  const field = {
    key: "invoice_number",
    raw_value: "A-1",
    normalized_value: "A-1",
    page: 1,
    evidence: null,
    confidence: 0.8,
    review_status: "pending",
  };
  const result = validateExtractionResult({
    schema_version: "1.0",
    document_type: "commercial_invoice",
    fields: [field, field],
    warnings: [],
  });

  if (result.ok) throw new Error("Les clés dupliquées doivent être refusées.");
});

Deno.test("impose une revue si la confiance est absente ou faible", () => {
  if (!requiresHumanReview({ confidence: null, normalized_value: "A-1" })) {
    throw new Error("Une confiance absente doit imposer une revue.");
  }
  if (!requiresHumanReview({ confidence: 0.65, normalized_value: "A-1" })) {
    throw new Error("Une confiance faible doit imposer une revue.");
  }
  if (requiresHumanReview({ confidence: 0.99, normalized_value: "A-1" })) {
    throw new Error("Une confiance élevée ne doit pas imposer seule une revue.");
  }
});

Deno.test("une valeur non extraite ne doit jamais être transformée en valeur", () => {
  const result = validateExtractionResult({
    schema_version: "1.0",
    document_type: "packing_list",
    fields: [{
      key: "gross_weight",
      raw_value: "",
      normalized_value: null,
      page: null,
      evidence: null,
      confidence: null,
      review_status: "pending",
    }],
    warnings: ["Poids brut non lisible."],
  });

  if (!result.ok) throw new Error(result.errors.join(" "));
  if (result.value.fields[0].normalized_value !== null) {
    throw new Error("Une donnée absente doit rester null.");
  }
  if (!requiresHumanReview(result.value.fields[0])) {
    throw new Error("Une donnée absente doit être revue.");
  }
});
