// File: src/components/forms/FormRunner.tsx
'use client';

import React, { useState } from 'react';
import { Loader2, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export type FormField = {
  id: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'select' | 'checkbox';
  required?: boolean;
  options?: string[];
  defaultValue?: string;
  map_to?: string;
};

interface FormRunnerProps {
  templateId: number;
  formName: string;
  schema: FormField[];
  employeeId: string;
}

export default function FormRunner({ templateId, formName, schema, employeeId }: FormRunnerProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Initialize defaults
  React.useState(() => {
    const initial: Record<string, any> = {};
    schema.forEach(field => {
      if (field.defaultValue) initial[field.id] = field.defaultValue;
    });
    setFormData(initial);
  });

  const handleChange = (id: string, value: any) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId,
          employeeId,
          formData
        }),
      });

      if (!res.ok) throw new Error('Submission failed');
      
      setSuccess(true);
      setTimeout(() => router.push('/dashboard/requests'), 2000);
    } catch (err) {
      setError('Failed to submit form. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-emerald-100">
        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800">Request Submitted!</h2>
        <p className="text-gray-500 mt-2">Redirecting to your requests...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">{formName}</h2>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {schema.map((field) => (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            
            {field.type === 'textarea' ? (
              <textarea
                required={field.required}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                onChange={(e) => handleChange(field.id, e.target.value)}
                defaultValue={field.defaultValue}
              />
            ) : field.type === 'select' ? (
              <select
                required={field.required}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white"
                onChange={(e) => handleChange(field.id, e.target.value)}
              >
                <option value="">Select an option</option>
                {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            ) : (
              <input
                type={field.type}
                required={field.required}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => handleChange(field.id, e.target.value)}
                defaultValue={field.defaultValue}
              />
            )}
          </div>
        ))}

        <div className="pt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-all shadow-md flex items-center"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
            Submit Request
          </button>
        </div>
      </form>
    </div>
  );
}