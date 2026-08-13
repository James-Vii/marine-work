'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, UserRole } from '@/lib/types';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'vessel_ops_active_user_id';

interface AuthContextType {
  currentUser: Profile | null;
  roleFilter: UserRole;
  setRoleFilter: (role: UserRole) => void;
  setCurrentUser: (user: Profile | null) => void;
  allUsers: Profile[];
  refreshUsers: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [roleFilter, setRoleFilter] = useState<UserRole>('Admin');
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [allUsers, setAllUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch users & restore saved session from localStorage
  const fetchUsers = async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('full_name');
    if (!error && data) {
      setAllUsers(data);

      // Check if we have a saved user ID in local storage
      const savedUserId = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      const savedUser = data.find((u) => u.id === savedUserId);

      if (savedUser) {
        // Restore saved user & update role filter to match
        setCurrentUser(savedUser);
        setRoleFilter(savedUser.role);
      } else if (data.length > 0) {
        // Fallback to first user matching current role filter
        const defaultUser = data.find((u) => u.role === roleFilter) || data[0];
        setCurrentUser(defaultUser);
        if (defaultUser) {
          setRoleFilter(defaultUser.role);
          localStorage.setItem(STORAGE_KEY, defaultUser.id);
        }
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Custom handler to switch active user and persist to localStorage
  const handleSetCurrentUser = (user: Profile | null) => {
    setCurrentUser(user);
    if (user) {
      setRoleFilter(user.role);
      localStorage.setItem(STORAGE_KEY, user.id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  // Switch to the first user of the new role category when the role filter changes manually
  const handleSetRoleFilter = (role: UserRole) => {
    setRoleFilter(role);
    if (currentUser && currentUser.role !== role) {
      const match = allUsers.find((u) => u.role === role);
      if (match) {
        setCurrentUser(match);
        localStorage.setItem(STORAGE_KEY, match.id);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        roleFilter,
        setRoleFilter: handleSetRoleFilter,
        setCurrentUser: handleSetCurrentUser,
        allUsers,
        refreshUsers: fetchUsers,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};