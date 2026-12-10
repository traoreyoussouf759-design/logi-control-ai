/* LogiControl AI — import Excel/CSV sécurisé côté navigateur */
(() => {
  "use strict";
  const fileInput = document.getElementById("importFile");
  const importButton = document.getElementById("importButton");
  const statusBox = document.getElementById("importStatus");
  if (!fileInput || !importButton || !statusBox) return;

  const show = (message, error = false) => {
    statusBox.hidden = false;
    statusBox.textContent = message;
    statusBox.style.background = error ? "#fef2f2" : "#eff6ff";
    statusBox.style.color = error ? "#991b1b" : "#1e40af";
  };
  const normalize = value => String(value ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]/g, "");

  function parseCsv(text) {
    const firstLine = text.split(/\r?\n/, 1)[0] || "";
    const candidates = [",", ";", "\t"];
    const delimiter = candidates.sort((a,b) =>
      firstLine.split(b).length - firstLine.split(a).length
    )[0];
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i=0; i<text.length; i++) {
      const ch = text[i], next = text[i+1];
      if (ch === '"' && quoted && next === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === delimiter && !quoted) { row.push(cell); cell = ""; }
      else if ((ch === "\n" || ch === "\r") && !quoted) {
        if (ch === "\r" && next === "\n") i++;
        row.push(cell); if (row.some(v => v.trim())) rows.push(row);
        row = []; cell = "";
      } else cell += ch;
    }
    row.push(cell); if (row.some(v => v.trim())) rows.push(row);
    return rows;
  }

  function dateValue(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0,10);
    if (typeof value === "number" && window.XLSX && XLSX.SSF) {
      const p = XLSX.SSF.parse_date_code(value);
      if (p) return [p.y, String(p.m).padStart(2,"0"), String(p.d).padStart(2,"0")].join("-");
    }
    const s = String(value ?? "").trim();
    if (!s) return "";
    let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (m) return [m[1],m[2].padStart(2,"0"),m[3].padStart(2,"0")].join("-");
    m = s.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);
    if (m) return [m[3],m[2].padStart(2,"0"),m[1].padStart(2,"0")].join("-");
    return "";
  }

  function mapRows(rows) {
    if (!rows.length) return [];
    const headers = rows[0].map(normalize);
    const find = names => headers.findIndex(h => names.includes(h));
    const cols = {
      truck: find(["matricule","camion","immatriculation","truck","truckregistration","plaque"]),
      date: find(["datedechargement","chargement","dateloading","loadingdate","date"]),
      delivery: find(["datedelivraison","livraison","deliverydate","datedelivery"]),
      origin: find(["origine","depart","origin","from"]),
      destination: find(["destination","arrivee","to"]),
      client: find(["client","customer","clientnom"])
    };
    if (cols.truck < 0 || cols.date < 0) throw new Error("Colonnes obligatoires introuvables. Il faut au minimum Matricule et Date de chargement.");
    return rows.slice(1).map(row => ({
      truck: String(row[cols.truck] ?? "").trim().toUpperCase(),
      date: dateValue(row[cols.date]),
      delivery: cols.delivery < 0 ? "" : dateValue(row[cols.delivery]),
      origin: cols.origin < 0 ? "" : String(row[cols.origin] ?? "").trim(),
      destination: cols.destination < 0 ? "" : String(row[cols.destination] ?? "").trim(),
      client: cols.client < 0 ? "" : String(row[cols.client] ?? "").trim()
    })).filter(x => x.truck && x.date && (!x.delivery || x.delivery >= x.date));
  }

  importButton.addEventListener("click", async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return show("Choisis d’abord un fichier Excel ou CSV.", true);
    if (file.size > 10 * 1024 * 1024) return show("Fichier trop volumineux (maximum 10 Mo).", true);
    try {
      const ext = file.name.split(".").pop().toLowerCase();
      let rows;
      if (ext === "csv") {
        rows = parseCsv(await file.text());
      } else if (["xlsx","xls"].includes(ext)) {
        if (!window.XLSX) throw new Error("Le lecteur Excel n’est pas chargé. Vérifie ta connexion Internet puis recharge la page.");
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, {type:"array", cellDates:true});
        const first = workbook.Sheets[workbook.SheetNames[0]];
        rows = XLSX.utils.sheet_to_json(first, {header:1, raw:true, defval:""});
      } else throw new Error("Format non pris en charge. Utilise un fichier .xlsx, .xls ou .csv.");
      const items = mapRows(rows);
      if (!items.length) throw new Error("Aucune ligne valide. Vérifie les colonnes et les dates (JJ/MM/AAAA ou AAAA-MM-JJ).");
      const rejected = Math.max(0, rows.length - 1 - items.length);
      if (!confirm(items.length + " opération(s) valide(s) trouvée(s). Les doublons seront recalculés. Confirmer l’importation ?")) return;
      operations.push(...items);
      save();
      show(items.length + " opération(s) importée(s)." + (rejected ? " " + rejected + " ligne(s) ignorée(s) car incomplète(s) ou invalide(s)." : ""));
      fileInput.value = "";
    } catch (error) {
      show(error.message || "Impossible de lire ce fichier.", true);
    }
  });
})();
