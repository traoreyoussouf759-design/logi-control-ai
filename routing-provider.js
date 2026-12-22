/*
 * LogiControl AI — adaptateur de calcul d'itinéraire.
 *
 * Aucun fournisseur public n'est appelé par défaut. En production, l'endpoint
 * doit être un proxy backend maîtrisé (clé fournisseur conservée côté serveur).
 *
 * Contrat POST JSON :
 *   { origin: { lat, lon }, destination: { lat, lon }, profile: "driving" }
 * Réponse JSON :
 *   { distanceMeters: number, durationSeconds: number, provider: string }
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LogiRouting = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function validPoint(point) {
    return point && Number.isFinite(point.lat) && Number.isFinite(point.lon) &&
      point.lat >= -90 && point.lat <= 90 && point.lon >= -180 && point.lon <= 180;
  }

  async function getRouteMetrics(input = {}, options = {}) {
    const { origin, destination, profile = "driving" } = input;
    const config = options.config || (typeof globalThis !== "undefined" ? globalThis.LOGI_ROUTING_CONFIG : null);
    const fetchImpl = options.fetch || (typeof fetch === "function" ? fetch : null);

    if (!validPoint(origin) || !validPoint(destination)) {
      throw new Error("Les coordonnées GPS valides du départ et de l'arrivée sont nécessaires.");
    }
    if (!config || typeof config.endpoint !== "string" || !config.endpoint.trim()) {
      throw new Error("Aucun fournisseur cartographique n'est configuré. Aucune distance ne sera inventée.");
    }
    if (!fetchImpl) throw new Error("Le service de calcul d'itinéraire n'est pas disponible.");

    const response = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(config.headers || {}) },
      credentials: "same-origin",
      body: JSON.stringify({ origin, destination, profile })
    });
    if (!response || !response.ok) {
      throw new Error("Le service cartographique n'a pas fourni de résultat exploitable.");
    }

    const route = await response.json();
    if (!route || !Number.isFinite(route.distanceMeters) || route.distanceMeters <= 0 ||
        !Number.isFinite(route.durationSeconds) || route.durationSeconds <= 0 ||
        typeof route.provider !== "string" || !route.provider.trim()) {
      throw new Error("Réponse cartographique invalide : distance, durée ou fournisseur manquant.");
    }

    let routeGeometry = null;
    if (route.geometry && route.geometry.type === "LineString" && Array.isArray(route.geometry.coordinates)) {
      const validCoordinates = route.geometry.coordinates.length >= 2 && route.geometry.coordinates.every(pair =>
        Array.isArray(pair) && pair.length >= 2 && Number.isFinite(pair[0]) && Number.isFinite(pair[1]) &&
        pair[0] >= -180 && pair[0] <= 180 && pair[1] >= -90 && pair[1] <= 90
      );
      if (validCoordinates) routeGeometry = Object.freeze({ type: "LineString", coordinates: route.geometry.coordinates.map(pair => Object.freeze([pair[0], pair[1]])) });
    }
    return Object.freeze({
      roadDistanceKm: Number((route.distanceMeters / 1000).toFixed(2)),
      estimatedDrivingHours: Number((route.durationSeconds / 3600).toFixed(2)),
      provider: route.provider.trim(),
      routeGeometry,
      verified: true
    });
  }

  return Object.freeze({ getRouteMetrics });
});
