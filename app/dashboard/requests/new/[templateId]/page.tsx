'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, ArrowLeft, Save, Printer, X, PenTool, Edit3 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';

// --- TYPES ---
interface UserProfile {
  EmployeeID: string;
  FullName: string;
  Position: string;
  Office: string;
  Role: string;
}

export default function DynamicRequestPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = Number(params.templateId);
  
  const formRef = useRef<HTMLDivElement>(null);
  // Using native canvas ref
  const sigPadRef = useRef<HTMLCanvasElement>(null);

  // --- STATE ---
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [formName, setFormName] = useState('');
  const [editPersonalDetails, setEditPersonalDetails] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Signature Modal State
  const [isSigModalOpen, setIsSigModalOpen] = useState(false);
  const [activeSigBoxId, setActiveSigBoxId] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // --- 1. INITIAL LOAD ---
  useEffect(() => {
    async function init() {
      try {
        const profileRes = await fetch('/api/profile');
        if (profileRes.status === 401) { router.push('/login'); return; }
        const profileData = await profileRes.json();
        
        const user: UserProfile = {
            EmployeeID: profileData.user.EmployeeID,
            FullName: `${profileData.user.FirstName} ${profileData.user.MiddleName ? profileData.user.MiddleName[0] + '.' : ''} ${profileData.user.LastName}`.trim(),
            Position: profileData.user.PositionTitle || "N/A",
            Office: profileData.user.OfficeName || "N/A",
            Role: profileData.user.UserRole || "USER" 
        };
        setCurrentUser(user);

        const formRes = await fetch(`/api/forms/${templateId}`);
        if (!formRes.ok) throw new Error("Form not found");
        const formData = await formRes.json();
        
        if (formData.template) {
            setFormName(formData.template.FormName);
            const cleanHtml = prepareHtmlForUser(formData.template.HtmlContent);
            setHtmlContent(cleanHtml);
        }

      } catch (err) {
        console.error(err);
        setHtmlContent("<div style='padding:20px; text-align:center;'>Form Content Failed to Load. Please check API.</div>");
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [templateId, router]);

  // --- 2. PREPARE HTML ---
  const prepareHtmlForUser = (rawHtml: string) => {
      if (typeof window === 'undefined') return rawHtml;
      const parser = new DOMParser();
      const doc = parser.parseFromString(rawHtml, 'text/html');

      // Remove bad events and builder tools
      const elementsWithEvents = doc.querySelectorAll('*');
      elementsWithEvents.forEach(el => {
          el.removeAttribute('onchange');
          el.removeAttribute('onclick');
          el.removeAttribute('onmouseover');
          el.removeAttribute('onmouseout');
          el.removeAttribute('onmousedown');
          el.removeAttribute('onmouseup');
          
          if (el.classList.contains('comp-tools') || 
              el.classList.contains('remove-opt') || 
              el.classList.contains('cb-tools') ||
              el.classList.contains('sig-tools')) {
              el.remove();
          }
      });

      doc.querySelectorAll('[contenteditable]').forEach(el => {
          el.setAttribute('contenteditable', 'false');
          el.classList.add('non-editable-label');
          (el as HTMLElement).style.cursor = 'default';
          (el as HTMLElement).style.outline = 'none';
      });

      // Ensure all inputs are enabled initially (we will lock HR ones in useEffect)
      doc.querySelectorAll('input, select, textarea').forEach(el => {
          el.removeAttribute('disabled');
      });

      return doc.body.innerHTML;
  };

  // --- HELPER: SAVE DOM STATE TO HTML STRING ---
  const saveFormState = () => {
      if (!formRef.current) return;
      const inputs = formRef.current.querySelectorAll('input, select, textarea');
      inputs.forEach((input: any) => {
          if (input.type === 'checkbox' || input.type === 'radio') {
              if (input.checked) input.setAttribute('checked', 'checked');
              else input.removeAttribute('checked');
          } else if (input.tagName === 'TEXTAREA') {
              input.innerHTML = input.value;
          } else {
              input.setAttribute('value', input.value);
          }
      });
      setHtmlContent(formRef.current.innerHTML);
  };

  // --- 3. LOGIC: AUTO-FILL & PERMISSIONS ---
  useEffect(() => {
    if (!formRef.current || !currentUser) return;
    const container = formRef.current;

    // A. Auto-Fill Standard Fields
    container.querySelectorAll('input[data-autofill]').forEach((input: any) => {
        const rawKey = input.getAttribute('data-autofill');
        if (!rawKey) return;

        const key = rawKey.toLowerCase();

        if (key === 'salary') return; 

        let value = "";
        
        if (key === 'office') value = currentUser.Office;
        else if (key === 'position') value = currentUser.Position;
        else if (key === 'lastname' || key === 'last name') {
            value = currentUser.FullName.split(' ').pop() || "";
        }
        else if (key === 'firstname' || key === 'first name') {
            value = currentUser.FullName.split(' ')[0] || "";
        }
        else if (key === 'middlename' || key === 'middle name') {
             const parts = currentUser.FullName.split(' ');
             value = parts.length > 2 ? parts[1] : ""; 
        }
        else if (key === 'fullname' || key === 'full name') {
            value = currentUser.FullName;
        }

        // AUTO-FILL FIX: Overwrite if empty OR if value is the placeholder "(Auto)"
        if (value && (!input.value || input.value === "(Auto)")) {
            input.value = value;
        }

        if (value) {
            if (editPersonalDetails) {
                input.removeAttribute('readonly');
                input.style.backgroundColor = 'transparent';
                input.style.cursor = 'text';
            } else {
                input.setAttribute('readonly', 'true');
                input.style.backgroundColor = '#f9fafb';
                input.style.cursor = 'default';
            }
        }
    });

    // B. HR RESTRICTIONS 
    const hrWrappers = container.querySelectorAll('[data-role="hr"]');
    hrWrappers.forEach((section: any) => {
            section.style.opacity = '0.5';
            section.style.backgroundColor = '#f3f4f6'; 
            section.style.pointerEvents = 'none';      
            section.setAttribute('title', 'HR Use Only');

            section.querySelectorAll('input, select, textarea').forEach((inp: any) => {
                inp.disabled = true;
                inp.style.backgroundColor = '#e5e7eb'; 
            });
    });

    // C. Applicant Sections
    const applicantWrappers = container.querySelectorAll('[data-role="applicant"]');
    applicantWrappers.forEach((section: any) => {
            section.style.opacity = '1';
            section.style.backgroundColor = 'transparent';
            section.style.pointerEvents = 'auto'; 
            
            section.querySelectorAll('input, select, textarea').forEach((inp: any) => {
                if (!inp.hasAttribute('readonly')) {
                    inp.disabled = false;
                }
            });
    });

    // D. Signature Logic
    container.querySelectorAll('.signature-block').forEach((block: any) => {
        if (!block.id) block.id = 'sig_' + Math.random().toString(36).substr(2, 9);
        
        const newBlock = block.cloneNode(true);
        block.parentNode?.replaceChild(newBlock, block);

        newBlock.addEventListener('click', (e: Event) => {
            if (newBlock.closest('[data-role="hr"]')) return;
            e.stopPropagation();
            
            saveFormState(); // Save state before re-render
            
            setActiveSigBoxId(newBlock.id);
            setIsSigModalOpen(true);
        });

        (newBlock as HTMLElement).style.cursor = 'pointer';
        
        if (newBlock.innerText.toLowerCase().includes('applicant') || newBlock.parentElement?.getAttribute('data-role') === 'applicant') {
             const nameContainer = newBlock.querySelector('[id^="name_sig"]');
             if (nameContainer && (nameContainer.innerText.includes('NAME') || nameContainer.innerText.trim() === '')) {
                 nameContainer.innerText = currentUser.FullName.toUpperCase();
             }
             const posContainer = newBlock.querySelector('[id^="pos_sig"]');
             if (posContainer && (posContainer.innerText.includes('POSITION') || posContainer.innerText.trim() === '')) {
                 posContainer.innerText = currentUser.Position;
             }
        }
    });

  }, [htmlContent, currentUser, editPersonalDetails]);

  // --- 4. CANVAS DRAWING LOGIC ---
  const getEventPos = (canvas: HTMLCanvasElement, e: React.MouseEvent | React.TouchEvent) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    return {
        x: clientX - rect.left,
        y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = sigPadRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const pos = getEventPos(canvas, e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = sigPadRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    e.preventDefault(); 
    const pos = getEventPos(canvas, e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
      const canvas = sigPadRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // --- 5. SUBMIT WITH VALIDATION ---
  const handleSubmit = async () => {
      if (!formRef.current || !currentUser) return;

      let isFormValid = true;

      // 1. Validate Standard Inputs
      const requiredInputs = formRef.current.querySelectorAll('input[required], select[required], textarea[required], .component-wrapper[data-required="true"] input[type="text"], .component-wrapper[data-required="true"] input[type="date"]');
      
      requiredInputs.forEach((input: any) => {
          if (input.closest('[data-role="hr"]')) return; 
          if (input.type === 'checkbox' || input.type === 'radio') return;

          if (!input.value.trim() || input.value === "(Auto)") {
              isFormValid = false;
              input.style.borderBottom = '2px solid red';
              input.style.backgroundColor = '#fff0f0';
              
              input.addEventListener('input', function() {
                  input.style.borderBottom = '1px solid #ccc';
                  input.style.backgroundColor = 'transparent';
              }, { once: true });
          }
      });

      // 2. Validate Checkbox Groups
      const groupContainers = formRef.current.querySelectorAll('[data-group-req="true"], .component-wrapper[data-required="true"]');
      
      groupContainers.forEach((container: any) => {
          if (container.closest('[data-role="hr"]')) return;

          const checkboxes = container.querySelectorAll('input[type="checkbox"]');
          if (checkboxes.length > 0) {
              const isChecked = Array.from(checkboxes).some((cb: any) => cb.checked);
              if (!isChecked) {
                  isFormValid = false;
                  container.style.boxShadow = 'inset 0 0 0 2px red';
                  
                  checkboxes.forEach((cb: any) => {
                      cb.addEventListener('change', () => {
                          container.style.boxShadow = 'none';
                      }, { once: true });
                  });
              }
          }
      });

      // 3. Validate Signatures
      const sigBlocks = formRef.current.querySelectorAll('.signature-block[data-sign-req="true"]');
      sigBlocks.forEach((block: any) => {
          if (block.closest('[data-role="hr"]')) return;

          const hasSig = block.querySelector('.sig-preview img');
          if (!hasSig) {
              isFormValid = false;
              block.style.border = '2px dashed red';
              block.style.backgroundColor = '#fff0f0';
          }
      });

      if (!isFormValid) {
          alert("Please fill in all required fields (highlighted in red).");
          return;
      }

      // --- DATA GATHERING ---
      const inputs = formRef.current.querySelectorAll('input, select, textarea');
      const formData: Record<string, any> = {};

      inputs.forEach((input: any) => {
          if (input.closest('[data-role="hr"]')) return;

          let key = input.getAttribute('data-autofill') || input.previousElementSibling?.textContent?.trim() || "Field_" + Math.random().toString(36).substr(2, 5);
          
          if (input.type === 'checkbox' || input.type === 'radio') {
              if (input.checked) {
                  const label = input.nextElementSibling?.textContent?.trim() || "Checked";
                  formData[key] = label;
              }
          } else {
              formData[key] = input.value;
          }
      });

      const signatures = formRef.current.querySelectorAll('.sig-preview img');
      signatures.forEach((img: any) => {
          const parentId = img.closest('.signature-block')?.id;
          if (parentId && !img.closest('[data-role="hr"]')) {
              formData[parentId] = img.src;
          }
      });

      console.log("Submitting:", formData);

      setSubmitting(true);
      try {
          const res = await fetch('/api/submissions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  templateId,
                  employeeId: currentUser.EmployeeID,
                  formData
              })
          });
          if (!res.ok) throw new Error("Submission Failed");
          alert("Success!");
          // FIX: Redirect to the correct, new page (previously my-requests)
          router.push('/dashboard/requests'); 
      } catch (e) {
          alert("Error submitting form");
      } finally {
          setSubmitting(false);
      }
  };

  // --- 6. HANDLE SIGNATURE SAVE ---
  const handleSaveSignature = () => {
      if (!sigPadRef.current) return;
      
      const canvas = sigPadRef.current;
      const dataUrl = canvas.toDataURL('image/png');
      
      if (activeSigBoxId && formRef.current) {
          const block = formRef.current.querySelector(`#${activeSigBoxId}`);
          
          if (block) {
              (block as HTMLElement).style.border = '';
              (block as HTMLElement).style.backgroundColor = 'transparent';

              const previewDiv = block.querySelector('.sig-preview');
              const imgTag = `<img src="${dataUrl}" style="max-height:60px; display:block; margin:0 auto;" />`;

              if (previewDiv) {
                  previewDiv.innerHTML = imgTag;
              } else {
                  const newPreview = document.createElement('div');
                  newPreview.className = 'sig-preview';
                  newPreview.style.position = 'absolute';
                  newPreview.style.bottom = '15px';
                  newPreview.style.left = '0';
                  newPreview.style.width = '100%';
                  newPreview.innerHTML = imgTag;
                  block.appendChild(newPreview);
              }
              saveFormState();
          }
      }
      setIsSigModalOpen(false);
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center">
        {/* TOP BAR */}
        <div className="w-full max-w-[210mm] flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
                <button onClick={() => router.back()} className="text-gray-600 hover:text-blue-600 flex items-center gap-2">
                    <ArrowLeft size={20}/> Back
                </button>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-white px-3 py-1.5 rounded-md shadow-sm border border-gray-200 cursor-pointer hover:bg-slate-50 select-none">
                    <input 
                        type="checkbox" 
                        checked={editPersonalDetails} 
                        onChange={(e) => setEditPersonalDetails(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                    />
                    <Edit3 size={14} className="text-slate-500"/>
                    Edit Personal Details
                </label>
            </div>

            <div className="flex gap-3">
                <button onClick={() => window.print()} className="bg-gray-600 text-white px-4 py-2 rounded shadow hover:bg-gray-700 flex items-center gap-2">
                    <Printer size={18}/> Print
                </button>
                <button onClick={handleSubmit} disabled={submitting} className="bg-blue-600 text-white px-6 py-2 rounded shadow hover:bg-blue-700 flex items-center gap-2">
                    {submitting ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
                    Submit Request
                </button>
            </div>
        </div>

        {/* --- FORM RENDERER --- */}
        <div className="paper-renderer shadow-2xl">
            <div 
                ref={formRef}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
                className="generated-form-content"
            />
        </div>

        {/* SIGNATURE MODAL */}
        {isSigModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
                    <div className="p-4 border-b flex justify-between bg-gray-50">
                        <h3 className="font-bold text-gray-700">Add Signature</h3>
                        <button onClick={() => setIsSigModalOpen(false)}><X size={20}/></button>
                    </div>
                    <div className="p-4 bg-gray-100">
                        <div className="bg-white border-2 border-dashed border-gray-300 rounded h-40 relative touch-none">
                            <canvas
                                ref={sigPadRef}
                                width={400}
                                height={160}
                                className="w-full h-full cursor-crosshair"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={stopDrawing}
                                onMouseLeave={stopDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={stopDrawing}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-2 text-center">Draw your signature above</p>
                    </div>
                    <div className="p-4 border-t flex justify-end gap-2">
                        <button onClick={clearSignature} className="px-4 py-2 text-gray-600 text-sm hover:bg-gray-100 rounded">Clear</button>
                        <button onClick={handleSaveSignature} className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">Apply Signature</button>
                    </div>
                </div>
            </div>
        )}

        <style jsx global>{`
            /* 1. PAPER LAYOUT */
            .paper-renderer {
                width: 210mm;
                min-height: 297mm;
                background: white;
                margin: 0 auto;
                padding: 10mm 10mm;
                box-sizing: border-box;
                font-family: Arial, sans-serif;
                font-size: 11px;
                color: #000;
            }

            /* 2. HEADER STYLES */
            .header-section {
                text-align: center;
                margin-bottom: 10px;
                position: relative;
            }
            .header-top-row {
                display: flex;
                justify-content: space-between;
                font-size: 9px;
                font-style: italic;
                margin-bottom: 5px;
            }
            .header-content-block {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
            }
            .logo-img {
                width: 60px;
                height: 60px;
            }
            .header-text-stack {
                text-align: center;
                line-height: 1.2;
            }

            /* 3. TABLE LAYOUTS */
            .layout-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 0;
            }
            .layout-table td {
                border: 1px solid #000;
                vertical-align: top;
            }
            
            /* 4. INPUTS */
            .hb-input {
                width: 100%;
                border: none;
                border-bottom: 1px solid #ccc;
                font-family: 'Courier New', monospace;
                font-weight: bold;
                font-size: 12px;
                padding: 2px 0;
                background: transparent;
            }
            .hb-input:focus {
                outline: none;
                border-bottom: 1px solid blue;
                background: #f0f8ff;
            }
            .form-label {
                font-weight: bold;
                font-size: 10px;
                text-transform: uppercase;
                display: block;
                color: #333;
            }
            .non-editable-label {
                cursor: default;
                user-select: none;
            }

            /* 5. CHECKBOX GROUPS */
            .cb-row {
                display: flex;
                align-items: flex-start;
                margin-bottom: 4px;
            }
            .cb-row input[type="checkbox"] {
                margin-right: 6px;
                margin-top: 2px;
            }
            .flex-line-input {
                border: none;
                border-bottom: 1px solid #000;
                margin-left: 5px;
                flex: 1;
                font-size: 11px;
                min-width: 50px;
            }

            /* 6. COMPONENT WRAPPERS */
            .component-wrapper {
                position: relative;
                padding: 0 !important; 
                border: none !important;
            }
            /* Style for HR Badge */
            .role-indicator {
                display: none !important;
            }

            /* 7. SIGNATURE BLOCK */
            .signature-block {
                min-height: 60px;
                position: relative;
                display: flex;
                flex-direction: column;
                justify-content: flex-end;
                align-items: center;
            }
            .sig-preview {
                position: absolute;
                bottom: 20px;
                left: 0;
                right: 0;
                pointer-events: none;
            }

            /* 8. GRID SYSTEM */
            .layout-grid {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: -1px;
                table-layout: fixed;
                box-sizing: border-box;
            }

            .layout-grid td {
                border: 1px solid #000;
                vertical-align: top;
                padding: 0;
                min-height: 30px;
                position: relative;
            }

            .drop-zone {
                min-height: 30px;
                padding: 5px;
                height: 100%;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
            }

            /* 9. SMART INPUT STYLES */
            .vertical-field-container {
                width: 100%;
                margin-bottom: 4px;
            }

            .vertical-input {
                width: 100%;
                border: none;
                border-bottom: 1px solid #000;
                background: transparent;
                font-size: inherit;
                padding: 0 5px;
                outline: none;
                box-sizing: border-box;
                color: black;
            }

            .vertical-input:focus {
                background: #f0f8ff;
                border-bottom: 1px solid blue;
            }

            .rich-text-content {
                outline: none;
                min-height: 15px;
            }

            /* PRINT MEDIA QUERY */
            @media print {
                body { background: white; }
                .paper-renderer { box-shadow: none; margin: 0; padding: 0; width: 100%; }
                button { display: none !important; }
                .role-indicator { display: none !important; }
            }
        `}</style>
    </div>
  );
}