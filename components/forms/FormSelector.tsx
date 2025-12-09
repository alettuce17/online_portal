// File: src/components/forms/FormSelector.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Loader2, ChevronRight, AlertCircle, ArrowRight } from 'lucide-react';

interface FormTemplate {
  TemplateID: number;
  FormName: string;
  Description: string;
}

export default function FormSelector() {
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/forms')
      .then(res => res.json())
      .then(data => setTemplates(data.templates || []))
      .catch(err => console.error("Failed to load forms", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <Loader2 className="w-10 h-10 animate-spin mb-4 text-blue-600" />
      <p>Loading available forms...</p>
    </div>
  );

  return (
    <div>
      {templates.length === 0 ? (
        <div className="p-12 bg-white border border-slate-200 rounded-2xl text-center text-slate-500 flex flex-col items-center">
           <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
             <AlertCircle className="w-8 h-8 text-slate-300" />
           </div>
           <h3 className="text-lg font-bold text-slate-700 mb-1">No Forms Available</h3>
           <p>There are currently no active form templates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((t) => (
            <Link key={t.TemplateID} href={`/dashboard/requests/new/${t.TemplateID}`}>
              <div className="group bg-white p-6 rounded-2xl border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer h-full flex flex-col relative overflow-hidden">
                
                {/* Hover Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 flex flex-col h-full">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-sm">
                    <FileText size={26} />
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-700 transition-colors">
                    {t.FormName}
                  </h3>
                  
                  <p className="text-sm text-slate-500 leading-relaxed mb-6 flex-grow">
                    {t.Description || "No description available."}
                  </p>
                  
                  <div className="flex items-center text-blue-600 font-semibold text-sm mt-auto group-hover:translate-x-1 transition-transform">
                    Start Application <ArrowRight size={16} className="ml-2" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}