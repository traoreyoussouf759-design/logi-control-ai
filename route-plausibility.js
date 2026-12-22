/*
 * LogiControl AI — Contrôle de plausibilité d'une livraison.
 *
 * Règle de sécurité métier :
 * - ne jamais déduire une distance routière à partir des seuls noms de villes ;
 * - ne jamais déclarer un trajet correct si la distance ou les heures réelles manquent ;
 * - utiliser une distance routière fournie par un service cartographique fiable.
 *
 * Le module est volontairement indépendant de l'interface et de Supabase.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LogiRouteRules = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function review(reason, details = {}) {
    return { status: "À vérifier", reason, ...details };
  }

  /**
   * Vérifie si le délai entre chargement et livraison est compatible avec
   * une distance routière connue et une vitesse moyenne de planification.
   *
   * Les dates doivent être des horodatages ISO 8601 avec fuseau horaire,
   * par exemple : 2026-11-06T08:00:00+00:00.
   */
  function evaluateDeliveryPlausibility(input = {}) {
    const {
      loadingAt,
      deliveredAt,
      roadDistanceKm,
      planningAverageSpeedKmh,
      minimumBufferHours = 2
    } = input;

    if (!loadingAt || !deliveredAt) {
      return review("Les heures exactes de chargement et de livraison sont nécessaires.");
    }

    const timestampPattern = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d{1,3})?)?(?:Z|[+-]\\d{2}:\\d{2})$/;
    if (typeof loadingAt !== "string" || typeof deliveredAt !== "string" ||
        !timestampPattern.test(loadingAt) || !timestampPattern.test(deliveredAt)) {
      return review("Les heures exactes sont obligatoires. Utilisez des horodatages ISO 8601 avec fuseau horaire.");
    }

    const start = Date.parse(loadingAt);
    const end = Date.parse(deliveredAt);
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return review("Une date ou une heure est invalide. Utilisez des horodatages ISO 8601 avec fuseau horaire.");
    }
    if (end <= start) {
      return review("La livraison doit avoir lieu après le chargement.");
    }

    if (!Number.isFinite(roadDistanceKm) || roadDistanceKm <= 0) {
      return review("Distance routière réelle indisponible : le système ne peut pas confirmer le trajet.");
    }
    if (!Number.isFinite(planningAverageSpeedKmh) || planningAverageSpeedKmh <= 0) {
      return review("La vitesse moyenne de planification doit être configurée.");
    }
    if (!Number.isFinite(minimumBufferHours) || minimumBufferHours < 0) {
      return review("La marge minimale de repos et d'opérations est invalide.");
    }

    const elapsedHours = (end - start) / 3600000;
    const estimatedDrivingHours = roadDistanceKm / planningAverageSpeedKmh;
    const minimumExpectedHours = estimatedDrivingHours + minimumBufferHours;
    const details = {
      roadDistanceKm,
      elapsedHours: Number(elapsedHours.toFixed(2)),
      estimatedDrivingHours: Number(estimatedDrivingHours.toFixed(2)),
      minimumExpectedHours: Number(minimumExpectedHours.toFixed(2))
    };

    if (elapsedHours < minimumExpectedHours) {
      return review(
        "Le délai observé est inférieur au délai minimal estimé. Vérification humaine requise.",
        details
      );
    }

    return {
      status: "Correct",
      reason: "Le délai est compatible avec les paramètres de planification fournis. Cela ne prouve pas à lui seul la livraison.",
      ...details
    };
  }

  return Object.freeze({ evaluateDeliveryPlausibility });
});
