import Papa from 'papaparse';

export type BankSource = 'barclays' | 'amex' | 'revolut';

// Define expected columns for each bank
const BANK_COLUMNS = {
  barclays: ['number', 'date', 'account', 'amount', 'subcategory', 'memo'],
  amex: ['date', 'description', 'amount'],
  revolut: ['type', 'product', 'started date', 'completed date', 'description', 'amount', 'fee', 'currency', 'state', 'balance'],
};

export function detectBank(csvContent: string, filename?: string): BankSource | null {
  // Try column detection first
  const detectedByColumns = detectByColumns(csvContent);
  if (detectedByColumns) {
    return detectedByColumns;
  }

  // Fall back to filename detection
  if (filename) {
    return detectByFilename(filename);
  }

  return null;
}

function detectByColumns(csvContent: string): BankSource | null {
  // Parse just the header row
  const results = Papa.parse(csvContent, {
    header: false,
    skipEmptyLines: true,
    preview: 1, // Only parse first line
  });

  if (!results.data || results.data.length === 0) {
    return null;
  }

  const headers = (results.data[0] as string[]).map((h) =>
    h.trim().toLowerCase()
  );

  // Check each bank - require ALL expected columns to be present
  for (const [bank, expectedColumns] of Object.entries(BANK_COLUMNS)) {
    if (allColumnsMatch(headers, expectedColumns)) {
      return bank as BankSource;
    }
  }

  return null;
}

function allColumnsMatch(csvHeaders: string[], expectedColumns: string[]): boolean {
  // All expected columns must be found in the CSV headers (exact match after trim)
  return expectedColumns.every((expected) =>
    csvHeaders.some((header) => header === expected)
  );
}

function detectByFilename(filename: string): BankSource | null {
  const lowerFilename = filename.toLowerCase();

  if (lowerFilename.includes('barclays')) {
    return 'barclays';
  }
  if (lowerFilename.includes('amex')) {
    return 'amex';
  }
  if (lowerFilename.includes('revolut')) {
    return 'revolut';
  }

  return null;
}
