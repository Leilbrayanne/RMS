export interface Property {
  id: string;
  name: string;
  address: string;
  price: number; // Monthly rent price in USD
  type: 'Apartment' | 'House' | 'Condo' | 'Commercial';
  bedrooms: number;
  bathrooms: number;
  image: string; // Curated image URL or relative asset path
  status: 'Occupied' | 'Vacant' | 'Maintenance';
  description: string;
  size: number; // Square feet
  yearBuilt: number;
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string; // The property the tenant is renting
  rentStatus: 'Paid' | 'Unpaid' | 'Overdue';
  leaseStart: string; // YYYY-MM-DD
  leaseEnd: string; // YYYY-MM-DD
  rentAmount: number;
}

export interface MaintenanceRequest {
  id: string;
  propertyId: string;
  tenantId: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Resolved';
  dateSubmitted: string; // YYYY-MM-DD
}

export interface Transaction {
  id: string;
  propertyId: string;
  propertyName: string;
  tenantName: string;
  amount: number;
  type: 'Rent' | 'Maintenance' | 'Expense' | 'Other';
  date: string; // YYYY-MM-DD
  status: 'Completed' | 'Pending' | 'Failed';
}
