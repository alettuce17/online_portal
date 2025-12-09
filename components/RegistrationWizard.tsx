"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, User, Mail, Lock, CheckCircle, AlertCircle, LogIn, ShieldCheck, KeyRound, ArrowRight, Clock, Phone, MapPin, AlertTriangle } from 'lucide-react';

type Step = 'CHECK_ID' | 'VERIFY_EMAIL' | 'ENTER_CODE' | 'COMPLETE_PROFILE' | 'SUCCESS';

export default function RegistrationWizard() {
  const [step, setStep] = useState<Step>('CHECK_ID');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 5 Minute Expiration Logic
  const [codeSentTime, setCodeSentTime] = useState<number | null>(null);

  // Real-time age calculation for the UI warning
  const [calculatedAge, setCalculatedAge] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    employeeId: '',
    email: '',
    verificationCode: '',
    sentCode: '', 
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'Male',
    civilStatus: 'Single',
    contactNumber: '',
    address: '',
    password: '',
    confirmPassword: ''
  });

  // Effect to calculate age whenever DOB changes
  useEffect(() => {
    if (formData.dateOfBirth) {
        const birthDate = new Date(formData.dateOfBirth);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        setCalculatedAge(age);
    } else {
        setCalculatedAge(null);
    }
  }, [formData.dateOfBirth]);

  // --- VALIDATION LOGIC ---
  const validateProfile = (): string | null => {
    // 1. AGE CHECK REMOVED (Soft Check Only)
    // We no longer return an error here, we just rely on the UI warning.
    
    // 2. NAME VALIDATION (Strict: No numbers, no symbols)
    const nameRegex = /^[a-zA-Z\s'-]{2,50}$/;
    
    if (!nameRegex.test(formData.firstName)) return "First Name is invalid (Letters only, min 2 chars).";
    if (!nameRegex.test(formData.lastName)) return "Last Name is invalid (Letters only, min 2 chars).";
    if (formData.middleName && !nameRegex.test(formData.middleName)) return "Middle Name is invalid.";

    // 3. CONTACT NUMBER (Must be 11 digits)
    const phoneRegex = /^09\d{9}$/;
    if (!phoneRegex.test(formData.contactNumber)) return "Contact number must be 11 digits and start with '09'.";

    // 4. ADDRESS
    if (formData.address.trim().length < 5) return "Please enter a valid home address.";

    // 5. PASSWORD COMPLEXITY
    const passwordComplexity = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordComplexity.test(formData.password)) {
      return "Password must have 1 Uppercase, 1 Lowercase, and 1 Number.";
    }

    if (formData.password !== formData.confirmPassword) return "Passwords do not match.";

    return null; // No blocking errors
  };

  // Helper to restrict typing numbers in name fields
  const handleNameInput = (field: string, value: string) => {
    if (value === '' || /^[a-zA-Z\s'-]+$/.test(value)) {
      setFormData({ ...formData, [field]: value });
    }
  };

  // --- HANDLERS ---
  const handleCheckId = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/verify-employee', {
        method: 'POST',
        body: JSON.stringify({ employeeId: formData.employeeId }),
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.status === 'NOT_FOUND') setError('Employee ID not found.');
      else if (data.status === 'ALREADY_REGISTERED') setError('Account already exists. Please log in.');
      else if (data.status === 'VERIFIED_ID_ONLY') setStep('VERIFY_EMAIL');
      else setError(data.message || 'Verification failed.');
    } catch (err) { setError('Connection error.'); } finally { setLoading(false); }
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const checkRes = await fetch('/api/check-email', {
          method: 'POST',
          body: JSON.stringify({ email: formData.email, employeeId: formData.employeeId }),
          headers: { 'Content-Type': 'application/json' }
      });
      if (!checkRes.ok) throw new Error('Error checking email');
      const checkData = await checkRes.json();
      if (!checkData.isAvailable) {
          setError('This email address is already registered to another employee.');
          setLoading(false);
          return;
      }
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const emailRes = await fetch('/api/send-email', {
          method: 'POST',
          body: JSON.stringify({ email: formData.email, code }),
          headers: { 'Content-Type': 'application/json' }
      });
      if (!emailRes.ok) throw new Error('Failed to send email');
      setFormData(prev => ({ ...prev, sentCode: code }));
      setCodeSentTime(Date.now());
      setStep('ENTER_CODE');
    } catch (err) { setError('Failed to send verification email.'); } finally { setLoading(false); }
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (codeSentTime && (Date.now() - codeSentTime > 5 * 60 * 1000)) {
        setError('Verification code expired. Please request a new one.');
        return;
    }
    if (formData.verificationCode === formData.sentCode) setStep('COMPLETE_PROFILE');
    else setError('Invalid code.');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Run validation (Names, Password, Address) but NOT Age
    const validationError = validateProfile();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        body: JSON.stringify(formData),
        headers: { 'Content-Type': 'application/json' }
      });

      if (res.ok) {
        setStep('SUCCESS');
      } else {
        const data = await res.json();
        setError(data.error || 'Registration failed.');
      }
    } catch (err) {
      setError('Failed to register.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {step !== 'SUCCESS' && (
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {step === 'CHECK_ID' && 'Verify Identity'}
            {step === 'VERIFY_EMAIL' && 'Connect Email'}
            {step === 'ENTER_CODE' && 'Verify Email'}
            {step === 'COMPLETE_PROFILE' && 'Create Account'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
             {step === 'CHECK_ID' && 'Enter your ID to check eligibility.'}
             {step === 'COMPLETE_PROFILE' && 'Fill in your details to finish.'}
          </p>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-start text-sm border border-red-100 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" /> 
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* STEP 1: ID */}
      {step === 'CHECK_ID' && (
        <form onSubmit={handleCheckId} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Employee ID</label>
            <div className="relative group">
              <User className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input required type="text" className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 uppercase font-medium"
                placeholder="e.g. EMP-001" value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} />
            </div>
          </div>
          <Button loading={loading}>Next <ArrowRight className="w-4 h-4 ml-2"/></Button>
          <div className="text-center pt-2">
             <a href="/login" className="text-sm text-gray-500 hover:text-blue-600 inline-flex items-center">
                <LogIn className="w-4 h-4 mr-1.5" /> Sign In
             </a>
          </div>
        </form>
      )}

      {/* STEP 2: EMAIL */}
      {step === 'VERIFY_EMAIL' && (
        <form onSubmit={handleSendCode} className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800 flex items-center">
             <ShieldCheck className="w-5 h-5 mr-3 text-blue-600" />
             <div><p className="font-semibold">ID Verified. Link your email.</p></div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input required type="email" className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="name@company.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
          </div>
          <div className="flex gap-3">
             <button type="button" onClick={() => setStep('CHECK_ID')} className="px-6 py-3 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50">Back</button>
             <Button loading={loading}>Send Code</Button>
          </div>
        </form>
      )}

      {/* STEP 3: CODE */}
      {step === 'ENTER_CODE' && (
        <form onSubmit={handleVerifyCode} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Verification Code</label>
            <div className="relative group">
              <KeyRound className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input required type="text" className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 tracking-widest text-center font-bold text-lg"
                placeholder="000000" maxLength={6} value={formData.verificationCode} onChange={e => setFormData({...formData, verificationCode: e.target.value})} />
            </div>
            <div className="flex items-center justify-center gap-1 mt-2 text-xs text-gray-500">
                <Clock size={12} /> Code expires in 5 minutes
            </div>
          </div>
          <div className="flex gap-3">
             <button type="button" onClick={() => setStep('VERIFY_EMAIL')} className="px-6 py-3 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50">Back</button>
             <Button loading={loading}>Verify</Button>
          </div>
        </form>
      )}

      {/* STEP 4: PROFILE */}
      {step === 'COMPLETE_PROFILE' && (
        <form onSubmit={handleRegister} className="space-y-5">
           <div className="bg-green-50 p-3 rounded-lg border border-green-200 text-sm text-green-800 mb-2 flex items-center">
             <CheckCircle className="w-4 h-4 mr-2" /> Email Verified. Please complete your profile.
           </div>

           <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
               <input required type="text" className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.firstName} onChange={e => handleNameInput('firstName', e.target.value)}/>
             </div>
             <div>
               <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
               <input required type="text" className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.lastName} onChange={e => handleNameInput('lastName', e.target.value)}/>
             </div>
             <div>
               <label className="block text-xs font-semibold text-gray-700 mb-1">Middle Name</label>
               <input type="text" className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                      value={formData.middleName} onChange={e => handleNameInput('middleName', e.target.value)}/>
             </div>
             <div>
                 <label className="block text-xs font-semibold text-gray-700 mb-1">Date of Birth</label>
                 <input required type="date" className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                        value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})}/>
                 
                 {/* SOFT REMINDER / WARNING FOR AGE */}
                 {calculatedAge !== null && (
                    <div className={`mt-1 text-xs flex items-center ${calculatedAge < 18 ? 'text-amber-600 font-bold' : 'text-green-600'}`}>
                        {calculatedAge < 18 ? (
                            <>
                                <AlertTriangle className="w-3 h-3 mr-1"/> 
                                <span>Age: {calculatedAge}. Please validate their age.</span>
                            </>
                        ) : (
                            <span>Age: {calculatedAge} (Valid)</span>
                        )}
                    </div>
                 )}
             </div>
             <div>
                 <label className="block text-xs font-semibold text-gray-700 mb-1">Gender</label>
                 <select className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                 </select>
             </div>
              <div>
                 <label className="block text-xs font-semibold text-gray-700 mb-1">Civil Status</label>
                 <select className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.civilStatus} onChange={e => setFormData({...formData, civilStatus: e.target.value})}>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Widowed">Widowed</option>
                 </select>
             </div>
           </div>

            <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Number</label>
                <div className="relative">
                    <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input type="tel" maxLength={11} className="w-full pl-9 px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                           placeholder="09xxxxxxxxx"
                           value={formData.contactNumber} 
                           onChange={e => {
                               if (/^\d*$/.test(e.target.value)) setFormData({...formData, contactNumber: e.target.value});
                           }}/>
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Home Address</label>
                <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <textarea rows={2} className="w-full pl-9 px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none" 
                              placeholder="House No, Street, Barangay, Municipality"
                              value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}/>
                </div>
            </div>

           <div className="border-t pt-4 mt-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Create Password</label>
              <div className="relative mb-3">
                 <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                 <input required type="password" minLength={8} className="w-full pl-9 px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                        placeholder="8+ chars, 1 Uppercase, 1 Number" 
                        value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}/>
              </div>
              
              <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
              <div className="relative">
                 <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                 <input required type="password" minLength={8} className="w-full pl-9 px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                        placeholder="Re-enter password" 
                        value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})}/>
              </div>
           </div>

           <Button loading={loading}>Create Account</Button>
        </form>
      )}

      {/* SUCCESS */}
      {step === 'SUCCESS' && (
        <div className="text-center py-10">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Registration Complete!</h2>
          <p className="text-gray-600 mb-8">Your account has been created.</p>
          <a href="/login" className="inline-flex items-center justify-center w-full bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 font-bold shadow-lg transition-all">
            <LogIn className="w-5 h-5 mr-2" /> Go to Login
          </a>
        </div>
      )}
    </div>
  );
}

function Button({ children, loading, onClick }: { children: React.ReactNode, loading?: boolean, onClick?: () => void }) {
  return (
    <button disabled={loading} onClick={onClick} className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 flex justify-center items-center transition-all disabled:opacity-70 font-bold shadow-lg">
      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : children}
    </button>
  );
}