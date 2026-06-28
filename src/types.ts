/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CustomerStatus = 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';

export type UserRole = 
  | 'owner' 
  | 'manager' 
  | 'sales_supervisor' 
  | 'support_supervisor' 
  | 'sales_agent' 
  | 'support_agent';

export interface UserRating {
  id: string;
  score: number; // e.g. 10 to 100
  comment: string;
  ratedBy: string; // name
  date: string; // YYYY-MM-DD
}

export interface UserCRM {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  score: number; // Total or average score out of 100
  permissions: string[]; // e.g., 'view_reports', 'manage_customers', 'manage_tasks', 'edit_pipeline'
  ratings: UserRating[];
  password?: string; // Optional password for manual changes and custom login
  avatarUrl?: string; // Base64 or URL for profile image
  bio?: string; // Bio/Description
  nationalId?: string; // National ID
  address?: string; // Work or home address
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  dealValue: number; // in Tomans
  assignedTo: string;
  tags: string[];
  createdAt: string;
  notes: string;
}

export interface Interaction {
  id: string;
  customerId: string;
  type: 'call' | 'email' | 'meeting' | 'note';
  title: string;
  description: string;
  date: string;
  agentName: string;
}

export interface CRMTask {
  id: string;
  customerId?: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  completed: boolean;
  description?: string;
}

export interface CRMEvent {
  id: string;
  title: string;
  description?: string;
  customerId?: string;
  type: 'call' | 'meeting' | 'followup' | 'other';
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // in minutes
  color: string;
}

export interface SalesTarget {
  id: string;
  period: string; // e.g. "تیر ۱۴۰۵"
  targetAmount: number;
  currentAmount: number;
}
