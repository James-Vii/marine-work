'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/lib/types';
import { Shield, User, Anchor } from 'lucide-react';

export const StickyUserSwitcher = () => {
  const { roleFilter, setRoleFilter, currentUser, setCurrentUser, allUsers } = useAuth();

  const filteredUsers = allUsers.filter((u) => u.role === roleFilter);

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-lg px-6 py-3 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center space-x-2 font-bold text-lg text-cyan-400">
        <Anchor className="h-6 w-6" />
        <span>VesselOps Portal</span>
      </div>

      <div className="flex flex-row items-center gap-4 bg-slate-800/80 p-1.5 rounded-lg border border-slate-700">
        {/* Role Filter Dropdown */}
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-slate-400 ml-2" />
          <span className="text-xs font-semibold uppercase text-slate-400">Role Category:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole)}
            className="bg-slate-900 text-slate-100 text-sm font-medium rounded-md px-3 py-1.5 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 hover:cursor-pointer"
          >
            <option value="Admin">Admin</option>
            <option value="Captain">Captain</option>
            <option value="Crew">Crew</option>
          </select>
        </div>

        <div className="h-6 w-[1px] bg-slate-700" />

        {/* Member Switcher Dropdown */}
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-slate-400 ml-2" />
          <span className="text-xs font-semibold uppercase text-slate-400">Active Member:</span>
          <select
            value={currentUser?.id || ''}
            onChange={(e) => {
              const selected = allUsers.find((u) => u.id === e.target.value);
              if (selected) setCurrentUser(selected);
            }}
            className="bg-slate-900 text-slate-100 text-sm font-medium rounded-md px-3 py-1.5 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 hover:cursor-pointer"
          >
            {filteredUsers.length === 0 ? (
              <option value="">No members in role</option>
            ) : (
              filteredUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Active Context Status
      {currentUser && (
        <div className="text-xs text-slate-300 bg-slate-800 px-3 py-1.5 rounded-md border border-slate-700">
          Viewing as: <strong className="text-cyan-300">{currentUser.full_name}</strong> (
          <span className="text-amber-400">{currentUser.role}</span>)
        </div>
      )} */}
    </header>
  );
};