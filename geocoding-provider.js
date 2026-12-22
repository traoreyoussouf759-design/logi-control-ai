/*
 * LogiControl AI — adaptateur de recherche de lieux (géocodage).
 *
 * La recherche passe uniquement par un endpoint backend configuré par le projet.
 * Aucun service public ou fournisseur externe n'est appelé par défaut.
 * Les résultats sont proposés à l'utilisateur : aucun candidat n'est auto-sélectionné.
 *
 * Contrat POST JSON :
 *   { query: string, countryCode?: string, language?: string }
 * Réponse JSON :
 *   { candidates: [{ id, label, lat, lon, provider, confidence? }] }
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LogiGeocoding = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function validPoint(candidate) {
    return candidate && Number.isFinite(candidate.lat) && Number.isFinite(candidate.lon) &&
      candidate.lat >= -90 && candidate.lat <= 90 &&
      candidate.lon >= -180 && candidate.lon <= 180;
  }

  async function searchPlaces(query, options = {}) {
    const text = typeof query === "string" ? query.trim() : "";
    if (text.length < 2) {
      throw new Error("Saisissez au moins deux caractères pour rechercher un lieu.");
    }

    const config = options.config ||
      (typeof globalThis !== "undefined" ? globalThis.LOGI_GEOCODING_CONFIG : null);
    const fetchImpl = options.fetch || (typeof fetch === "function" ? fetch : null);

    if (!config || typeof config.endpoint !== "string" || !config.endpoint.trim()) {
      throw new Error("La recherche cartographique n'est pas encore configurée. Aucun lieu ne sera deviné.");
    }
    if (!fetchImpl) throw new Error("Le service de recherche de lieux n'est pas disponible.");

    const payload = { query: text };
    if (typeof options.countryCode === "string" && options.countryCode.trim()) {
      payload.countryCode = options.countryCode.trim().toUpperCase();
    }
    if (typeof options.language === "string" && options.language.trim()) {
      payload.language = options.language.trim();
    }

    const response = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(config.headers || {}) },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    });
    if (!response || !response.ok) {
      throw new Error("Le service de recherche de lieux n'a pas répondu correctement.");
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.candidates)) {
      throw new Error("Réponse de géocodage invalide : liste de résultats absente.");
    }

    const candidates = data.candidates.filter(candidate =>
      candidate &&
      typeof candidate.id === "string" && candidate.id.trim() &&
      typeof candidate.label === "string" && candidate.label.trim() &&
      typeof candidate.provider === "string" && candidate.provider.trim() &&
      validPoint(candidate) &&
      (candidate.confidence === undefined ||
        (Number.isFinite(candidate.confidence) && candidate.confidence >= 0 && candidate.confidence <= 1))
    ).map(candidate => Object.freeze({
      id: candidate.id.trim(),
      label: candidate.label.trim(),
      lat: candidate.lat,
      lon: candidate.lon,
      provider: candidate.provider.trim(),
      ...(candidate.confidence === undefined ? {} : { confidence: candidate.confidence })
    }));

    if (!candidates.length) {
      throw new Error("Aucun résultat géographique fiable n'a été retourné. Vérifiez le nom du lieu.");
    }
    return Object.freeze(candidates);
  }

  return Object.freeze({ searchPlaces });
});
