/* LogiControl AI — interface de recherche de lieux et de contrôle d'itinéraire.
 * Le serveur proxy doit être déployé et ses fournisseurs configurés avant usage réel.
 */
(() => {
  "use strict";
  const form = document.getElementById("entryForm");
  if (!form || !window.LogiGeocoding || !window.LogiRouting) return;
  const section = form.closest(".panel");
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.id = "routeSearchPanel";
  panel.innerHTML = `
    <h2>Cartographie et vérification du trajet</h2>
    <p class="muted">Recherchez les lieux, choisissez le bon résultat, puis calculez la distance routière. Aucun résultat n'est choisi automatiquement.</p>
    <div class="formgrid">
      <div><label for="mapCountry">Pays de recherche</label><select id="mapCountry"><option value="CI" selected>Côte d'Ivoire</option><option value="GH">Ghana</option><option value="BF">Burkina Faso</option><option value="ML">Mali</option><option value="SN">Sénégal</option><option value="TG">Togo</option><option value="BJ">Bénin</option><option value="">Tous les pays</option></select></div>
      <div><label for="mapOriginQuery">Ville ou lieu de départ</label><input id="mapOriginQuery" placeholder="Ex. Abidjan"></div>
      <div><label for="mapDestinationQuery">Ville ou lieu d'arrivée</label><input id="mapDestinationQuery" placeholder="Ex. Bouaké"></div>
    </div>
    <div class="actions">
      <button type="button" id="mapSearchOrigin">Rechercher le départ</button>
      <button type="button" id="mapSearchDestination">Rechercher l'arrivée</button>
    </div>
    <div class="formgrid">
      <div><label for="mapOriginChoice">Choisir le lieu de départ</label><select id="mapOriginChoice" disabled><option value="">Aucun résultat sélectionné</option></select></div>
      <div><label for="mapDestinationChoice">Choisir le lieu d'arrivée</label><select id="mapDestinationChoice" disabled><option value="">Aucun résultat sélectionné</option></select></div>
    </div>
    <div class="actions"><button type="button" id="mapCalculateRoute" disabled>Calculer la distance routière</button></div>
    <div class="notice" id="mapStatus" role="status">La cartographie attend la connexion sécurisée du fournisseur. Les distances ne seront jamais devinées.</div>
    <div id="mapMetrics" class="stats" hidden>
      <div class="card stat"><span class="muted">Distance routière</span><strong id="mapDistance">—</strong></div>
      <div class="card stat"><span class="muted">Durée estimée par le fournisseur</span><strong id="mapDuration">—</strong></div>
      <div class="card stat"><span class="muted">Fournisseur</span><strong id="mapProvider" style="font-size:16px">—</strong></div>
    </div>
    <div id="mapCanvas" aria-label="Carte interactive des lieux sélectionnés" style="height:300px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#f8fafc;display:flex;align-items:center;justify-content:center;color:#64748b;text-align:center;padding:18px">
      Carte interactive : chargement du module cartographique…
    </div>
    <p class="small-note">Les marqueurs indiquent les coordonnées des lieux sélectionnés. La distance et la durée proviennent du service routier ; aucune ligne droite ne sera présentée comme une route.</p>
  `;
  section.insertBefore(panel, form);
  const $ = id => document.getElementById(id);
  const state = { origin: null, destination: null, metrics: null, routeGeometry: null, map: null, markers: [], routeLine: null };
  const config = window.LOGI_MAP_CONFIG || {};
  function message(text, error = false) {
    $("mapStatus").textContent = text;
    $("mapStatus").style.background = error ? "#fef2f2" : "#eff6ff";
    $("mapStatus").style.color = error ? "#991b1b" : "#1e40af";
  }
  async function authHeaders() {
    const client = window.logiSupabase;
    if (!client) throw new Error("Connectez-vous à votre espace avant d'utiliser la cartographie.");
    const { data, error } = await client.auth.getSession();
    if (error || !data.session?.access_token) throw new Error("Session expirée : reconnectez-vous pour utiliser la cartographie.");
    return { Authorization: "Bearer " + data.session.access_token, apikey: config.apikey || "" };
  }
  function fillChoice(id, candidates, which) {
    const select = $(id);
    select.replaceChildren(new Option("Choisir un lieu précis…", ""));
    candidates.forEach((item, i) => select.add(new Option(item.label + " — " + item.provider, String(i))));
    select.disabled = false;
    select._candidates = candidates;
    select.value = "";
    state[which] = null;
    state.metrics = null;
    state.routeGeometry = null;
    $("mapMetrics").hidden = true;
    $("mapCalculateRoute").disabled = true;
    updateMap();
  }
  async function searchPlaces(which) {
    const isOrigin = which === "origin";
    const query = $(isOrigin ? "mapOriginQuery" : "mapDestinationQuery").value.trim();
    const button = $(isOrigin ? "mapSearchOrigin" : "mapSearchDestination");
    button.disabled = true;
    const choiceId = isOrigin ? "mapOriginChoice" : "mapDestinationChoice";
    const choice = $(choiceId);
    choice.replaceChildren(new Option("Recherche en cours…", ""));
    choice.disabled = true;
    state[which] = null; state.metrics = null; state.routeGeometry = null;
    $("mapMetrics").hidden = true; $("mapCalculateRoute").disabled = true; updateMap();
    try {
      const headers = await authHeaders();
      const candidates = await window.LogiGeocoding.searchPlaces(query, {
        config: { endpoint: config.geocodingEndpoint, headers },
        countryCode: $("mapCountry").value,
        language: "fr"
      });
      fillChoice(isOrigin ? "mapOriginChoice" : "mapDestinationChoice", candidates, which);
      message(candidates.length + " résultat(s) trouvé(s). Sélectionnez le lieu exact.");
    } catch (error) {
      choice.replaceChildren(new Option("Aucun résultat sélectionné", ""));
      choice.disabled = true;
      message(error.message || "Recherche impossible.", true);
    } finally { button.disabled = false; }
  }
  function choose(which) {
    const id = which === "origin" ? "mapOriginChoice" : "mapDestinationChoice";
    const select = $(id);
    const index = select.value;
    state[which] = index === "" ? null : select._candidates?.[Number(index)] || null;
    if (state[which]) {
      const target = document.getElementById(which);
      if (target) target.value = state[which].label;
    }
    state.metrics = null;
    state.routeGeometry = null;
    $("mapMetrics").hidden = true;
    $("mapCalculateRoute").disabled = !(state.origin && state.destination);
    updateMap();
    message(state.origin && state.destination ? "Départ et arrivée choisis. Vous pouvez calculer l'itinéraire." : "Choisissez les deux lieux pour continuer.");
  }
  async function calculate() {
    const button = $("mapCalculateRoute");
    button.disabled = true;
    try {
      const headers = await authHeaders();
      const result = await window.LogiRouting.getRouteMetrics({
        origin: { lat: state.origin.lat, lon: state.origin.lon },
        destination: { lat: state.destination.lat, lon: state.destination.lon },
        profile: "driving"
      }, { config: { endpoint: config.routingEndpoint, headers } });
      state.metrics = result;
      state.routeGeometry = result.routeGeometry || null;
      $("mapDistance").textContent = result.roadDistanceKm.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " km";
      const h = Math.floor(result.estimatedDrivingHours), m = Math.round((result.estimatedDrivingHours - h) * 60);
      $("mapDuration").textContent = h + " h " + String(m).padStart(2, "0") + " min";
      $("mapProvider").textContent = result.provider;
      $("mapMetrics").hidden = false;
      message("Distance routière reçue et validée. Le statut du trajet sera calculé avec les heures de chargement et de livraison.");
    } catch (error) {
      state.metrics = null;
      state.routeGeometry = null;
      $("mapMetrics").hidden = true;
      updateMap();
      message(error.message || "Calcul d'itinéraire impossible.", true);
    } finally { button.disabled = !(state.origin && state.destination); }
  }
  function updateMap() {
    const el = $("mapCanvas");
    if (!window.L) {
      el.textContent = "Carte interactive indisponible : la bibliothèque cartographique n'a pas été chargée.";
      return;
    }
    if (!state.map) {
      state.map = window.L.map(el).setView([7.5, -5.5], 6);
      window.L.tileLayer(config.tileUrl || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }).addTo(state.map);
    }
    state.markers.forEach(marker => marker.remove());
    state.markers = [];
    if (state.routeLine) { state.routeLine.remove(); state.routeLine = null; }
    [{ point: state.origin, label: "Départ" }, { point: state.destination, label: "Arrivée" }].filter(entry => entry.point).forEach(entry => {
      const point = entry.point;
      const marker = window.L.marker([point.lat, point.lon]).addTo(state.map);
      marker.bindPopup(entry.label + " : " + point.label);
      state.markers.push(marker);
    });
    if (state.routeGeometry) {
      const latLngs = state.routeGeometry.coordinates.map(pair => [pair[1], pair[0]]);
      state.routeLine = window.L.polyline(latLngs, { color: "#1769aa", weight: 5, opacity: 0.8 }).addTo(state.map);
      state.map.fitBounds(state.routeLine.getBounds().pad(0.15));
    } else if (state.markers.length === 2) {
      state.map.fitBounds(window.L.latLngBounds(state.markers.map(marker => marker.getLatLng())).pad(0.2));
    } else if (state.markers.length === 1) {
      state.map.setView(state.markers[0].getLatLng(), 10);
    }
    setTimeout(() => state.map.invalidateSize(), 100);
  }
  function loadLeaflet() {
    if (window.L) { updateMap(); return; }
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = updateMap;
    script.onerror = () => { $("mapCanvas").textContent = "Impossible de charger la carte. Vérifiez la connexion Internet."; };
    document.head.appendChild(script);
  }
  $("mapSearchOrigin").addEventListener("click", () => searchPlaces("origin"));
  $("mapSearchDestination").addEventListener("click", () => searchPlaces("destination"));
  $("mapOriginChoice").addEventListener("change", () => choose("origin"));
  $("mapDestinationChoice").addEventListener("change", () => choose("destination"));
  $("mapCalculateRoute").addEventListener("click", calculate);
  ["origin", "destination"].forEach(which => {
    const field = document.getElementById(which);
    field?.addEventListener("input", () => {
      if (state[which] && field.value.trim() !== state[which].label) {
        state[which] = null; state.metrics = null; state.routeGeometry = null; $("mapMetrics").hidden = true;
        $("mapCalculateRoute").disabled = true; updateMap();
        message("Le lieu a été modifié manuellement. Recherchez et choisissez à nouveau le lieu exact.");
      }
    });
  });
  window.LogiMap = {
    getSelectedRoute() {
      return {
        originPoint: state.origin ? { id: state.origin.id, label: state.origin.label, lat: state.origin.lat, lon: state.origin.lon } : null,
        destinationPoint: state.destination ? { id: state.destination.id, label: state.destination.label, lat: state.destination.lat, lon: state.destination.lon } : null,
        roadDistanceKm: state.metrics?.roadDistanceKm ?? null,
        routeDurationHours: state.metrics?.estimatedDrivingHours ?? null,
        routeProvider: state.metrics?.provider ?? null,
        routeGeometry: state.routeGeometry
      };
    },
    restore(item) {
      state.origin = item.originPoint || null;
      state.destination = item.destinationPoint || null;
      if (state.origin) $("origin").value = state.origin.label;
      if (state.destination) $("destination").value = state.destination.label;
      $("mapCalculateRoute").disabled = !(state.origin && state.destination);
      state.routeGeometry = item.routeGeometry || null;
      state.metrics = Number.isFinite(item.roadDistanceKm) ? {
        roadDistanceKm: item.roadDistanceKm,
        estimatedDrivingHours: item.routeDurationHours,
        provider: item.routeProvider || "Fournisseur enregistré"
      } : null;
      if (state.metrics) {
        $("mapDistance").textContent = state.metrics.roadDistanceKm + " km";
        $("mapDuration").textContent = state.metrics.estimatedDrivingHours + " h";
        $("mapProvider").textContent = state.metrics.provider;
        $("mapMetrics").hidden = false;
      }
      updateMap();
    }
  };
  loadLeaflet();
})();
