// File: src/app/dashboard/requests/new/page.tsx
'use client';

import React from 'react';
import FormSelector from '@/components/forms/FormSelector';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function NewRequestPage() {
  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link 
          href="/dashboard/requests"
          className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 mb-4 transition-colors"
        >
          <ChevronLeft size={16} className="mr-1" /> Back to My Requests
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create New Request</h1>
        <p className="text-slate-500 mt-2 text-lg">Select a form template below to start your application.</p>
      </div>

      {/* The Grid of Forms */}
      <FormSelector />
    </div>
  );
}