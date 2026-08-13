'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { WorkOrder, Profile, Vessel } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { ClipboardList, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

export const CaptainDashboard = () => {
  const { currentUser } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [vesselCrew, setVesselCrew] = useState<Profile[]>([]);
  const [currentVessel, setCurrentVessel] = useState<Vessel | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [issue, setIssue] = useState('');
  const [assignedCrewId, setAssignedCrewId] = useState('');

  // Rejection modal state
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchCaptainData = async () => {
    if (!currentUser?.vessel_id) return;

    const { data: vData } = await supabase.from('vessels').select('*').eq('id', currentUser.vessel_id).single();
    if (vData) setCurrentVessel(vData);

    const { data: crewData } = await supabase.from('profiles').select('*').eq('vessel_id', currentUser.vessel_id).eq('role', 'Crew');
    if (crewData) setVesselCrew(crewData);

    const { data: woData } = await supabase.from('work_orders').select('*').eq('vessel_id', currentUser.vessel_id).order('created_at', { ascending: false });
    if (woData) setWorkOrders(woData);
  };

  useEffect(() => {
    fetchCaptainData();
  }, [currentUser]);

  const handleCreateWorkOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.vessel_id || !title || !issue) return;

    await supabase.from('work_orders').insert({
      title,
      issue,
      status: 'Open',
      vessel_id: currentUser.vessel_id,
      assigned_crew_id: assignedCrewId || null,
      created_by_id: currentUser.id,
    });

    setTitle('');
    setIssue('');
    setAssignedCrewId('');
    fetchCaptainData();
  };

  const handleAttest = async (id: string) => {
    await supabase.from('work_orders').update({ status: 'Attested' }).eq('id', id);
    fetchCaptainData();
  };

  const handleReject = async (id: string) => {
    if (!rejectionReason) return;
    await supabase.from('work_orders').update({ status: 'Rejected', rejection_reason: rejectionReason }).eq('id', id);
    setRejectId(null);
    setRejectionReason('');
    fetchCaptainData();
  };

  if (!currentUser?.vessel_id) {
    return <div className="p-8 text-slate-500">Notice: This Captain is not assigned to any vessel yet. Ask an Admin to assign them.</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cyan-700">Captain Command Center</h1>
          <p className="text-slate-500">Vessel: {currentVessel?.name} ({currentVessel?.code})</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Form */}
        <div className="bg-slate-300 p-6 rounded-xl shadow-sm border border-slate-200 h-fit">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-cyan-600" />
            New Work Order
          </h2>
          <form onSubmit={handleCreateWorkOrder} className="space-y-4">
            <input
              type="text"
              placeholder="Order Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm text-black"
              required
            />
            <textarea
              placeholder="Describe the issue..."
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm h-24 text-black"
              required
            />
            <select
              value={assignedCrewId}
              onChange={(e) => setAssignedCrewId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-300 text-black hover:cursor-pointer"
            >
              <option value="">Assign to Crew Member (Optional)</option>
              {vesselCrew.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                </option>
              ))}
            </select>
            <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 rounded-lg text-sm transition hover:cursor-pointer">
              Dispatch Work Order
            </button>
          </form>
        </div>

        {/* Work Orders List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-cyan-700">Vessel Work Orders</h2>
          {workOrders.map((wo) => (
            <div key={wo.id} className="bg-slate-300 p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 text-base">{wo.title}</h3>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    wo.status === 'Open' ? 'bg-amber-300 text-amber-800' :
                    wo.status === 'Done' ? 'bg-amber-300 text-amber-800' :
                    wo.status === 'Attested' ? 'bg-emerald-300 text-emerald-800' :
                    wo.status === 'Rejected' ? 'bg-rose-300 text-rose-800' :
                    wo.status === 'In Progress' ? 'bg-blue-300 text-blue-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {wo.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2"><strong>Issue:</strong> {wo.issue}</p>
                {wo.solution && <p className="text-sm text-slate-600 mt-1"><strong>Solution:</strong> {wo.solution}</p>}
                {wo.rejection_reason && <p className="text-sm text-rose-600 mt-1"><strong>Rejection Reason:</strong> {wo.rejection_reason}</p>}
              </div>

              {/* Attest / Reject actions when status is 'Done' */}
              {wo.status === 'Done' && (
                <div className="flex gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleAttest(wo.id)}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:cursor-pointer"
                  >
                    <CheckCircle className="h-4 w-4" /> Attest & Close
                  </button>
                  <button
                    onClick={() => setRejectId(wo.id)}
                    className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                </div>
              )}

              {/* Inline Reject Reason Modal */}
              {rejectId === wo.id && (
                <div className="mt-3 p-3 bg-rose-50 rounded-lg border border-rose-200 space-y-2">
                  <textarea
                    placeholder="Provide reason for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full text-xs p-2 border border-rose-300 rounded focus:outline-none text-black focus:ring-2 focus:ring-rose-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setRejectId(null)} className="text-xs px-3 py-1 bg-slate-200 rounded text-black hover:cursor-pointer">Cancel</button>
                    <button onClick={() => handleReject(wo.id)} className="text-xs px-3 py-1 bg-rose-600 text-white rounded hover:cursor-pointer">Confirm Rejection</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};