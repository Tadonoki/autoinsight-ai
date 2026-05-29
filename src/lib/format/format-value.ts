/**
 * Smart value formatter that detects the appropriate format based on column name.
 */

// Column name keywords indicating currency/Rupiah
const CURRENCY_KEYWORDS = [
  "price", "harga", "revenue", "sales", "amount", "total", "cost",
  "biaya", "income", "profit", "salary", "gaji", "budget", "expense",
  "payment", "nilai_transaksi", "omzet", "pendapatan", "pengeluaran",
  "fee", "commission", "komisi", "gross", "net", "earning", "earnings",
  "balance", "saldo", "invoice", "tagihan", "bill",
];

// Column name keywords indicating percentage
const PERCENTAGE_KEYWORDS = [
  "percent", "percentage", "persentase", "persen", "rate", "ratio",
  "margin", "tax", "pajak", "discount", "diskon", "interest",
  "bunga", "growth", "pertumbuhan", "yield", "return", "roi",
  "efficiency", "efisiensi", "rate", "tarif",
  "conversion", "konversi", "utilization", "utilisasi",
];

// Column name keywords indicating year
const YEAR_KEYWORDS = [
  "year", "tahun", "thn", "y", "t",
];

// Column name keywords indicating count/quantity (plain numbers)
const COUNT_KEYWORDS = [
  "quantity", "qty", "count", "jumlah", "units", "stok", "stock",
  "age", "umur", "id", "sku", "kode", "nomor", "no",
  "order_id", "customer_id", "product_id", "user_id",
  "employee_id", "transaction_id", "id_", "score", "skor",
  "nilai", "rank", "peringkat", "index", "indeks",
];

/**
 * Determines the display format for a column based on its name.
 */
export function detectColumnFormat(columnName: string): "currency" | "percentage" | "year" | "number" {
  const name = columnName.toLowerCase().trim();

  // Check identifier/long number patterns first (e.g., id columns)
  if (COUNT_KEYWORDS.some((kw) => name === kw || name.endsWith(`_${kw}`) || name.startsWith(`${kw}_`) || name.includes(kw))) {
    return "number";
  }

  // Check year
  if (YEAR_KEYWORDS.some((kw) => name === kw || name.endsWith(`_${kw}`) || name.startsWith(`${kw}_`) || name.includes(kw))) {
    return "year";
  }

  // Check percentage
  if (PERCENTAGE_KEYWORDS.some((kw) => name.includes(kw))) {
    return "percentage";
  }

  // Check currency
  if (CURRENCY_KEYWORDS.some((kw) => name.includes(kw))) {
    return "currency";
  }

  return "number";
}

/**
 * Formats a numeric value based on the detected column format.
 */
export function formatValueByColumn(
  value: string | number,
  columnName: string
): string {
  if (value === null || value === undefined || value === "") return "";

  const strValue = String(value).replace(/[$,Rp\s]/g, "").trim();
  const num = Number(strValue);

  if (isNaN(num)) return String(value);

  const format = detectColumnFormat(columnName);

  switch (format) {
    case "currency":
      return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
    case "percentage": {
      // Preserve decimal precision if the original value has decimals
      const strV = String(value);
      const decimalPlaces = strV.includes(".") ? strV.split(".")[1]?.length || 0 : 0;
      if (decimalPlaces > 0) {
        return `${num.toLocaleString("id-ID", { minimumFractionDigits: decimalPlaces, maximumFractionDigits: decimalPlaces })}%`;
      }
      return `${num.toLocaleString("id-ID")}%`;
    }
    case "year":
      return Math.round(num).toString();
    case "number":
    default:
      // Check if it's a whole number
      if (num === Math.floor(num)) {
        return num.toLocaleString("id-ID");
      }
      return num.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

/**
 * Formats a KPI value based on its format property.
 */
export function formatKPIValue(
  value: number,
  format: "currency" | "number" | "percentage" | "string",
  prefix?: string,
  suffix?: string
): string {
  let formatted: string;

  switch (format) {
    case "currency":
      formatted = `Rp ${Math.round(value).toLocaleString("id-ID")}`;
      break;
    case "percentage":
      // Preserve original decimal precision; if it's a whole number don't add decimals
      if (value === Math.floor(value)) {
        formatted = `${value}%`;
      } else {
        // Find how many decimal places to keep
        const strVal = String(value);
        const decimalPlaces = strVal.includes(".") ? strVal.split(".")[1]?.length || 1 : 1;
        formatted = `${value.toFixed(decimalPlaces)}%`;
      }
      break;
    case "number":
      formatted = value.toLocaleString("id-ID");
      break;
    case "string":
    default:
      formatted = String(value);
      break;
  }

  if (prefix && format !== "currency") {
    formatted = `${prefix}${formatted}`;
  }
  if (suffix && format !== "percentage") {
    formatted = `${formatted}${suffix}`;
  }

  return formatted;
}