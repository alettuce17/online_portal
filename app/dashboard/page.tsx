"use client";

import React, { useEffect, useState } from 'react';
import { 
  Megaphone, Calendar, Info, Loader2, X, History, FileText
} from 'lucide-react';

// Types
type Announcement = {
  id: number;
  title: string;
  date: string;
  description: string;
  type: string;
  locationOrAttachment?: string | null;
  endDate?: string | null;
  eventCategory?: string | null;
};

export default function DashboardPage() {
  const [allAnnouncements, setAllAnnouncements] = useState<Announcement[]>([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState<Announcement[]>([]);
  const [userName, setUserName] = useState('Employee'); 
  const [greeting, setGreeting] = useState('Hello');
  const [loading, setLoading] = useState(true);

  // Modal States
  const [selectedEvent, setSelectedEvent] = useState<Announcement | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);

  useEffect(() => {
    // 1. Determine Greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const fetchData = async () => {
      try {
        const [announceRes, requestRes] = await Promise.all([
          fetch('/api/announcements'),
          fetch('/api/dashboard/my-requests')
        ]);

        if (announceRes.ok) {
          const data = await announceRes.json();
          const feed = data.feed || [];
          
          setAllAnnouncements(feed);

          // 2. Filter for Last 1 Month
          const oneMonthAgo = new Date();
          oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
          
          // Note: parsing 'item.date' depends on format. 
          const recent = feed.filter((item: Announcement) => {
              const itemDate = new Date(item.date);
              return itemDate >= oneMonthAgo;
          });
          setRecentAnnouncements(recent);
        }
        
        if (requestRes.ok) {
          const data = await requestRes.json();
          // We only use the name here now, requests data is ignored
          setUserName(data.name || 'Employee'); 
        }
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getAnnouncementTag = (type: string) => {
    if (type === 'Event') {
      return (
        <span className="flex items-center px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-bold bg-purple-100 text-purple-600 border border-purple-200">
          <Calendar size={10} className="mr-1" /> Event
        </span>
      );
    }
    return (
      <span className="flex items-center px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-bold bg-slate-100 text-slate-600 border border-slate-200">
        <Info size={10} className="mr-1" /> Info
      </span>
    );
  };

  // 3. Logic for Clicks
  const handleAnnouncementClick = (item: Announcement) => {
    if (item.type === 'Event') {
      // Events -> Open Modal
      setSelectedEvent(item);
      setIsEventModalOpen(true);
    } else {
      // Announcements -> Navigate to dedicated page
      window.location.href = `/dashboard/announcements/${item.id}`;
    }
  };

  // Reusable Feed Item Component
  const FeedCard = ({ item }: { item: Announcement }) => (
    <div 
        onClick={() => handleAnnouncementClick(item)}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group cursor-pointer relative overflow-hidden"
    >
        <div className="flex justify-between items-start mb-3 relative z-10">
        <div className="flex items-center gap-3">
            {getAnnouncementTag(item.type)}
            <span className="text-xs font-medium text-slate-400">{item.date}</span>
        </div>
        </div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-emerald-700 transition-colors relative z-10">
        {item.title}
        </h3>
        <p className="text-slate-600 text-sm leading-relaxed relative z-10 line-clamp-2">
        {item.description}
        </p>

        <div className="mt-4 flex items-center gap-2 relative z-10">
        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-slate-200">
            A
        </div>
        <span className="text-xs text-slate-500 font-medium">Admin</span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/0 via-emerald-50/0 to-emerald-50/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 text-emerald-600">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 font-sans relative">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-600 rounded-3xl p-8 text-white shadow-xl shadow-emerald-900/10 relative overflow-hidden border border-emerald-700">
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 tracking-tight flex items-center">
              {greeting}, {userName}! 
            </h1>
            <p className="text-emerald-50/90 max-w-2xl font-light leading-relaxed">
              Welcome to your e-Lingkod portal. Your centralized hub for HR requests and company updates.
            </p>
          </div>
          
          <div className="hidden md:block bg-white/10 p-2 rounded-2xl backdrop-blur-sm border border-white/10">
             <img 
               src="/WebLogo_Image.png" 
               alt="Logo" 
               className="w-16 h-16 object-contain"
               onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
             />
          </div>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-[0.07] rounded-full blur-3xl -mr-16 -mt-16"></div>
        <div className="absolute left-1/2 bottom-0 w-96 h-96 bg-teal-400 opacity-[0.1] rounded-full blur-3xl -mb-20"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Recent Announcements */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                <Megaphone size={16} />
              </div>
              Recent Updates (Last Month)
            </h2>
            <button 
                onClick={() => setIsArchiveModalOpen(true)}
                className="text-sm text-emerald-600 hover:text-emerald-700 font-medium transition-colors hover:underline flex items-center gap-1"
            >
                <History size={14} /> View Archive
            </button>
          </div>

          <div className="space-y-4">
            {recentAnnouncements.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-100">
                No updates in the last month. Check the archive.
              </div>
            ) : (
              recentAnnouncements.map((item) => (
                <FeedCard key={item.id} item={item} />
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Quick Actions Only */}
        <div className="space-y-8">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide text-opacity-70 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => window.location.href = '/dashboard/requests/new'}
                className="p-4 rounded-xl border border-slate-100 bg-white hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/50 text-center transition-all group flex flex-col items-center gap-3 relative overflow-hidden col-span-2"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                   <FileText size={18} />
                </div>
                <span className="text-xs font-bold text-slate-600 group-hover:text-emerald-700">Create New Request</span>
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* --- MODALS --- */}

      {/* 1. EVENT DETAIL MODAL */}
      {isEventModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-purple-50 p-6 border-b border-purple-100 flex justify-between items-start">
               <div>
                  <span className="inline-block px-3 py-1 bg-purple-200 text-purple-700 text-xs font-bold rounded-full mb-2 uppercase tracking-wide">
                    {selectedEvent.eventCategory || 'Event'}
                  </span>
                  <h3 className="text-xl font-bold text-slate-800">{selectedEvent.title}</h3>
               </div>
               <button onClick={() => setIsEventModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                 <X size={24} />
               </button>
            </div>
            
            <div className="p-6 space-y-4">
                <div className="flex flex-col gap-2 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                   <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-purple-500"/>
                      <span className="font-medium">Date:</span> {selectedEvent.date} {selectedEvent.endDate ? ` - ${selectedEvent.endDate}` : ''}
                   </div>
                   {selectedEvent.locationOrAttachment && (
                    <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-purple-500" /> {/* Fallback icon or keep Plane if imported */}
                         <span className="font-medium">Location:</span> {selectedEvent.locationOrAttachment}
                    </div>
                   )}
                </div>
                <div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap">
                    {selectedEvent.description}
                </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ARCHIVE MODAL (List of all announcements) */}
      {isArchiveModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <History size={20} className="text-slate-500"/> Archive
                </h3>
                <button onClick={() => setIsArchiveModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                    <X size={20} className="text-slate-500"/>
                </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
                {allAnnouncements.map(item => (
                    <FeedCard key={item.id} item={item} />
                ))}
             </div>
          </div>
        </div>
      )}

    </div>
  );
}