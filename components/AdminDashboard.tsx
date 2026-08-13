'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Vessel, Profile, UserRole, WorkOrder } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import {
  Ship,
  Users,
  ClipboardList,
  Plus,
  X,
  Anchor,
  ShieldCheck,
  UserPlus,
  CheckCircle2,
  Clock,
  UserCheck

} from 'lucide-react';

interface ProfileWithVessel extends Profile {
  vessels?: { name: string; code: string } | null;
}

export const AdminDashboard = () => {
  const { refreshUsers } = useAuth();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [users, setUsers] = useState<ProfileWithVessel[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [filterRole, setFilterRole] = useState<'ALL' | 'Captain' | 'Crew'>('ALL');

  // Modal Control States
  const [isVesselModalOpen, setIsVesselModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  // Quick Assign Modal State
  const [selectedUserToAssign, setSelectedUserToAssign] = useState<ProfileWithVessel | null>(null);
  const [assignModalVesselId, setAssignModalVesselId] = useState<string>('');

  // Form States
  const [vesselName, setVesselName] = useState('');
  const [vesselCode, setVesselCode] = useState('');

  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('Crew');
  const [assignedVesselId, setAssignedVesselId] = useState('');

  const fetchData = async () => {
    const { data: vData } = await supabase.from('vessels').select('*').order('name');
    const { data: uData } = await supabase.from('profiles').select('*, vessels(name, code)').order('full_name');
    const { data: woData } = await supabase.from('work_orders').select('*');

    if (vData) setVessels(vData);
    if (uData) setUsers(uData as ProfileWithVessel[]);
    if (woData) setWorkOrders(woData);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateVessel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vesselName || !vesselCode) return;
    await supabase.from('vessels').insert({ name: vesselName, code: vesselCode });
    setVesselName('');
    setVesselCode('');
    setIsVesselModalOpen(false);
    fetchData();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName) return;

    await supabase.from('profiles').insert({
      full_name: userName,
      role: userRole,
      vessel_id: assignedVesselId ? assignedVesselId : null,
    });

    setUserName('');
    setUserRole('Crew');
    setAssignedVesselId('');
    setIsUserModalOpen(false);
    fetchData();
    refreshUsers();
  };

  const handleAssignVesselToUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserToAssign || !assignModalVesselId) return;

    await supabase
      .from('profiles')
      .update({ vessel_id: assignModalVesselId })
      .eq('id', selectedUserToAssign.id);

    setSelectedUserToAssign(null);
    setAssignModalVesselId('');
    fetchData();
    refreshUsers();
  };

  const captainAndCrewList = users.filter((u) => {
    if (u.role === 'Admin') return false;
    if (filterRole === 'ALL') return true;
    return u.role === filterRole;
  });

  // Calculate Metrics
  const totalCaptainsCrew = users.filter((u) => u.role !== 'Admin').length;
  const totalWorkOrders = workOrders.length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-cyan-800">Admin Operations Dashboard</h1>
          <p className="text-sm text-slate-500">Fleet management, crew deployment, and global work order monitoring.</p>
        </div>
      </div>

      {/* 1. Metrics Summary Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-slate-300 p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-800">Total Vessels</p>
            <p className="text-3xl font-extrabold text-slate-800 mt-1">{vessels.length}</p>
          </div>
          <div className="p-3 bg-cyan-50 text-cyan-600 rounded-xl">
            <Ship className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-slate-300 p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-800">Captains & Crew</p>
            <p className="text-3xl font-extrabold text-slate-800 mt-1">{totalCaptainsCrew}</p>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-slate-300 p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-800">Work Orders</p>
            <p className="text-3xl font-extrabold text-slate-800 mt-1">{totalWorkOrders}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <ClipboardList className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 2. Fleet Overview Cards Grid */}
      <div className="space-y-4 border border-slate-700 p-4 rounded-xl shadow-sm bg-slate-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Ship className="h-5 w-5 text-cyan-600" />
            <h2 className="text-lg font-bold text-slate-800">Fleet Vessels</h2>
          </div>
          <button
            onClick={() => setIsVesselModalOpen(true)}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm hover:cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Vessel
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vessels.length === 0 ? (
            <div className="col-span-full bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-400">
              No vessels created yet. Click "+ Add Vessel" to get started.
            </div>
          ) : (
            vessels.map((vessel) => {
              const assignedPersonnel = users.filter((u) => u.vessel_id === vessel.id);
              const vesselOrders = workOrders.filter((w) => w.vessel_id === vessel.id);
              const activeOrders = vesselOrders.filter((w) => w.status === 'Open' || w.status === 'In Progress');

              return (
                <div key={vessel.id} className="bg-slate-300 p-6 rounded-xl border border-slate-400 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{vessel.name}</h3>
                        <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          {vessel.code}
                        </span>
                      </div>
                      <span className="p-2 bg-slate-50 text-slate-600 rounded-lg">
                        <Anchor className="h-5 w-5" />
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                      <div>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" /> Personnel
                        </p>
                        <p className="text-sm font-semibold text-slate-700 mt-0.5">
                          {assignedPersonnel.length} Onboard
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> Active Orders
                        </p>
                        <p className="text-sm font-semibold text-slate-700 mt-0.5">
                          {activeOrders.length} Pending
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-300 p-2.5 rounded-lg text-xs text-slate-500 flex justify-between items-center border border-slate-400">
                    <span>Total Orders Logged:</span>
                    <span className="font-bold text-slate-700">{vesselOrders.length}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Captains & Crew Directory Table */}
      <div className="bg-slate-300 rounded-xl shadow-sm border border-slate-400 overflow-hidden p-4">
        <div className="p-6 border-b border-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-800">
            <Users className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold">Captains & Crew Directory</h2>
            <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-medium">
              {captainAndCrewList.length} members
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Filter Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-medium">
              <button
                onClick={() => setFilterRole('ALL')}
                className={`px-3 py-1.5 rounded-md transition ${filterRole === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                  }`}
              >
                All Roles
              </button>
              <button
                onClick={() => setFilterRole('Captain')}
                className={`px-3 py-1.5 rounded-md transition ${filterRole === 'Captain' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                  }`}
              >
                Captains
              </button>
              <button
                onClick={() => setFilterRole('Crew')}
                className={`px-3 py-1.5 rounded-md transition ${filterRole === 'Crew' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                  }`}
              >
                Crew
              </button>
            </div>

            <button
              onClick={() => setIsUserModalOpen(true)}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-medium transition shadow-sm hover:cursor-pointer"
            >
              <UserPlus className="h-4 w-4" /> Add Personnel
            </button>
          </div>
        </div>

        {/* Directory Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-300 text-slate-500 text-xs font-semibold uppercase border-b border-slate-400">
                <th className="py-3.5 px-6">Personnel Name</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Assigned Vessel</th>
                <th className="py-3.5 px-6">Assignment Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm bg-slate-300">
              {captainAndCrewList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No personnel found for this role filter.
                  </td>
                </tr>
              ) : (
                captainAndCrewList.map((person) => (
                  <tr key={person.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6 font-medium text-slate-900">
                      {person.full_name}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${person.role === 'Captain'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-indigo-100 text-indigo-800'
                          }`}
                      >
                        <ShieldCheck className="h-3 w-3" />
                        {person.role}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {person.vessels ? (
                        <div className="flex items-center space-x-1.5 text-slate-700 font-medium">
                          <Anchor className="h-4 w-4 text-slate-400" />
                          <span>{person.vessels.name}</span>
                          <span className="text-xs text-slate-400">({person.vessels.code})</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Unassigned</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      {person.vessels ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Assigned
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-600 text-xs font-medium">
                          <Clock className="h-3.5 w-3.5" /> Pending Assignment
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      {!person.vessels && (
                        <button
                          onClick={() => {
                            setSelectedUserToAssign(person);
                            setAssignModalVesselId(vessels[0]?.id || '');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 text-xs font-semibold rounded-lg transition hover:cursor-pointer"
                        >
                          <UserCheck className="h-3.5 w-3.5" /> Assign Vessel
                        </button>
                      )}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Assign Vessel to Unassigned Account */}
      {selectedUserToAssign && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-indigo-600" /> Assign Vessel
              </h3>
              <button
                onClick={() => setSelectedUserToAssign(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600">
              Assigning vessel for <strong className="text-slate-900">{selectedUserToAssign.full_name}</strong> ({selectedUserToAssign.role})
            </div>

            <form onSubmit={handleAssignVesselToUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select Vessel</label>
                <select
                  value={assignModalVesselId}
                  onChange={(e) => setAssignModalVesselId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                  required
                >
                  <option value="" disabled>Choose a vessel...</option>
                  {vessels.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserToAssign(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!assignModalVesselId}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Vessel */}
      {isVesselModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Ship className="h-5 w-5 text-cyan-600" /> Add New Vessel
              </h3>
              <button onClick={() => setIsVesselModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateVessel} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Vessel Name</label>
                <input
                  type="text"
                  placeholder="e.g. SS Poseidon"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-black"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Vessel Code</label>
                <input
                  type="text"
                  placeholder="e.g. POS-01"
                  value={vesselCode}
                  onChange={(e) => setVesselCode(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-black"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsVesselModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium hover:cursor-pointer">
                  Create Vessel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Personnel (Captain / Crew) & Assign Vessel */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-indigo-600" /> Add Personnel
              </h3>
              <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Capt. Ahab or Deckhand John"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Role Category</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                >
                  <option value="Captain">Captain</option>
                  <option value="Crew">Crew</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Assign to Vessel (Optional)</label>
                <select
                  value={assignedVesselId}
                  onChange={(e) => setAssignedVesselId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
                >
                  <option value="">Unassigned</option>
                  {vessels.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium hover:cursor-pointer">
                  Create Personnel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};