'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, ArrowLeft, Printer } from 'lucide-react';

interface PageProps {
  params: {
    submissionId: string;
  };
}

export default function ViewRequestPage({ params }: PageProps) {
  const submissionId = params.submissionId;
  const formRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState('');
  const [submissionData, setSubmissionData] = useState<any>(null);
  const [status, setStatus] = useState('Pending');
  const [error, setError] = useState('');

  // --- 1. FETCH SUBMISSION ---
  useEffect(() => {
    async function fetchSubmission() {
      if (!submissionId) return;
      try {
        const res = await fetch(`/api/submissions/${submissionId}`);
        if (!res.ok) throw new Error('Submission not found');
        const data = await res.json();
        
        setHtmlContent(data.template.HtmlContent || '');
        
        let parsedData = data.submission.FormData;
        if (typeof parsedData === 'string') {
            try { parsedData = JSON.parse(parsedData); } 
            catch (e) { parsedData = {}; }
        }
        setSubmissionData(parsedData);
        setStatus(data.submission.CurrentStatus || 'Pending');
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchSubmission();
  }, [submissionId]);

  // --- 2. HYDRATE FORM (The Fix) ---
  useEffect(() => {
    if (!formRef.current || !submissionData || !htmlContent) return;
    const container = formRef.current;

    // A. Clean up builder tools
    container.querySelectorAll('.comp-tools, .role-indicator, .remove-opt, .cb-tools, .sig-tools').forEach(el => el.remove());

    // B. Disable interaction but keep styles
    container.querySelectorAll('*').forEach(el => {
        el.removeAttribute('onclick');
        el.removeAttribute('onchange');
        if (el.getAttribute('contenteditable')) {
             el.setAttribute('contenteditable', 'false');
             el.classList.add('non-editable-label');
        }
    });

    // C. Fill Inputs & Checkboxes (IMPROVED LOGIC)
    const inputs = container.querySelectorAll('input, select, textarea');
    inputs.forEach((input: any) => {
      // 1. ROBUST KEY FINDING
      // We try multiple sources to find the key used to save the data
      let key = input.getAttribute('data-autofill') 
             || input.getAttribute('name')
             || input.id;
             
      // If no attribute key, try finding labels (Before or After)
      if (!key) {
          const prevText = input.previousElementSibling?.textContent?.trim();
          const nextText = input.nextElementSibling?.textContent?.trim();
          // Checkboxes often have labels AFTER (next), Text inputs BEFORE (prev)
          key = prevText || nextText;
      }

      // 2. FILL DATA
      if (key && submissionData[key] !== undefined) {
        const savedValue = submissionData[key];

        if (input.type === 'checkbox' || input.type === 'radio') {
           // For checkboxes, the saved value might be "true", "on", "Checked", or the Label Text
           const label = input.nextElementSibling?.textContent?.trim();
           
           // Loose comparison to catch all variations of "Checked"
           const isChecked = 
                savedValue === true || 
                savedValue === 'true' || 
                savedValue === 'on' || 
                savedValue === 'Checked' || 
                (label && savedValue === label);

           if (isChecked) {
             input.checked = true;
             input.setAttribute('checked', 'checked'); // Important for print/rendering
           }
        } else {
           // Standard Inputs
           input.value = savedValue;
           input.setAttribute('value', savedValue);
           if (input.tagName === 'TEXTAREA') input.innerHTML = savedValue;
        }
      }
      
      // 3. LOCK FIELDS (Read-Only Styling)
      if (input.type !== 'checkbox' && input.type !== 'radio') {
          input.setAttribute('readonly', 'true');
          input.style.cursor = 'default';
          input.style.color = '#000'; 
      } else {
          input.disabled = true; // Disable checking/unchecking
          input.style.opacity = '1'; // Ensure it doesn't look faded
      }
    });

    // D. Fill Signatures
    Object.keys(submissionData).forEach(key => {
        if (key.startsWith('sig_')) {
            // Attempt to find by ID
            let block = container.querySelector(`#${key}`);
            
            // FALLBACK: If ID not found (due to random generation), try finding partial matches? 
            // Note: If you used random IDs in submission without saving them to template, 
            // this part will fail. Ensure your Template HTML has static IDs for signatures.
            
            if (block) {
                // Clear existing
                const existingPreview = block.querySelector('.sig-preview');
                if(existingPreview) existingPreview.remove();

                // Create wrapper
                const newDiv = document.createElement('div');
                newDiv.className = 'sig-preview';
                newDiv.style.position = 'absolute';
                newDiv.style.bottom = '15px';
                newDiv.style.left = '0';
                newDiv.style.width = '100%';
                newDiv.style.textAlign = 'center';
                newDiv.style.pointerEvents = 'none';
                
                // Add Image
                newDiv.innerHTML = `<img src="${submissionData[key]}" style="max-height:60px; display:inline-block;" />`;
                block.appendChild(newDiv);
            } else {
                console.warn(`Signature block with ID ${key} not found in template HTML.`);
            }
        }
    });

  }, [htmlContent, submissionData]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  if (error) return (
    <div className="h-screen flex flex-col items-center justify-center text-slate-500">
        <p className="mb-4 text-lg">{error}</p>
        <button onClick={() => window.location.href = '/dashboard/requests'} className="text-blue-600 hover:underline">Return to List</button>
    </div>
  );

  const getStatusBadge = (s: string) => {
      switch(s) {
          case 'Approved': return 'bg-green-100 text-green-700 border-green-200';
          case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
          default: return 'bg-orange-100 text-orange-700 border-orange-200';
      }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
        {/* TOP BAR */}
        <div className="w-full max-w-[210mm] flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => window.location.href = '/dashboard/requests'} 
                    className="text-gray-600 hover:text-blue-600 flex items-center gap-2"
                >
                    <ArrowLeft size={20}/> Back
                </button>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${getStatusBadge(status)}`}>
                    {status}
                </span>
            </div>
            
            <button onClick={() => window.print()} className="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 flex items-center gap-2">
                <Printer size={18}/> Print
            </button>
        </div>

        {/* PAPER RENDERER */}
        <div className="paper-renderer shadow-xl bg-white">
            <div 
                ref={formRef}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
                className="generated-form-content"
            />
        </div>

        {/* --- STYLES (MATCHING DYNAMIC REQUEST PAGE) --- */}
        <style jsx global>{`
            .paper-renderer {
                width: 210mm; min-height: 297mm; background: white; margin: 0 auto;
                padding: 10mm 10mm; box-sizing: border-box; font-family: Arial, sans-serif;
                font-size: 11px; color: #000;
            }
            .header-section { text-align: center; margin-bottom: 10px; position: relative; }
            .header-top-row { display: flex; justify-content: space-between; font-size: 9px; font-style: italic; margin-bottom: 5px; }
            .header-content-block { display: flex; align-items: center; justify-content: center; gap: 10px; }
            .logo-img { width: 60px; height: 60px; }
            .header-text-stack { text-align: center; line-height: 1.2; }
            .layout-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
            .layout-table td { border: 1px solid #000; vertical-align: top; }
            .hb-input { width: 100%; border: none; border-bottom: 1px solid #ccc; font-family: 'Courier New', monospace; font-weight: bold; font-size: 12px; padding: 2px 0; background: transparent; }
            .form-label { font-weight: bold; font-size: 10px; text-transform: uppercase; display: block; color: #333; }
            .cb-row { display: flex; align-items: flex-start; margin-bottom: 4px; }
            .cb-row input[type="checkbox"] { margin-right: 6px; margin-top: 2px; }
            .flex-line-input { border: none; border-bottom: 1px solid #000; margin-left: 5px; flex: 1; font-size: 11px; min-width: 50px; }
            .component-wrapper { position: relative; padding: 0 !important; border: none !important; }
            .role-indicator { display: none !important; }
            .signature-block { min-height: 60px; position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
            .sig-preview { position: absolute; bottom: 20px; left: 0; right: 0; pointer-events: none; }
            .layout-grid { width: 100%; border-collapse: collapse; margin-bottom: -1px; table-layout: fixed; box-sizing: border-box; }
            .layout-grid td { border: 1px solid #000; vertical-align: top; padding: 0; min-height: 30px; position: relative; }
            .drop-zone { min-height: 30px; padding: 5px; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; }
            .vertical-field-container { width: 100%; margin-bottom: 4px; }
            .vertical-input { width: 100%; border: none; border-bottom: 1px solid #000; background: transparent; font-size: inherit; padding: 0 5px; outline: none; box-sizing: border-box; color: black; }
            @media print {
                body { background: white; }
                .paper-renderer { box-shadow: none; margin: 0; padding: 0; width: 100%; }
                button { display: none !important; }
            }
        `}</style>
    </div>
  );
}