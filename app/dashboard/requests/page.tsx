'use client';

import React, { useEffect, useState } from 'react';
import { FileText, PlusCircle, Loader2, ChevronRight, Filter } from 'lucide-react';
import Link from 'next/link';

interface RequestItem {
  SubmissionID: number;
  FormName: string; 
  DateSubmitted: string;
  CurrentStatus: string;
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch('/api/dashboard/my-requests'); 
        if (res.ok) {
          const data = await res.json();
          // Ensure data.requests is an array to prevent crashes
          setRequests(Array.isArray(data.requests) ? data.requests : []);
        }
      } catch (error) {
        console.error('Failed to load requests');
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const filteredRequests = filter === 'All' 
    ? requests 
    : requests.filter(r => r.CurrentStatus === filter);

  // Helper to safely format date
  const formatDate = (dateString: string) => {
      if (!dateString) return 'N/A';
      const d = new Date(dateString);
      return isNaN(d.getTime()) ? 'Invalid Date' : d.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return { bg: 'bg-orange-50', text: 'text-orange-600', badge: 'bg-orange-50 text-orange-700 border-orange-200' };
      case 'Approved': return { bg: 'bg-green-50', text: 'text-green-600', badge: 'bg-green-50 text-green-700 border-green-200' };
      case 'Rejected': return { bg: 'bg-red-50', text: 'text-red-600', badge: 'bg-red-50 text-red-700 border-red-200' };
      default: return { bg: 'bg-gray-50', text: 'text-gray-600', badge: 'bg-gray-50 text-gray-700 border-gray-200' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Requests</h1>
            <p className="text-slate-500 mt-1">Track the status of your applications.</p>
          </div>
          <Link href="/dashboard/requests/new">
            <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all transform hover:scale-105 active:scale-95">
              <PlusCircle className="w-5 h-5 mr-2" />
              New Request
            </button>
          </Link>
        </div>

        {/* List Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
            {/* Toolbar */}
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Filter className="w-4 h-4" />
                    <span>Filter:</span>
                    <select 
                      className="bg-transparent font-semibold text-slate-800 outline-none cursor-pointer"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="All">All Requests</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                </div>
            </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
              <p>Loading your requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-lg font-medium text-slate-900">No requests found</p>
              <p className="text-sm text-slate-400 mt-1">Create a new request to get started.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredRequests.map((req) => (
                <Link href={`/dashboard/requests/view/${req.SubmissionID}`} key={req.SubmissionID || Math.random()} className="block group">
                    <div className="p-5 hover:bg-slate-50 transition-colors flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-5">
                        {/* Icon Box */}
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${getStatusColor(req.CurrentStatus || 'Pending').bg}`}>
                        <FileText className={`w-6 h-6 ${getStatusColor(req.CurrentStatus || 'Pending').text}`} />
                        </div>
                        <div>
                        <h3 className="font-bold text-slate-900 text-lg">{req.FormName || 'Untitled Request'}</h3>
                        <div className="flex items-center text-sm text-slate-500 gap-3 mt-1">
                            <span>Ref: #{req.SubmissionID ?? 'N/A'}</span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <span>{formatDate(req.DateSubmitted)}</span>
                        </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border ${getStatusColor(req.CurrentStatus || 'Pending').badge}`}>
                        {req.CurrentStatus || 'Pending'}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:border-blue-300 group-hover:text-blue-600 transition-all">
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </div>
                    </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}