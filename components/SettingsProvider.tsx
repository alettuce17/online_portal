"use client";

import React, { useState, useEffect, useContext, createContext } from 'react';

// Define the shape of your settings
type AppSettings = {
  primary_color_hex?: string;
  primary_text_color_hex?: string;
  portal_title?: string;
  portal_subtext?: string;
  portal_logo?: string; 
  portal_logo_width?: string;
};

// Default values to prevent crashes if DB fails
const DEFAULT_SETTINGS: AppSettings = {
  primary_color_hex: '#1D4ED8',
  primary_text_color_hex: '#DBEAFE',
  portal_title: 'e-Lingkod Portal',
  portal_subtext: 'Simplify your entry into the system.',
  portal_logo: '', 
  portal_logo_width: '128',
};

// Create Context
const SettingsContext = createContext<AppSettings>(DEFAULT_SETTINGS);

// Export the Provider (Named Export)
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (!res.ok) throw new Error('Failed to fetch');
        
        const data: Record<string, string> = await res.json();
        
        const loadedSettings: AppSettings = {
          primary_color_hex: data.primary_color_hex || DEFAULT_SETTINGS.primary_color_hex,
          primary_text_color_hex: data.primary_text_color_hex || DEFAULT_SETTINGS.primary_text_color_hex,
          portal_title: data.portal_title || DEFAULT_SETTINGS.portal_title,
          portal_subtext: data.portal_subtext || DEFAULT_SETTINGS.portal_subtext,
          portal_logo: data.portal_logo || DEFAULT_SETTINGS.portal_logo,
          portal_logo_width: data.portal_logo_width || DEFAULT_SETTINGS.portal_logo_width,
        };

        setSettings(loadedSettings);

        // Apply CSS variables globally
        const root = document.documentElement;
        if (loadedSettings.primary_color_hex) {
            root.style.setProperty('--color-primary', loadedSettings.primary_color_hex);
        }
        if (loadedSettings.primary_text_color_hex) {
            root.style.setProperty('--color-primary-text', loadedSettings.primary_text_color_hex);
        }

      } catch (error) {
        console.error("Could not load dynamic settings, using defaults.", error);
      }
    };
    
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

// Export the Hook (Named Export)
export const useSettings = () => useContext(SettingsContext);