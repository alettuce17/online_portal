// File: src/app/dashboard/profile/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, Lock, Save, Loader2, AlertCircle, CheckCircle, ShieldCheck, ShieldAlert, Calendar, CreditCard } from 'lucide-react';

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const [activeTab, setActiveTab] = useState<'details' | 'password'>('details');
  
  const [detailsForm, setDetailsForm] = useState({
    employeeId: '', 
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'Male',
    civilStatus: 'Single',
    email: '',
    contact: '',
    address: ''
  });

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setDetailsForm({
            employeeId: data.user.EmployeeID,
            firstName: data.user.FirstName || '',
            middleName: data.user.MiddleName || '',
            lastName: data.user.LastName || '',
            dateOfBirth: data.user.DateOfBirth || '',
            gender: data.user.Gender || 'Male',
            civilStatus: data.user.CivilStatus || 'Single',
            email: data.user.EmailAddress || '',
            contact: data.user.ContactNumber || '',
            address: data.user.HomeAddress || ''
          });
          setIsEmailVerified(data.user.IsEmailVerified === 1);
        } else if (data.error) {
            setMessage({ type: 'error', text: data.error });
        }
        setLoading(false);
      })
      .catch(() => {
          setMessage({ type: 'error', text: 'Failed to load profile.' });
          setLoading(false);
      });
  }, []);

  const handleUpdateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_info', data: detailsForm })
      });
      const result = await res.json();
      
      if (res.ok && result.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to update.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passForm.newPassword !== passForm.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (passForm.newPassword.length < 8) {
        setMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
        return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            action: 'change_password', 
            data: { 
                currentPassword: passForm.currentPassword, 
                newPassword: passForm.newPassword 
            } 
        })
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setMessage({ type: 'success', text: 'Password changed! Please log in again.' });
        setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to change password.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setDetailsForm(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-gray-50"><Loader2 className="w-10 h-10 animate-spin text-emerald-600"/></div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-500 mt-1">Manage your personal information and account security.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Profile Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 text-center">
              <div className="w-28 h-28 bg-gradient-to-tr from-emerald-500 to-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-5 text-4xl font-bold shadow-md ring-4 ring-white">
                {detailsForm.firstName.charAt(0)}{detailsForm.lastName.charAt(0)}
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{detailsForm.firstName} {detailsForm.lastName}</h2>
              <p className="text-emerald-600 font-medium">{detailsForm.employeeId}</p>
              
              <div className="mt-8 pt-6 border-t border-gray-100 text-left space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center text-gray-600">
                        <CreditCard className="w-5 h-5 mr-3 text-emerald-500" />
                        <span className="text-sm font-medium">Employee ID</span>
                    </div>
                    <span className="font-mono text-sm font-bold text-gray-800">{detailsForm.employeeId}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              
              <div className="flex border-b border-gray-100 p-2 gap-2">
                <button 
                    onClick={() => { setActiveTab('details'); setMessage({type:'',text:''}); }}
                    className={`flex-1 py-3 px-4 text-sm font-semibold rounded-lg transition-all duration-200 ${
                        activeTab === 'details' 
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md' 
                        : 'bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                    }`}
                >
                    Personal Details
                </button>
                <button 
                    onClick={() => { setActiveTab('password'); setMessage({type:'',text:''}); }}
                    className={`flex-1 py-3 px-4 text-sm font-semibold rounded-lg transition-all duration-200 ${
                        activeTab === 'password' 
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md' 
                        : 'bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                    }`}
                >
                    Security & Password
                </button>
              </div>

              <div className="p-8">
                {message.text && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center text-sm font-medium border ${message.type === 'error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                        {message.type === 'error' ? <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" /> : <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" />}
                        {message.text}
                    </div>
                )}

                {activeTab === 'details' && (
                    <form onSubmit={handleUpdateDetails} className="space-y-8">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">Basic Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">First Name</label>
                                    <input required type="text" name="firstName" value={detailsForm.firstName} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Middle Name</label>
                                    <input type="text" name="middleName" value={detailsForm.middleName} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Last Name</label>
                                    <input required type="text" name="lastName" value={detailsForm.lastName} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Date of Birth</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                        <input required type="date" name="dateOfBirth" value={detailsForm.dateOfBirth} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Gender</label>
                                    <select name="gender" value={detailsForm.gender} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none bg-white transition-all">
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">Contact Details</h3>
                            <div className="mb-5">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-semibold text-gray-500 uppercase">Email Address</label>
                                    {isEmailVerified ? (
                                        <span className="flex items-center text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100"><ShieldCheck className="w-3 h-3 mr-1"/> Verified</span>
                                    ) : (
                                        <span className="flex items-center text-xs text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded-full border border-orange-100"><ShieldAlert className="w-3 h-3 mr-1"/> Unverified</span>
                                    )}
                                </div>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                    <input required type="email" name="email" value={detailsForm.email} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Mobile Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                        <input type="tel" name="contact" value={detailsForm.contact} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Civil Status</label>
                                    <select name="civilStatus" value={detailsForm.civilStatus} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none bg-white transition-all">
                                        <option value="Single">Single</option>
                                        <option value="Married">Married</option>
                                        <option value="Widowed">Widowed</option>
                                        <option value="Separated">Separated</option>
                                    </select>
                                </div>
                            </div>

                            <div className="mt-5">
                                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Home Address</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                    <textarea name="address" rows={2} value={detailsForm.address} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all resize-none" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-gray-100 flex justify-end">
                            <button type="submit" disabled={saving} className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-emerald-200 flex items-center transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                                Save Changes
                            </button>
                        </div>
                    </form>
                )}

                {activeTab === 'password' && (
                    <div className="max-w-lg mx-auto py-6">
                         <div className="text-center mb-8">
                            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Lock className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Change Password</h3>
                            <p className="text-sm text-gray-500">Use a strong password to keep your account secure.</p>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                <input 
                                    type="password" required
                                    value={passForm.currentPassword}
                                    onChange={e => setPassForm({...passForm, currentPassword: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                <input 
                                    type="password" required minLength={8}
                                    value={passForm.newPassword}
                                    onChange={e => setPassForm({...passForm, newPassword: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all"
                                    placeholder="Min. 8 characters"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                <input 
                                    type="password" required minLength={8}
                                    value={passForm.confirmPassword}
                                    onChange={e => setPassForm({...passForm, confirmPassword: e.target.value})}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-100 focus:border-emerald-500 outline-none transition-all"
                                />
                            </div>

                            <button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-200 flex justify-center items-center transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50">
                                {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : 'Update Password'}
                            </button>
                        </form>
                    </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}