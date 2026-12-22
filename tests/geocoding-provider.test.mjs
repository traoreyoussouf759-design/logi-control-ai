import test from "node:test";
import assert from "node:assert/strict";
import geocoding from "../geocoding-provider.js";

test("refuse une recherche trop courte", async () => {
  await assert.rejects(
    geocoding.searchPlaces("A", { config: { endpoint: "/api/geocoding/search" } }),
    /au moins deux caractères/
  );
});

test("ne contacte aucun service sans endpoint configuré", async () => {
  await assert.rejects(
    geocoding.searchPlaces("Abidjan", {
      config: null,
      fetch: async () => { throw new Error("ne doit pas appeler le réseau"); }
    }),
    /pas encore configurée/
  );
});

test("envoie la recherche et renvoie plusieurs candidats normalisés sans choisir", async () => {
  const result = await geocoding.searchPlaces("  Abidjan  ", {
    config: { endpoint: "/api/geocoding/search", headers: { Authorization: "Bearer test-token" } },
    countryCode: "ci",
    language: "fr",
    fetch: async (url, options) => {
      assert.equal(url, "/api/geocoding/search");
      assert.equal(options.method, "POST");
      assert.equal(options.headers.Authorization, "Bearer test-token");
      assert.deepEqual(JSON.parse(options.body), {
        query: "Abidjan", countryCode: "CI", language: "fr"
      });
      return {
        ok: true,
        json: async () => ({
          candidates: [
            { id: "abj-1", label: "Abidjan, Côte d'Ivoire", lat: 5.35, lon: -4.01, provider: "test", confidence: 0.98 },
            { id: "abj-2", label: "Abidjan, autre région", lat: 6.1, lon: -3.2, provider: "test" }
          ]
        })
      };
    }
  });
  assert.equal(result.length, 2);
  assert.equal(result[0].label, "Abidjan, Côte d'Ivoire");
  assert.equal(result[1].id, "abj-2");
  assert.equal(Object.isFrozen(result), true);
});

test("écarte les candidats avec coordonnées ou champs invalides", async () => {
  const result = await geocoding.searchPlaces("Bouaké", {
    config: { endpoint: "/api/geocoding/search" },
    fetch: async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          { id: "bad", label: "Lieu invalide", lat: 120, lon: 1, provider: "test" },
          { id: "ok", label: "Bouaké, Côte d'Ivoire", lat: 7.69, lon: -5.03, provider: "test" }
        ]
      })
    })
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "ok");
});

test("refuse une liste sans candidat exploitable", async () => {
  await assert.rejects(
    geocoding.searchPlaces("Yamoussoukro", {
      config: { endpoint: "/api/geocoding/search" },
      fetch: async () => ({
        ok: true,
        json: async () => ({ candidates: [{ id: "x", label: "Lieu", lat: 999, lon: 0, provider: "test" }] })
      })
    }),
    /Aucun résultat géographique fiable/
  );
});

test("refuse une réponse HTTP en erreur", async () => {
  await assert.rejects(
    geocoding.searchPlaces("San-Pédro", {
      config: { endpoint: "/api/geocoding/search" },
      fetch: async () => ({ ok: false, status: 503 })
    }),
    /n'a pas répondu correctement/
  );
});

test("refuse une réponse sans tableau de candidats", async () => {
  await assert.rejects(
    geocoding.searchPlaces("Daloa", {
      config: { endpoint: "/api/geocoding/search" },
      fetch: async () => ({ ok: true, json: async () => ({}) })
    }),
    /liste de résultats absente/
  );
});
test("écarte les candidats dont le niveau de confiance est invalide", async () => {
  const result = await geocoding.searchPlaces("Abidjan", {
    config: { endpoint: "/api/geocoding/search" },
    fetch: async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          { id: "bad-low", label: "Lieu A", lat: 5.35, lon: -4.01, provider: "test", confidence: -0.2 },
          { id: "bad-high", label: "Lieu B", lat: 5.36, lon: -4.02, provider: "test", confidence: 1.2 },
          { id: "good", label: "Abidjan", lat: 5.35, lon: -4.01, provider: "test", confidence: 0.9 }
        ]
      })
    })
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "good");
});

test("refuse une réponse de géocodage vide ou entièrement invalide", async () => {
  await assert.rejects(
    geocoding.searchPlaces("Abidjan", {
      config: { endpoint: "/api/geocoding/search" },
      fetch: async () => ({ ok: true, json: async () => ({ candidates: [] }) })
    }),
    /Aucun résultat géographique fiable/
  );
});
