import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { validateFindingInput } from "./control-audit.ts";
import {
  detectDuplicateTruckLoadingDate,
  type LogisticsOperationRecord,
} from "./operation-control-rules.ts";

const base: LogisticsOperationRecord = {
  id: "op-1",
  workspace_id: "workspace-1",
  truck: "CI 456 EF",
  loading_date: "2026-12-22",
  origin: "Abidjan",
  destination: "Bouaké",
};

Deno.test("détecte la même immatriculation et la même date dans le même espace", () => {
  const results = detectDuplicateTruckLoadingDate([
    base,
    { ...base, id: "op-2", truck: "ci456ef" },
  ], "2026-12-23T10:00:00.000Z");

  assertEquals(results.length, 2);
  assertEquals(results[0].rule_id, "DUPLICATE_TRUCK_LOADING_DATE");
  assertEquals(results[0].severity, "high");
  assertEquals(results[0].evidence.length, 2);
  assertEquals(validateFindingInput(results[0]).ok, true);
});

Deno.test("ne signale pas le même camion à des dates différentes", () => {
  const results = detectDuplicateTruckLoadingDate([
    base,
    { ...base, id: "op-2", loading_date: "2026-12-23" },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(results.length, 0);
});

Deno.test("n'assimile pas deux espaces différents à un doublon", () => {
  const results = detectDuplicateTruckLoadingDate([
    base,
    { ...base, id: "op-2", workspace_id: "workspace-2" },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(results.length, 0);
});

Deno.test("ignore une immatriculation vide au lieu d'inventer une correspondance", () => {
  const results = detectDuplicateTruckLoadingDate([
    { ...base, truck: "" },
    { ...base, id: "op-2", truck: " " },
  ], "2026-12-23T10:00:00.000Z");
  assertEquals(results.length, 0);
});
