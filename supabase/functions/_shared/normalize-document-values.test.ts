import {
  normalizeCurrencyCode,
  normalizeDateToIso,
  normalizeDecimalString,
} from "./normalize-document-values.ts";

Deno.test("normalise une date ISO valide", () => {
  const result = normalizeDateToIso("2026-12-23");
  if (result !== "2026-12-23") throw new Error(`Résultat inattendu : ${result}`);
});

Deno.test("exige un ordre explicite pour une date non ISO ambiguë", () => {
  if (normalizeDateToIso("04/05/2026") !== null) {
    throw new Error("Une date ambiguë ne doit pas être devinée.");
  }
  if (normalizeDateToIso("04/05/2026", "DMY") !== "2026-05-04") {
    throw new Error("L'ordre DMY n'a pas été respecté.");
  }
});

Deno.test("refuse une date impossible", () => {
  if (normalizeDateToIso("2026-02-30") !== null) {
    throw new Error("Une date impossible doit être refusée.");
  }
});

Deno.test("normalise un montant avec virgule décimale et espace de groupement", () => {
  const result = normalizeDecimalString("1 250 000,50", {
    decimal_separator: ",",
    grouping_separator: " ",
  });
  if (result !== "1250000.50") throw new Error(`Montant inattendu : ${result}`);
});

Deno.test("normalise un montant avec point décimal et virgule de groupement", () => {
  const result = normalizeDecimalString("1,250,000.75", {
    decimal_separator: ".",
    grouping_separator: ",",
  });
  if (result !== "1250000.75") throw new Error(`Montant inattendu : ${result}`);
});

Deno.test("refuse un groupement numérique irrégulier", () => {
  if (normalizeDecimalString("12,50,000.00", {
    decimal_separator: ".",
    grouping_separator: ",",
  }) !== null) {
    throw new Error("Un groupement irrégulier doit être refusé.");
  }
});

Deno.test("ne fait aucun arrondi des décimales", () => {
  const result = normalizeDecimalString("00012,3400", {
    decimal_separator: ",",
  });
  if (result !== "12.3400") throw new Error(`Précision perdue : ${result}`);
});

Deno.test("normalise la casse d'un code devise à trois lettres", () => {
  if (normalizeCurrencyCode(" xof ") !== "XOF") {
    throw new Error("Le code devise n'a pas été normalisé.");
  }
  if (normalizeCurrencyCode("EURO") !== null) {
    throw new Error("Une forme autre que trois lettres doit être refusée.");
  }
});

Deno.test("respecte les ordres MDY et YMD explicitement demandés", () => {
  if (normalizeDateToIso("05/04/2026", "MDY") !== "2026-05-04") {
    throw new Error("L'ordre MDY n'a pas été respecté.");
  }
  if (normalizeDateToIso("2026/05/04", "YMD") !== "2026-05-04") {
    throw new Error("L'ordre YMD n'a pas été respecté.");
  }
});
