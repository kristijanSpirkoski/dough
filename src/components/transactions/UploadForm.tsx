'use client';

import { useState } from 'react';
import { detectBank, type BankSource } from '@/lib/detect-bank';

interface UploadFormProps {
  onSuccess: () => void;
}

interface FileWithBank {
  file: File;
  bank: BankSource | null;
  detectionError?: string;
}

interface UploadResult {
  filename: string;
  success: boolean;
  importedCount?: number;
  totalRows?: number;
  error?: string;
}

export default function UploadForm({ onSuccess }: UploadFormProps) {
  const [filesWithBank, setFilesWithBank] = useState<FileWithBank[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<UploadResult[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const filesData: FileWithBank[] = [];

    for (const file of selectedFiles) {
      try {
        const content = await file.text();
        const detectedBank = detectBank(content, file.name);

        if (!detectedBank) {
          filesData.push({
            file,
            bank: null,
            detectionError: 'Could not detect bank from columns or filename',
          });
        } else {
          filesData.push({
            file,
            bank: detectedBank,
          });
        }
      } catch (err) {
        filesData.push({
          file,
          bank: null,
          detectionError: (err as Error).message,
        });
      }
    }

    setFilesWithBank(filesData);
  };

  const handleBankChange = (index: number, bank: BankSource) => {
    const updated = [...filesWithBank];
    updated[index].bank = bank;
    setFilesWithBank(updated);
  };

  const handleRemoveFile = (index: number) => {
    setFilesWithBank(filesWithBank.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (filesWithBank.length === 0) return;

    setLoading(true);
    setResults([]);

    const uploadResults: UploadResult[] = [];

    for (const { file, bank } of filesWithBank) {
      if (!bank) {
        uploadResults.push({
          filename: file.name,
          success: false,
          error: 'Bank not detected and not selected',
        });
        continue;
      }

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bankSource', bank);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          uploadResults.push({
            filename: file.name,
            success: false,
            error: data.error || 'Upload failed',
          });
        } else {
          uploadResults.push({
            filename: file.name,
            success: true,
            importedCount: data.importedCount,
            totalRows: data.totalRows,
          });
        }
      } catch (err) {
        uploadResults.push({
          filename: file.name,
          success: false,
          error: (err as Error).message,
        });
      }
    }

    setResults(uploadResults);
    setFilesWithBank([]);
    (e.target as HTMLFormElement).reset();
    onSuccess();
    setLoading(false);
  };

  const successCount = results.filter((r) => r.success).length;
  const totalImported = results.reduce((sum, r) => sum + (r.importedCount || 0), 0);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold mb-4">Import Bank Statements</h2>

      {results.length > 0 && (
        <div className="mb-4 space-y-2">
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded">
            <p className="font-semibold">Upload Summary</p>
            <p className="text-sm">
              {successCount} of {results.length} files imported successfully
            </p>
            <p className="text-sm">{totalImported} transactions imported total</p>
          </div>

          {results.map((result, idx) => (
            <div
              key={idx}
              className={`px-4 py-2 rounded text-sm ${
                result.success
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}
            >
              <p>
                <span className="font-medium">{result.filename}</span>
                {result.success && ` - ${result.importedCount} transactions`}
                {!result.success && ` - Error: ${result.error}`}
              </p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CSV Files
          </label>
          <input
            type="file"
            accept=".csv"
            multiple
            onChange={handleFileChange}
            className="w-full rounded border-gray-300 border px-3 py-2"
            disabled={loading}
          />
          {filesWithBank.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              Selected: {filesWithBank.length} file{filesWithBank.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {filesWithBank.length > 0 && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Bank Detection
            </label>
            {filesWithBank.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.file.name}</p>
                  {item.detectionError ? (
                    <p className="text-xs text-red-600">{item.detectionError}</p>
                  ) : (
                    <p className="text-xs text-green-600">✓ Detected: {item.bank}</p>
                  )}
                </div>
                <select
                  value={item.bank || ''}
                  onChange={(e) => handleBankChange(idx, e.target.value as BankSource)}
                  className="text-sm rounded border-gray-300 border px-2 py-1"
                >
                  <option value="">Select bank</option>
                  <option value="barclays">Barclays</option>
                  <option value="amex">Amex</option>
                  <option value="revolut">Revolut</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(idx)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={
            loading ||
            filesWithBank.length === 0 ||
            filesWithBank.some((f) => !f.bank)
          }
          className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
}
