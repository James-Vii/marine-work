'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Vessel, Profile, UserRole } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { Ship, UserPlus, Link2, Users, Anchor, ShieldCheck } from 'lucide-react';

// Extended Profile type to include joined vessel details
interface ProfileWithVessel extends Profile {
  vessels?: { name: string; code: string } | null;
}

export const AdminDashboard = () => {
  const { refreshUsers } = useAuth();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [users, setUsers] = useState<ProfileWithVessel[]>([]);
  const [filterRole, setFilterRole] = useState<'ALL' | 'Captain' | 'Crew'>('ALL');

  // Form states
  const [vesselName, setVesselName] = useState('');
  const [vesselCode, setVesselCode] = useState('');
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('Crew');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedVessel, setSelectedVessel] = useState('');

  const fetchData = async () => {
    // Fetch vessels
    const { data: vData } = await supabase.from('vessels').select('*').order('name');

    // Fetch profiles with vessel relationship joined
    const { data: uData } = await supabase
      .from('profiles')
      .select('*, vessels(name, code)')
      .order('full_name');

    if (vData) setVessels(vData);
    if (uData) setUsers(uData as ProfileWithVessel[]);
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
    fetchData();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName) return;
    await supabase.from('profiles').insert({ full_name: userName, role: userRole });
    setUserName('');
    fetchData();
    refreshUsers();
  };

  const handleAssignUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !selectedVessel) return;
    await supabase.from('profiles').update({ vessel_id: selectedVessel }).eq('id', selectedUser);
    setSelectedUser('');
    setSelectedVessel('');
    fetchData();
    refreshUsers();
  };

  // Filter users for the list view (Captains and Crew)
  const captainAndCrewList = users.filter((u) => {
    if (u.role === 'Admin') return false;
    if (filterRole === 'ALL') return true;
    return u.role === filterRole;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-cyan-700">Admin Operations Dashboard</h1>

      {/* Creation & Assignment Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Vessel Creation */}
        <div className="bg-slate-300 p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 text-cyan-600 font-semibold mb-4">
            <Ship className="h-5 w-5" />
            <h2>Create Vessel</h2>
          </div>
          <form onSubmit={handleCreateVessel} className="space-y-4">
            <input
              type="text"
              placeholder="Vessel Name"
              value={vesselName}
              onChange={(e) => setVesselName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-black"
              required
            />
            <input
              type="text"
              placeholder="Vessel Code (e.g. VS-01)"
              value={vesselCode}
              onChange={(e) => setVesselCode(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-black"
              required
            />
            <button className="w-full bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium py-2 rounded-lg transition hover:cursor-pointer">
              Create Vessel
            </button>
          </form>
        </div>

        {/* User Creation */}
        <div className="bg-slate-300 p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 text-indigo-600 font-semibold mb-4">
            <UserPlus className="h-5 w-5" />
            <h2>Create User</h2>
          </div>
          <form onSubmit={handleCreateUser} className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
              required
            />
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            >
              <option value="Captain">Captain</option>
              <option value="Crew">Crew</option>
            </select>
            <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-lg transition  hover:cursor-pointer">
              Create User
            </button>
          </form>
        </div>

        {/* Assignment */}
        <div className="bg-slate-300 p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-2 text-emerald-600 font-semibold mb-4">
            <Link2 className="h-5 w-5" />
            <h2>Assign User to Vessel</h2>
          </div>
          <form onSubmit={handleAssignUser} className="space-y-4">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-black"
              required
            >
              <option value="">Select User...</option>
              {users
                .filter((u) => u.role !== 'Admin')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.full_name} ({u.role})
                  </option>
                ))}
            </select>
            <select
              value={selectedVessel}
              onChange={(e) => setSelectedVessel(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm bg-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-black"
              required
            >
              <option value="">Select Vessel...</option>
              {vessels.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.code})
                </option>
              ))}
            </select>
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 rounded-lg transition  hover:cursor-pointer">
              Assign to Vessel
            </button>
          </form>
        </div>
      </div>

      {/* NEW: Captains & Crew Directory List View */}
      <div className="bg-slate-300 rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-800">
            <Users className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-bold">Captains & Crew Directory</h2>
            <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-0.5 rounded-full font-medium">
              {captainAndCrewList.length} members
            </span>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-auto text-xs font-medium">
            <button
              onClick={() => setFilterRole('ALL')}
              className={`px-3 py-1.5 rounded-md transition ${filterRole === 'ALL' ? 'bg-slate-300 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                }`}
            >
              All Roles
            </button>
            <button
              onClick={() => setFilterRole('Captain')}
              className={`px-3 py-1.5 rounded-md transition ${filterRole === 'Captain' ? 'bg-slate-300 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                }`}
            >
              Captains
            </button>
            <button
              onClick={() => setFilterRole('Crew')}
              className={`px-3 py-1.5 rounded-md transition ${filterRole === 'Crew' ? 'bg-slate-400 text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900 hover:cursor-pointer'
                }`}
            >
              Crew
            </button>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-400 text-slate-800 text-xs font-semibold uppercase border-b border-slate-200">
                <th className="py-3.5 px-6">Personnel Name</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Assigned Vessel</th>
                <th className="py-3.5 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {captainAndCrewList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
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
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" title="Assigned & Ready" />
                      ) : (
                        <span className="inline-block w-2 h-2 rounded-full bg-amber-400" title="Pending Assignment" />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};