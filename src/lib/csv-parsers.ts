import Papa from 'papaparse';

export interface RawTransactionData {
  date: string;
  amount: string;
  description: string;
  merchant?: string;
  rawData: Record<string, any>;
}

export function parseBarclaysCSV(csvContent: string): RawTransactionData[] {
  const results = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  return results.data
    .filter((row: any) => row.Date && row.Amount)
    .map((row: any) => {
      const [day, month, year] = row.Date.split('/');
      return {
        date: `${year}-${month}-${day}`,
        amount: row.Amount.toString(),
        description: row.Memo?.trim() || 'Transaction',
        merchant: row.Subcategory?.trim() || undefined,
        rawData: row,
      };
    });
}

export function parseAmexCSV(csvContent: string): RawTransactionData[] {
  const results = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  return results.data
    .filter((row: any) => row.Date && row.Amount)
    .map((row: any) => {
      const [day, month, year] = row.Date.split('/');
      return {
        date: `${year}-${month}-${day}`,
        amount: row.Amount.toString(),
        description: row.Description?.trim() || 'Transaction',
        merchant: extractMerchant(row.Description),
        rawData: row,
      };
    });
}

export function parseRevolutCSV(csvContent: string): RawTransactionData[] {
  const results = Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  return results.data
    .filter((row: any) => row['Started Date'] && row.Amount)
    .map((row: any) => {
      const startedDate = row['Started Date'];
      const date = startedDate.split('T')[0];
      return {
        date,
        amount: row.Amount.toString(),
        description: row.Description?.trim() || 'Transaction',
        merchant: row.Description?.trim() || undefined,
        rawData: row,
      };
    });
}

function extractMerchant(description: string): string | undefined {
  if (!description) return undefined;
  const parts = description.split(/\s+/);
  return parts.length > 0 ? parts[0] : undefined;
}

export function parseCSV(
  csvContent: string,
  bankSource: 'barclays' | 'amex' | 'revolut'
): RawTransactionData[] {
  switch (bankSource) {
    case 'barclays':
      return parseBarclaysCSV(csvContent);
    case 'amex':
      return parseAmexCSV(csvContent);
    case 'revolut':
      return parseRevolutCSV(csvContent);
    default:
      throw new Error(`Unknown bank source: ${bankSource}`);
  }
}
