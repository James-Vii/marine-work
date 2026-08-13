export type UserRole = 'Admin' | 'Captain' | 'Crew';
export type WorkOrderStatus = 'Open' | 'In Progress' | 'Done' | 'Attested' | 'Rejected';

export interface Vessel {
  id: string;
  name: string;
  code: string;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  vessel_id: string | null;
  created_at: string;
}

export interface WorkOrder {
  id: string;
  title: string;
  issue: string;
  solution?: string | null;
  rejection_reason?: string | null;
  status: WorkOrderStatus;
  vessel_id: string;
  assigned_crew_id: string | null;
  created_by_id: string | null;
  created_at: string;
  updated_at: string;
}