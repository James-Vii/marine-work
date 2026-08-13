'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { WorkOrder } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Wrench, CheckSquare, Play } from 'lucide-react';

export const CrewDashboard = () => {
  const { currentUser } = useAuth();
  const [assignedOrders, setAssignedOrders] = useState<WorkOrder[]>([]);
  const [solutions, setSolutions] = useState<{ [key: string]: string }>({});

  const fetchCrewWork = async () => {
    if (!currentUser?.id) return;
    const { data } = await supabase
      .from('work_orders')
      .select('*')
      .eq('assigned_crew_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (data) setAssignedOrders(data);
  };

  useEffect(() => {
    fetchCrewWork();
  }, [currentUser]);

  const handleStart = async (id: string) => {
    await supabase.from('work_orders').update({ status: 'In Progress' }).eq('id', id);
    fetchCrewWork();
  };

  const handleComplete = async (id: string) => {
    const solution = solutions[id];
    if (!solution) return;

    await supabase
      .from('work_orders')
      .update({ status: 'Done', solution })
      .eq('id', id);

    fetchCrewWork();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Wrench className="h-6 w-6 text-indigo-600" />
        <h1 className="text-2xl font-bold text-indigo-600">My Work Assignments</h1>
      </div>

      <div className="space-y-4">
        {assignedOrders.length === 0 ? (
          <p className="text-slate-500">No work orders currently assigned to you.</p>
        ) : (
          assignedOrders.map((wo) => (
            <div key={wo.id} className="bg-slate-300 p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{wo.title}</h3>
                  <p className="text-sm text-slate-600 mt-1"><strong>Issue:</strong> {wo.issue}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  wo.status === 'Open' ? 'bg-amber-300 text-amber-800' :
                  wo.status === 'In Progress' ? 'bg-blue-300 text-blue-800' :
                  wo.status === 'Rejected' ? 'bg-rose-300 text-rose-800' :
                  wo.status === 'Attested' ? 'bg-emerald-300 text-emerald-800' :
                  wo.status === 'Done' ? 'bg-emerald-300 text-emerald-800' : 'bg-slate-100 text-slate-800'
                }`}>
                  {wo.status}
                </span>
              </div>

              {wo.rejection_reason && (
                <div className="bg-rose-50 border border-rose-200 p-3 rounded-lg text-xs text-rose-700">
                  <strong>Captain Rejection Feedback:</strong> {wo.rejection_reason}
                </div>
              )}

              {/* Status Actions */}
              {(wo.status === 'Open' || wo.status === 'Rejected') && (
                <button
                  onClick={() => handleStart(wo.id)}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  <Play className="h-4 w-4" /> Start Work
                </button>
              )}

              {wo.status === 'In Progress' && (
                <div className="space-y-3 pt-2">
                  <textarea
                    placeholder="Document your resolution / solution..."
                    value={solutions[wo.id] || ''}
                    onChange={(e) => setSolutions({ ...solutions, [wo.id]: e.target.value })}
                    className="w-full p-2.5 border border-black rounded-lg text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    onClick={() => handleComplete(wo.id)}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    <CheckSquare className="h-4 w-4" /> Submit as Done
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};