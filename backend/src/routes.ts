import { Router, Request, Response } from 'express';

// Define Interface Models directly for backend type safety
interface Property {
  id: string;
  name: string;
  address: string;
  price: number;
  type: 'Apartment' | 'House' | 'Condo' | 'Commercial';
  bedrooms: number;
  bathrooms: number;
  image: string;
  status: 'Occupied' | 'Vacant' | 'Maintenance';
  description: string;
  size: number;
  yearBuilt: number;
}

interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  rentStatus: 'Paid' | 'Unpaid' | 'Overdue';
  leaseStart: string;
  leaseEnd: string;
  rentAmount: number;
}

interface MaintenanceRequest {
  id: string;
  propertyId: string;
  tenantId: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Resolved';
  dateSubmitted: string;
}

interface Transaction {
  id: string;
  propertyId: string;
  propertyName: string;
  tenantName: string;
  amount: number;
  type: 'Rent' | 'Maintenance' | 'Expense' | 'Other';
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
}

const router = Router();

// In-memory database seeded with high-quality default records
let properties: Property[] = [
  {
    id: 'prop-1',
    name: 'Serene Heights Penthouse',
    address: '742 Evergreen Terrace, Downtown City',
    price: 4500,
    type: 'Apartment',
    bedrooms: 3,
    bathrooms: 3.5,
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=600&auto=format&fit=crop',
    status: 'Occupied',
    description: 'Stunning luxury penthouse featuring panoramic skyline views, double-height ceilings, a private wrap-around terrace, and state-of-the-art kitchen amenities.',
    size: 2400,
    yearBuilt: 2021,
  },
  {
    id: 'prop-2',
    name: 'Whispering Pines Villa',
    address: '1048 Shady Lane, Suburbs North',
    price: 3200,
    type: 'House',
    bedrooms: 4,
    bathrooms: 3,
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=600&auto=format&fit=crop',
    status: 'Occupied',
    description: 'Elegant family residence situated in a quiet cul-de-sac. Boasts an expansive backyard, fully finished basement, brick fireplace, and smart-home integration.',
    size: 3100,
    yearBuilt: 2018,
  },
  {
    id: 'prop-3',
    name: 'Elite Glass Condo',
    address: '500 Silver Boulevard, Financial District',
    price: 2800,
    type: 'Condo',
    bedrooms: 1,
    bathrooms: 1.5,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=600&auto=format&fit=crop',
    status: 'Vacant',
    description: 'Chic, industrial-style loft featuring floor-to-ceiling glass windows, exposed concrete, quartz countertops, and immediate access to transit and dining.',
    size: 950,
    yearBuilt: 2023,
  },
  {
    id: 'prop-4',
    name: 'Oakwood Townhouse',
    address: '12 Gridley Way, Midtown South',
    price: 2400,
    type: 'House',
    bedrooms: 2,
    bathrooms: 2,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=600&auto=format&fit=crop',
    status: 'Occupied',
    description: 'Quaint three-story townhome featuring a private rooftop deck, exposed brick accent walls, gas range, and a highly walkable neighborhood rating.',
    size: 1450,
    yearBuilt: 2015,
  }
];

let tenants: Tenant[] = [
  {
    id: 'ten-1',
    name: 'Alexandra Vance',
    email: 'alexandra.v@nexus.io',
    phone: '+1 (555) 102-3948',
    propertyId: 'prop-1',
    rentStatus: 'Paid',
    leaseStart: '2024-01-01',
    leaseEnd: '2025-12-31',
    rentAmount: 4500,
  },
  {
    id: 'ten-2',
    name: 'Marcus Brody',
    email: 'mbrody@chronos.org',
    phone: '+1 (555) 230-5819',
    propertyId: 'prop-2',
    rentStatus: 'Overdue',
    leaseStart: '2023-06-15',
    leaseEnd: '2026-06-14',
    rentAmount: 3200,
  }
];

let maintenanceRequests: MaintenanceRequest[] = [
  {
    id: 'req-1',
    propertyId: 'prop-2',
    tenantId: 'ten-2',
    title: 'Water Heater Malfunction',
    description: 'Water heater only outputting lukewarm water. Emitting a low clicking sound. Needs urgent technician attention.',
    priority: 'High',
    status: 'In Progress',
    dateSubmitted: '2026-05-18',
  },
  {
    id: 'req-2',
    propertyId: 'prop-1',
    tenantId: 'ten-1',
    title: 'Balcony Door Seal Replacement',
    description: 'Draft passing through the master bedroom sliding door seal. Whistling noise during strong drafts.',
    priority: 'Low',
    status: 'Pending',
    dateSubmitted: '2026-05-19',
  }
];

let transactions: Transaction[] = [
  {
    id: 'tx-1',
    propertyId: 'prop-1',
    propertyName: 'Serene Heights Penthouse',
    tenantName: 'Alexandra Vance',
    amount: 4500,
    type: 'Rent',
    date: '2026-05-01',
    status: 'Completed',
  },
  {
    id: 'tx-2',
    propertyId: 'prop-2',
    propertyName: 'Whispering Pines Villa',
    tenantName: 'Marcus Brody',
    amount: 3200,
    type: 'Rent',
    date: '2026-05-01',
    status: 'Failed',
  }
];

// --- 1. PROPERTY API ENDPOINTS ---
router.get('/properties', (req: Request, res: Response) => {
  res.json(properties);
});

router.post('/properties', (req: Request, res: Response) => {
  const newProp = req.body;
  const property: Property = {
    ...newProp,
    id: `prop-${Date.now()}`
  };
  properties.unshift(property);
  res.status(201).json(property);
});

router.put('/properties/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updatedProp = req.body;
  properties = properties.map(p => p.id === id ? { ...p, ...updatedProp } : p);
  res.json(properties.find(p => p.id === id));
});

router.delete('/properties/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  properties = properties.filter(p => p.id !== id);
  // Revert related leases
  tenants = tenants.filter(t => t.propertyId !== id);
  res.json({ message: `Property ${id} deleted successfully.` });
});

// --- 2. TENANT / LEASE API ENDPOINTS ---
router.get('/tenants', (req: Request, res: Response) => {
  res.json(tenants);
});

router.post('/tenants', (req: Request, res: Response) => {
  const newTenant = req.body;
  const tenant: Tenant = {
    ...newTenant,
    id: `ten-${Date.now()}`
  };
  tenants.unshift(tenant);
  
  // Set linked property to Occupied
  properties = properties.map(p => p.id === tenant.propertyId ? { ...p, status: 'Occupied' } : p);
  res.status(201).json(tenant);
});

router.delete('/tenants/:id/terminate', (req: Request, res: Response) => {
  const { id } = req.params;
  const tenant = tenants.find(t => t.id === id);
  if (tenant) {
    // Set property back to vacant
    properties = properties.map(p => p.id === tenant.propertyId ? { ...p, status: 'Vacant' } : p);
    tenants = tenants.filter(t => t.id !== id);
    res.json({ message: `Lease for tenant ${id} terminated. Unit is now vacant.` });
  } else {
    res.status(404).json({ error: 'Tenant lease not found.' });
  }
});

// --- 3. MAINTENANCE API ENDPOINTS ---
router.get('/maintenance', (req: Request, res: Response) => {
  res.json(maintenanceRequests);
});

router.post('/maintenance', (req: Request, res: Response) => {
  const newReq = req.body;
  const request: MaintenanceRequest = {
    ...newReq,
    id: `req-${Date.now()}`
  };
  maintenanceRequests.unshift(request);
  res.status(201).json(request);
});

router.put('/maintenance/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  maintenanceRequests = maintenanceRequests.map(r => r.id === id ? { ...r, status } : r);
  res.json(maintenanceRequests.find(r => r.id === id));
});

// --- 4. TRANSACTION / FINANCE API ENDPOINTS ---
router.get('/finance', (req: Request, res: Response) => {
  res.json(transactions);
});

router.post('/finance', (req: Request, res: Response) => {
  const newTx = req.body;
  const transaction: Transaction = {
    ...newTx,
    id: `tx-${Date.now()}`
  };
  transactions.unshift(transaction);
  res.status(201).json(transaction);
});

export default router;
