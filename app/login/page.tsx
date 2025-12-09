// File: src/app/login/page.tsx
'use client';

import React from 'react';
import LoginForm from '@/components/LoginForm';
import { useSettings } from '@/components/SettingsProvider';
import Image from 'next/image';

export default function LoginPage() {
  const { portal_title, portal_logo, portal_logo_width } = useSettings();
  const logoWidth = parseInt(portal_logo_width || '64');

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-slate-900 p-8 text-center flex flex-col items-center">
            {portal_logo ? (
               <div className="mb-4 relative" style={{ width: `${logoWidth}px`, height: 'auto' }}>
                  <Image 
                    src={portal_logo} 
                    alt="Logo" 
                    width={logoWidth} 
                    height={logoWidth}
                    className="object-contain"
                    style={{ width: '100%', height: 'auto' }}
                  />
               </div>
            ) : (
              <div className="w-16 h-16 bg-blue-600 rounded-xl mb-4 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                EL
              </div>
            )}
            
            <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
            <p className="text-slate-400 text-sm mt-2 font-medium">Sign in to {portal_title}</p>
        </div>

        {/* Login Form Section */}
        <div className="p-8">
            <LoginForm />
        </div>
      </div>
    </main>
  );
}