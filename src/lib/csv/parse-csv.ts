import Papa from "papaparse";

export interface ParsedCSV {
  headers: string[];
  rows: Record<string, string>[];
  raw: string;
}

export function parseCSV(fileContent: string): ParsedCSV {
  const result = Papa.parse<Record<string, string>>(fileContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  if (result.errors && result.errors.length > 0) {
    const nonEmptyErrors = result.errors.filter(
      (e) => e.type !== "FieldMismatch"
    );
    if (nonEmptyErrors.length > 0) {
      throw new Error(
        `CSV parsing error: ${nonEmptyErrors[0].message}`
      );
    }
  }

  const headers = result.meta.fields || [];
  const rows = result.data || [];

  return {
    headers,
    rows,
    raw: fileContent,
  };
}