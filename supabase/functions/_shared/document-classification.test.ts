import { classifyDocument } from "./document-classification.ts";

Deno.test("classe une facture commerciale avec un indice explicite dans le texte", () => {
  const result = classifyDocument({
    filename: "scan-001.pdf",
    text_excerpt: "FACTURE COMMERCIALE\nVendeur : Exemple SARL\nTotal : 250000 XOF",
  });
  if (result.suggested_type !== "commercial_invoice") {
    throw new Error(`Type inattendu : ${result.suggested_type}`);
  }
  if (result.needs_human_review) throw new Error("Un indice explicite non ambigu devrait être proposé.");
});

Deno.test("un nom de fichier seul ne suffit pas à confirmer le type", () => {
  const result = classifyDocument({ filename: "packing_list_2026.pdf" });
  if (result.suggested_type !== "unknown" || !result.needs_human_review) {
    throw new Error("Le nom de fichier seul doit rester une suggestion à vérifier.");
  }
});

Deno.test("renvoie unknown quand aucun indice n'est disponible", () => {
  const result = classifyDocument({ filename: "scan-001.pdf", text_excerpt: " " });
  if (result.suggested_type !== "unknown" || result.confidence !== 0) {
    throw new Error("Sans indice, le type doit rester inconnu.");
  }
});

Deno.test("distingue une preuve de livraison d'un bon de livraison", () => {
  const result = classifyDocument({
    text_excerpt: "PROOF OF DELIVERY\nReceived by: Customer\nSignature",
  });
  if (result.suggested_type !== "proof_of_delivery") {
    throw new Error(`Type inattendu : ${result.suggested_type}`);
  }
});

Deno.test("signale les indices contradictoires pour revue humaine", () => {
  const result = classifyDocument({
    text_excerpt: "FACTURE COMMERCIALE et FACTURE DE TRANSPORT",
  });
  if (!result.needs_human_review || result.suggested_type !== "unknown") {
    throw new Error("Les indices contradictoires doivent imposer une revue.");
  }
});
