// File: src/components/LoginForm.tsx
"use client";

import React, { useState } from 'react';
import { Loader2, User, Lock, LogIn, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  // Changed state to use employeeId instead of email
  const [formData, setFormData] = useState({ employeeId: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push('/dashboard'); 
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h1 className="text-xl font-bold text-gray-800">Welcome Back</h1>
        <p className="text-blue-600 text-sm font-medium">Please log in using your Employee ID</p>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-lg flex items-center text-sm border border-red-200">
          <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" /> {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        {/* Employee ID Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
          <div className="relative">
            <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input 
              required 
              type="text" 
              className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 shadow-sm uppercase placeholder:normal-case"
              placeholder="e.g. EMP-2023-001" 
              value={formData.employeeId}
              onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input 
              required 
              type="password" 
              className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              placeholder="••••••••" 
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <div className="text-right mt-1">
            <a href="#" className="text-xs text-blue-600 hover:underline">Forgot Password?</a>
          </div>
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 flex justify-center items-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed font-medium shadow-md"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
            <>
              <LogIn className="w-5 h-5 mr-2" /> Log In
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        First time here?{' '}
        <a href="/" className="text-blue-600 font-medium hover:underline">
          Register your account
        </a>
      </div>
    </div>
  );
}