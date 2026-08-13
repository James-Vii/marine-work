'use client';

import { useAuth } from '@/context/AuthContext';
import { AdminDashboard } from '@/components/AdminDashboard';
import { CaptainDashboard } from '@/components/CaptainDashboard';
import { CrewDashboard } from '@/components/CrewDashboard';

export default function Home() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500 font-medium">Loading session state...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-slate-500">Please select a user from the sticky switcher bar above.</p>
      </div>
    );
  }

  switch (currentUser.role) {
    case 'Admin':
      return <AdminDashboard />;
    case 'Captain':
      return <CaptainDashboard />;
    case 'Crew':
      return <CrewDashboard />;
    default:
      return <div>Invalid Role</div>;
  }
}