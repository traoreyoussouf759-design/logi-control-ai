// LogiControl AI — normalisation déterministe des valeurs documentaires.
// Les valeurs brutes doivent toujours être conservées séparément.
// Ce module ne devine jamais le format d'une date ou les séparateurs numériques.

export type DateOrder = "DMY" | "MDY" | "YMD";
export type DecimalSeparator = "." | ",";
export interface DecimalFormat {
  decimal_separator: DecimalSeparator;
  grouping_separator?: "." | "," | " " | null;
}

function isValidDateParts(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || year < 1 || year > 9999) return false;
  if (!Number.isInteger(month) || month < 1 || month > 12) return false;
  if (!Number.isInteger(day) || day < 1 || day > 31) return false;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

/**
 * Convertit une date en YYYY-MM-DD.
 * Les dates numériques non ISO exigent un ordre explicite (DMY ou MDY).
 * Les formats inconnus ou les dates impossibles renvoient null.
 */
export function normalizeDateToIso(
  input: string,
  order?: DateOrder,
): string | null {
  const value = input.trim();
  if (!value) return null;
  if (order !== undefined && !["DMY", "MDY", "YMD"].includes(order)) return null;

  let year: number;
  let month: number;
  let day: number;

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else {
    if (!order) return null;
    const numeric = /^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/.exec(value);
    if (!numeric) return null;
    const first = Number(numeric[1]);
    const second = Number(numeric[2]);
    year = Number(numeric[3]);
    if (order === "DMY") {
      day = first;
      month = second;
    } else if (order === "MDY") {
      month = first;
      day = second;
    } else {
      return null;
    }
  }

  if (!isValidDateParts(year, month, day)) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Normalise un nombre décimal en chaîne sans passer par un nombre flottant.
 * Le séparateur décimal et l'éventuel séparateur de milliers doivent être fournis.
 * Aucun arrondi ni conversion de devise n'est effectué.
 */
export function normalizeDecimalString(
  input: string,
  format: DecimalFormat,
): string | null {
  const value = input.trim();
  const grouping = format.grouping_separator ?? null;
  const decimal = format.decimal_separator;

  if (decimal !== "." && decimal !== ",") return null;
  if (grouping !== null && ![".", ",", " "].includes(grouping)) return null;
  if (!value || (grouping !== null && grouping === decimal)) return null;
  if (!/^[+-]?[0-9., ]+$/.test(value)) return null;

  const sign = value.startsWith("-") ? "-" : "";
  const unsigned = value.replace(/^[+-]/, "");
  const parts = unsigned.split(decimal);
  if (parts.length > 2) return null;

  const integerPart = parts[0];
  const fractionPart = parts.length === 2 ? parts[1] : undefined;
  if (!integerPart || (fractionPart !== undefined && !/^\d+$/.test(fractionPart))) {
    return null;
  }

  let integerDigits = integerPart;
  if (grouping !== null && integerPart.includes(grouping)) {
    const escaped = grouping === "." ? "\\." : grouping === " " ? " " : ",";
    const groupedPattern = new RegExp(`^\\d{1,3}(?:${escaped}\\d{3})+$`);
    if (!groupedPattern.test(integerPart)) return null;
    integerDigits = integerPart.split(grouping).join("");
  } else if (!/^\d+$/.test(integerPart)) {
    return null;
  }

  const canonicalInteger = integerDigits.replace(/^0+(?=\d)/, "");
  return `${sign}${canonicalInteger}${fractionPart === undefined ? "" : `.${fractionPart}`}`;
}

/** Vérifie la forme d'un code devise à trois lettres, sans certifier son statut ISO. */
export function normalizeCurrencyCode(input: string): string | null {
  const value = input.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(value) ? value : null;
}
