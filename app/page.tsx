"use client"; 

import RegistrationWizard from '../components/RegistrationWizard';
import { useSettings } from '../components/SettingsProvider';
import { useState } from 'react';

export default function Home() {
  // 1. Get the dynamic values
  const { portal_title, portal_subtext } = useSettings();
  
  // Optional: Add a timestamp to force refresh if the logo changes often
  // const logoUrl = `/api/settings/logo?t=${new Date().getTime()}`;
  const logoUrl = "/api/settings/logo";

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-slate-100">

      {/* Left Branding Side */}
      <div className="hidden md:flex md:w-1/2 bg-db-primary text-db-primary-text items-center justify-center p-16 shadow-2xl transition-colors duration-300">
        <div className="max-w-xl text-center">
          
          {/* Logo Section */}
          <div className="mb-6 flex justify-center">
              <div className="relative w-32 h-32"> 
                {/* UPDATED IMAGE SOURCE */}
                <img 
                  src={logoUrl} 
                  alt="Portal Logo" 
                  className="object-contain w-full h-full"
                  // Fallback: If DB logo fails, hide it or show default
                  onError={(e) => {
                    e.currentTarget.src = "/WebLogo_Image.png"; // Fallback to local file
                    e.currentTarget.onerror = null; // Prevent infinite loop
                  }}
                />
              </div>
          </div>
          
          {/* Organization Name (Small, above title) */}
          <h3 className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-2">
            Municipality of Vinzons
          </h3>

          {/* Dynamic Title */}
          <h1 className="text-5xl font-extrabold mb-4 tracking-tight">{portal_title || "e-Lingkod"}</h1>
          
          {/* Dynamic Subtext */}
          <p className="text-db-primary-text text-xl leading-relaxed mt-4 opacity-90">
            {portal_subtext}
          </p>
          
          <div className="mt-8 flex justify-center">
            <div className="h-1 bg-db-primary-text w-1/4 rounded-full opacity-50"></div>
          </div>
        </div>
      </div>

      {/* Right Form Side */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-16">
        <div className="w-full max-w-lg bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-gray-100">
            <h2 className="text-3xl font-bold mb-2 text-gray-900">Registration</h2>
            <p className="text-gray-500 mb-8">Secure Account Setup</p>
            <RegistrationWizard />
        </div>
      </div>
    </main>
  );
}