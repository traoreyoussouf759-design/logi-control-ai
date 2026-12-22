import test from "node:test";
import assert from "node:assert/strict";
import rules from "../route-plausibility.js";

const base = {
  loadingAt: "2026-11-06T06:00:00+00:00",
  deliveredAt: "2026-11-06T20:00:00+00:00",
  roadDistanceKm: 450,
  planningAverageSpeedKmh: 45,
  minimumBufferHours: 2
};

test("refuse de confirmer un trajet sans distance routière", () => {
  const result = rules.evaluateDeliveryPlausibility({ ...base, roadDistanceKm: null });
  assert.equal(result.status, "À vérifier");
  assert.match(result.reason, /Distance routière réelle indisponible/);
});

test("signale un délai trop court pour la distance", () => {
  const result = rules.evaluateDeliveryPlausibility({
    ...base,
    deliveredAt: "2026-11-06T12:00:00+00:00"
  });
  assert.equal(result.status, "À vérifier");
  assert.equal(result.minimumExpectedHours, 12);
});

test("accepte un délai compatible sans certifier la livraison", () => {
  const result = rules.evaluateDeliveryPlausibility(base);
  assert.equal(result.status, "Correct");
  assert.match(result.reason, /ne prouve pas à lui seul la livraison/);
});

test("refuse une livraison antérieure au chargement", () => {
  const result = rules.evaluateDeliveryPlausibility({
    ...base,
    deliveredAt: "2026-11-05T20:00:00+00:00"
  });
  assert.equal(result.status, "À vérifier");
  assert.match(result.reason, /après le chargement/);
});

test("demande des heures exactes plutôt que de supposer une durée depuis les dates seules", () => {
  const result = rules.evaluateDeliveryPlausibility({
    ...base,
    loadingAt: "2026-11-06",
    deliveredAt: "2026-11-07"
  });
  assert.equal(result.status, "À vérifier");
});
