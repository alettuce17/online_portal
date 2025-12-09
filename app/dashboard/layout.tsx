"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  FileText, 
  Bell, 
  User,
  Menu, 
  X,
  LogOut,
  Search
} from 'lucide-react';
// We don't need SettingsProvider for the logo if we use the static file
// import { useSettings } from '@/components/SettingsProvider'; 
import Image from 'next/image';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter(); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { name: 'Home', href: '/dashboard', icon: Home },
    { name: 'Requests', href: '/dashboard/requests', icon: FileText },
    { name: 'Announcements', href: '/dashboard/announcements', icon: Bell },
    // Removed "My Profile" to avoid duplication
  ];

  const handleSignOut = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      // Force reload to clear client state
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed', error);
      window.location.href = '/login';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/90 backdrop-blur-xl border-r border-slate-200/60 transform transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] lg:translate-x-0 lg:static lg:inset-auto ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button 
          className="absolute top-4 right-4 lg:hidden text-slate-400 hover:text-slate-600 p-1"
          onClick={() => setIsSidebarOpen(false)}
        >
          <X size={20} />
        </button>

        {/* Logo Area */}
        <div className="flex flex-col items-center justify-center px-6 pt-10 pb-6 mb-2">
           <div className="relative flex-shrink-0 overflow-hidden mb-3 w-24 h-24">
              {/* Using the static file from public folder */}
              <img 
                src="/WebLogo_Image.png" 
                alt="Logo" 
                className="object-contain w-full h-full"
              />
           </div>
            
            <span className="text-base font-bold text-slate-800 leading-tight tracking-tight text-center px-2">
              MUNICIPALITY OF VINZONS<br/>
              <span className="text-emerald-600">e-Lingkod Portal</span>
            </span>
        </div>

        {/* Navigation */}
        <div className="px-4 py-2">
          <p className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Menu</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.href === '/dashboard' 
                ? pathname === '/dashboard'
                : pathname.startsWith(item.href);

              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={`flex items-center px-4 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 group ${
                    isActive 
                      ? 'bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-100' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon 
                    size={20} 
                    className={`mr-3 transition-colors ${
                      isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`} 
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-white via-white to-transparent">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-4 hover:border-emerald-200 transition-colors cursor-pointer group">
              <Link href="/dashboard/profile" className="flex items-center gap-3 mb-0">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 border border-emerald-200 group-hover:bg-emerald-200 transition-colors">
                  <User size={20} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-slate-700 truncate group-hover:text-emerald-700 transition-colors">My Account</p>
                  <p className="text-[10px] text-slate-400 truncate">View Profile</p>
                </div>
              </Link>
          </div>
          
          <button 
            onClick={handleSignOut}
            className="flex items-center justify-center px-4 py-3 w-full text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
          >
            <LogOut size={18} className="mr-2" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white lg:bg-slate-50/50 lg:rounded-l-[40px] shadow-[-20px_0_40px_-10px_rgba(0,0,0,0.02)] border-l border-slate-100/50 transition-all duration-300">
        
        {/* Simple Header */}
        <header className="lg:hidden h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center px-4 sticky top-0 z-30">
          <button 
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <span className="ml-4 font-bold text-slate-800">Overview</span>
        </header>

        {/* Top Bar for Desktop */}
        <div className="hidden lg:flex items-center justify-between px-8 py-6">
           <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Overview</h2>
           <div className="flex items-center gap-4">
              <div className="relative group">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search anything..." 
                  className="pl-10 pr-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-300 text-slate-600 w-72 placeholder:text-slate-400 shadow-sm transition-all"
                />
              </div>
              <button className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm hover:shadow-md active:scale-95">
                <Bell size={20} />
              </button>
           </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:px-8 lg:pb-8 scroll-smooth">
          {children}
        </main>

      </div>
    </div>
  );
}