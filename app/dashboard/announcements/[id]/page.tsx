'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, User, Download, Loader2, FileText, Eye } from 'lucide-react';

type AnnouncementDetail = {
  id: number;
  title: string;
  body: string;
  date: string;
  attachmentPath?: string;
  fileType?: string;
  originalFileName?: string;
  author?: string;
};

export default function AnnouncementDetailPage() {
  const [id, setId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<AnnouncementDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const pathParts = window.location.pathname.split('/');
      const urlId = pathParts[pathParts.length - 1];
      setId(urlId);
    }
  }, []);

  useEffect(() => {
    if (!id) return;

    async function fetchAnnouncement() {
      try {
        const res = await fetch('/api/announcements'); 
        if (!res.ok) throw new Error('Failed to load announcements');
        
        const data = await res.json();
        const found = data.feed?.find((a: any) => a.id.toString() === id && a.type === 'Announcement');
        
        if (found) {
          setAnnouncement({
            id: found.id,
            title: found.title,
            body: found.description,
            date: found.date,
            attachmentPath: `/api/announcements/${found.id}/attachment`,
            fileType: found.fileType,
            originalFileName: found.originalFileName
          });
        } else {
          setError('Announcement not found');
        }
      } catch (err) {
        console.error(err);
        setError('Error loading announcement');
      } finally {
        setLoading(false);
      }
    }

    fetchAnnouncement();
  }, [id]);

  const handleBack = () => {
    window.location.href = '/dashboard';
  };

  if (loading)
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );

  if (error || !announcement)
    return (
      <div className="max-w-4xl mx-auto p-8 text-center h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Oops!</h2>
        <p className="text-slate-500 mb-6">{error || 'Announcement not found'}</p>
        <button onClick={handleBack} className="text-emerald-600 font-bold hover:underline flex items-center gap-2">
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-6 font-sans">
      <button
        onClick={handleBack}
        className="flex items-center text-sm text-slate-500 hover:text-emerald-600 transition-colors mb-4"
      >
        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
      </button>

      <article className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-8 border-b border-emerald-200">
          <div className="flex gap-3 mb-4">
            <span className="px-3 py-1 bg-white/80 text-emerald-700 text-xs font-bold rounded-full uppercase tracking-wide shadow-sm backdrop-blur-sm">
              Announcement
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4 leading-tight">
            {announcement.title}
          </h1>
          <div className="flex items-center gap-6 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-emerald-500" />
              {announcement.date}
            </div>
            <div className="flex items-center gap-2">
              <User size={16} className="text-emerald-500" />
              Admin
            </div>
          </div>
        </div>

        <div className="p-8 md:p-10">
          <div className="prose prose-slate max-w-none mb-10 text-slate-700 leading-relaxed whitespace-pre-wrap">
            {announcement.body}
          </div>

          {announcement.attachmentPath && (
            <div className="space-y-6">

              {/* Image Preview */}
              {announcement.fileType === 'Image' && (
                <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex justify-center">
                  <img
                    src={announcement.attachmentPath}
                    alt="Announcement Attachment"
                    className="max-w-full h-auto max-h-[600px] object-contain"
                  />
                </div>
              )}

              {/* Download Box */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col sm:flex-row items-center justify-between group hover:border-emerald-200 transition-colors gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-12 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-emerald-600 shadow-sm">
                    {announcement.fileType === 'Image' ? <Eye size={24} /> : <FileText size={24} />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
                      {announcement.originalFileName || 'Attached Document'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {announcement.fileType === 'PDF' ? 'PDF Document' : 'Attachment'} • Click to download
                    </p>
                  </div>
                </div>

                {/* FIXED DOWNLOAD BUTTON BELOW */}
                <a
                  href={announcement.attachmentPath}
                  download={announcement.originalFileName || 'file'}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                >
                  <Download size={16} />
                  Download
                </a>
                {/* END FIX */}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
