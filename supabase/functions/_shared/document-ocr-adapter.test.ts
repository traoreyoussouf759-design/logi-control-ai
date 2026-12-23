import {
  FixtureOcrAdapter,
  runOcrAdapter,
  type OcrAdapter,
} from "./document-ocr-adapter.ts";

const validFixture = {
  schema_version: "1.0",
  document_type: "commercial_invoice",
  fields: [{
    key: "invoice_number",
    raw_value: "FAC-001",
    normalized_value: "FAC-001",
    page: 1,
    evidence: "N° FAC-001",
    confidence: 0.97,
    review_status: "pending",
  }],
  warnings: [],
};

const input = {
  filename: "facture.pdf",
  mime_type: "application/pdf",
  content: new Uint8Array([1, 2, 3]),
};

Deno.test("l'adaptateur fixture renvoie un résultat validé", async () => {
  const outcome = await runOcrAdapter(new FixtureOcrAdapter(validFixture), input);
  if (!outcome.ok) throw new Error(outcome.errors.join(" "));
  if (outcome.provider !== "fixture-test-only") throw new Error("Fournisseur inattendu.");
  if (outcome.result.fields[0].raw_value !== "FAC-001") {
    throw new Error("La valeur source doit être conservée.");
  }
});

Deno.test("refuse un résultat OCR qui ne respecte pas le contrat", async () => {
  const outcome = await runOcrAdapter(
    new FixtureOcrAdapter({ ...validFixture, schema_version: "9.0" }),
    input,
  );
  if (outcome.ok) throw new Error("Un résultat non conforme doit être refusé.");
});

Deno.test("refuse un document vide avant d'appeler le moteur", async () => {
  let called = false;
  const adapter: OcrAdapter = {
    provider: "test",
    async extract() { called = true; return validFixture; },
  };
  const outcome = await runOcrAdapter(adapter, { ...input, content: new Uint8Array() });
  if (outcome.ok || called) throw new Error("Le moteur ne doit pas recevoir un document vide.");
});

Deno.test("masque les détails d'une erreur fournisseur", async () => {
  const adapter: OcrAdapter = {
    provider: "test",
    async extract() { throw new Error("secret-token-internal-detail"); },
  };
  const outcome = await runOcrAdapter(adapter, input);
  if (outcome.ok) throw new Error("L'échec doit être signalé.");
  if (outcome.errors.join(" ").includes("secret-token")) {
    throw new Error("Les détails internes ne doivent pas être exposés.");
  }
});

Deno.test("la fixture est copiée pour éviter les mutations partagées", async () => {
  const adapter = new FixtureOcrAdapter(validFixture);
  const first = await adapter.extract(input) as typeof validFixture;
  first.fields[0].raw_value = "MODIFIE";
  const second = await adapter.extract(input) as typeof validFixture;
  if (second.fields[0].raw_value !== "FAC-001") {
    throw new Error("La fixture originale ne doit pas être mutée.");
  }
});
