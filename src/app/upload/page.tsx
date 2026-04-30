'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import UploadForm from '@/components/transactions/UploadForm';

export default function UploadPage() {
  const router = useRouter();

  const handleUploadSuccess = () => {
    router.push('/transactions');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Import Transactions</h1>
        <p className="text-gray-600 mb-8">
          Upload CSV files from your bank to import transactions
        </p>

        <div className="bg-white rounded-lg shadow p-8">
          <UploadForm onSuccess={handleUploadSuccess} />
        </div>

        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h2 className="font-semibold text-blue-900 mb-2">Supported Banks</h2>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Barclays</li>
            <li>• Amex</li>
            <li>• Revolut</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
