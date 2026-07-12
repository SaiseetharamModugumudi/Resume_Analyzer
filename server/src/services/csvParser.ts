import Papa from "papaparse";
import { CsvRow } from "../types/crm";

export interface ParsedCsv {
  headers: string[];
  rows: CsvRow[];
  totalRows: number;
}

export function parseCsvBuffer(buffer: Buffer): ParsedCsv {
  const content = buffer.toString("utf-8");

  const result = Papa.parse<Record<string, string>>(content, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  if (result.errors.length > 0) {
    const criticalErrors = result.errors.filter((e) => e.type === "Quotes");
    if (criticalErrors.length > 0) {
      throw new Error(`CSV parsing failed: ${criticalErrors[0].message}`);
    }
  }

  const headers = result.meta.fields || [];
  const rows: CsvRow[] = result.data
    .filter((row) => Object.values(row).some((v) => v && String(v).trim()))
    .map((row) => {
      const cleaned: CsvRow = {};
      for (const [key, value] of Object.entries(row)) {
        cleaned[key] = value != null ? String(value).trim() : "";
      }
      return cleaned;
    });

  return {
    headers,
    rows,
    totalRows: rows.length,
  };
}

export function parseCsvFromRows(headers: string[], rows: CsvRow[]): ParsedCsv {
  return {
    headers,
    rows,
    totalRows: rows.length,
  };
}
