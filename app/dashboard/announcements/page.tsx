'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Calendar, MapPin, Info, Loader2, Megaphone, FileText, X, Plane } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Extended type to handle both announcements and events
interface FeedItem {
  id: number;
  title: string;
  description: string;
  date: string;
  endDate?: string;
  type: 'Announcement' | 'Event';
  
  // New Fields matching your DB Schema / API Response
  locationOrAttachment?: string; 
  fileType?: 'Image' | 'PDF' | 'Other'; 
  originalFileName?: string;
  
  eventCategory?: string;
}

export default function AnnouncementsPage() {
  const router = useRouter();
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Announcement' | 'Event'>('All');

  // Modal State
  const [selectedEvent, setSelectedEvent] = useState<FeedItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const res = await fetch('/api/announcements');
        if (res.ok) {
          const data = await res.json();
          setFeed(data.feed || []);
        }
      } catch (error) {
        console.error("Failed to load feed");
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, []);

  const filteredFeed = filter === 'All' 
    ? feed 
    : feed.filter(item => item.type === filter);

  const handleItemClick = (item: FeedItem) => {
      if (item.type === 'Event') {
          setSelectedEvent(item);
          setIsModalOpen(true);
      } else {
          // Navigate to dedicated announcement page
          router.push(`/dashboard/announcements/${item.id}`);
      }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 relative">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Announcements & Events</h1>
          <p className="text-gray-500 mt-1">Stay updated with the latest news and activities.</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-2 mb-8 border-b border-gray-200 pb-1">
          {['All', 'Announcement', 'Event'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type as any)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                filter === type 
                  ? 'bg-white text-blue-600 border-t border-x border-gray-200 -mb-[1px]' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {type === 'All' ? 'All Updates' : type + 's'}
            </button>
          ))}
        </div>

        {/* Feed Grid */}
        {filteredFeed.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <Info className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No updates found.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredFeed.map((item) => (
              <div 
                key={`${item.type}-${item.id}`} 
                onClick={() => handleItemClick(item)}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row gap-6 group"
              >
                {/* Icon / Date Badge */}
                <div className="flex-shrink-0">
                  <div className={`w-16 h-16 rounded-xl flex flex-col items-center justify-center text-white font-bold shadow-sm ${
                    item.type === 'Announcement' ? 'bg-orange-500' : 'bg-blue-600'
                  }`}>
                    {item.type === 'Announcement' ? (
                      <Megaphone className="w-6 h-6 mb-1" />
                    ) : (
                      <Calendar className="w-6 h-6 mb-1" />
                    )}
                    <span className="text-[10px] uppercase tracking-wider">{item.type.substring(0, 3)}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{item.date}</span>
                  </div>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-2">
                     {item.locationOrAttachment && item.type === 'Event' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                           <MapPin size={12} className="mr-1"/> {item.locationOrAttachment}
                        </span>
                     )}
                     {item.eventCategory && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                           {item.eventCategory}
                        </span>
                     )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EVENT MODAL POPUP */}
      {isModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-blue-50 p-6 border-b border-blue-100 flex justify-between items-start">
               <div>
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full mb-2 uppercase tracking-wide">
                    {selectedEvent.eventCategory || 'Event'}
                  </span>
                  <h3 className="text-xl font-bold text-slate-800">{selectedEvent.title}</h3>
               </div>
               <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-blue-100 rounded-full"
               >
                 <X size={20} />
               </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-5">
                <div className="flex flex-col gap-3 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-blue-500"/>
                      <div>
                        <span className="font-semibold block text-slate-700">Date & Time</span>
                        <span>{selectedEvent.date} {selectedEvent.endDate ? ` - ${selectedEvent.endDate}` : ''}</span>
                      </div>
                   </div>

                   {selectedEvent.locationOrAttachment && (
                    <div className="flex items-center gap-3 mt-2 border-t border-slate-200 pt-2">
                        <MapPin size={18} className="text-red-500" />
                        <div>
                            <span className="font-semibold block text-slate-700">Location</span>
                            <span>{selectedEvent.locationOrAttachment}</span>
                        </div>
                    </div>
                   )}
                </div>
                
                <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed">
                    <p className="whitespace-pre-wrap">{selectedEvent.description}</p>
                </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors shadow-sm"
                >
                  Close
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}