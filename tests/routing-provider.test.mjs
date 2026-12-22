import test from "node:test";
import assert from "node:assert/strict";
import routing from "../routing-provider.js";

const points = {
  origin: { lat: 5.35, lon: -4.01 },
  destination: { lat: 7.69, lon: -5.03 }
};

test("refuse de calculer sans fournisseur configuré", async () => {
  await assert.rejects(
    routing.getRouteMetrics(points, { config: null, fetch: async () => { throw new Error("ne doit pas appeler le réseau"); } }),
    /Aucun fournisseur cartographique/
  );
});

test("refuse des coordonnées invalides", async () => {
  await assert.rejects(
    routing.getRouteMetrics({ ...points, origin: { lat: 120, lon: -4 } }, {
      config: { endpoint: "/api/routing/route" },
      fetch: async () => ({ ok: true, json: async () => ({}) })
    }),
    /coordonnées GPS valides/
  );
});

test("convertit les mètres et secondes d'une réponse fournisseur", async () => {
  const result = await routing.getRouteMetrics(points, {
    config: { endpoint: "/api/routing/route", headers: { Authorization: "Bearer test-token" } },
    fetch: async (url, options) => {
      assert.equal(options.headers.Authorization, "Bearer test-token");
      assert.equal(url, "/api/routing/route");
      assert.equal(options.method, "POST");
      const payload = JSON.parse(options.body);
      assert.deepEqual(payload.origin, points.origin);
      return {
        ok: true,
        json: async () => ({
          distanceMeters: 125000,
          durationSeconds: 7200,
          provider: "RouteProvider-Test"
        })
      };
    }
  });
  assert.equal(result.roadDistanceKm, 125);
  assert.equal(result.estimatedDrivingHours, 2);
  assert.equal(result.provider, "RouteProvider-Test");
  assert.equal(result.verified, true);
});

test("refuse une réponse fournisseur incomplète", async () => {
  await assert.rejects(
    routing.getRouteMetrics(points, {
      config: { endpoint: "/api/routing/route" },
      fetch: async () => ({ ok: true, json: async () => ({ distanceMeters: 1000 }) })
    }),
    /Réponse cartographique invalide/
  );
});

test("refuse une réponse HTTP en erreur", async () => {
  await assert.rejects(
    routing.getRouteMetrics(points, {
      config: { endpoint: "/api/routing/route" },
      fetch: async () => ({ ok: false, status: 503 })
    }),
    /n'a pas fourni de résultat exploitable/
  );
});

test("conserve uniquement une géométrie routière GeoJSON valide", async () => {
  const result = await routing.getRouteMetrics(points, {
    config: { endpoint: "/api/routing/route" },
    fetch: async () => ({
      ok: true,
      json: async () => ({
        distanceMeters: 125000,
        durationSeconds: 7200,
        provider: "RouteProvider-Test",
        geometry: { type: "LineString", coordinates: [[-4.01, 5.35], [-4.5, 6.2], [-5.03, 7.69]] }
      })
    })
  });
  assert.deepEqual(result.routeGeometry.coordinates, [[-4.01, 5.35], [-4.5, 6.2], [-5.03, 7.69]]);
});
test("écarte une géométrie GeoJSON invalide sans inventer de tracé", async () => {
  const result = await routing.getRouteMetrics(points, {
    config: { endpoint: "/api/routing/route" },
    fetch: async () => ({
      ok: true,
      json: async () => ({
        distanceMeters: 125000,
        durationSeconds: 7200,
        provider: "RouteProvider-Test",
        geometry: { type: "LineString", coordinates: [[-4.01, 5.35], [999, 7.69]] }
      })
    })
  });
  assert.equal(result.routeGeometry, null);
  assert.equal(result.roadDistanceKm, 125);
});

test("refuse une durée ou une distance nulle", async () => {
  await assert.rejects(
    routing.getRouteMetrics(points, {
      config: { endpoint: "/api/routing/route" },
      fetch: async () => ({
        ok: true,
        json: async () => ({
          distanceMeters: 0,
          durationSeconds: 7200,
          provider: "RouteProvider-Test"
        })
      })
    }),
    /Réponse cartographique invalide/
  );
});
