import {
  Alert,
  KPI,
  Event,
  Plan,
  SLAOrder,
  Capacity,
  MenuItem,
  CommunicationTemplate,
  AdminOrderDetail,
  AdminRole,
} from '../types';

// Mock data for admin module
const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'weather',
    severity: 'medium',
    title: 'Weather: Wind alert',
    message: 'Gusty winds from 5:15 PM',
    affectedAreas: ['Area-NE', 'Area-SW', 'Area-Core'],
    impact: 'Capacity reduced by 20%',
    createdAt: new Date().toISOString(),
    status: 'active',
  },
  {
    id: '2',
    type: 'vendor',
    severity: 'high',
    title: "Kiki's Kitchen : Oven-2 Offline",
    message: 'Oven-2 is down, capacity reduced by 50%',
    impact: 'Capacity reduced by 50%',
    createdAt: new Date().toISOString(),
    status: 'active',
  },
  {
    id: '3',
    type: 'ingredient',
    severity: 'low',
    title: 'Ingredient: Strawberries low',
    message: 'Strawberry stock running low',
    createdAt: new Date().toISOString(),
    status: 'active',
  },
  // Removed resolved wind alert per new requirements
];

const mockKPI: KPI = {
  onTimeDelivery: 82,
  atRiskOrders: 1,
  capacityPercent: 50,
  inventoryPercent: 40,
  ordersToday: 12,
  timeWindow: 'Today',
};

const mockEvents: Event[] = [
  {
    id: '1',
    timestamp: '15:10',
    action: 'Observe:',
    target: 'Telemetry ⇒ Oven B DOWN (Incident INC-2025-0726-OVB).',
  },
  {
    id: '2',
    timestamp: '15:10',
    action: 'Decide:',
    target:
      'Capacity now 50%; wind alert → delivery slowdown. Goal: ≥95% on-time 16:00–19:00. Plan v1:',
  },
  { id: '3', timestamp: '', action: 'T1:', target: 'Shift 60% urgent SKUs to Oven A; defer low-priority SKUs by ≤30 min.' },
  { id: '4', timestamp: '', action: 'T2:', target: 'Open maintenance ticket; request arrival ≤18:15.' },
  { id: '5', timestamp: '', action: 'T3:', target: 'Procure strawberries: 3 kg express (ETA ≤16:30) + 10 kg standard (ETA ≤20:00).' },
  { id: '6', timestamp: '', action: 'T4:', target: 'Notify Ursula with new bake queue & rationale.' },
  {
    id: '7',
    timestamp: '15:10',
    action: 'Command:',
    target: 'Voice Agent open ticket → vendor HearthWright; SLA target 18:15.',
  },
  {
    id: '8',
    timestamp: '15:11',
    action: 'Verify:',
    target: 'Ticket HW-6571, ETA 18:15 confirmed; attach to incident.',
  },
  {
    id: '9',
    timestamp: '15:12',
    action: 'Command:',
    target: 'Notification Agent apply BakePlan v1 to Oven A; ack required.',
  },
  {
    id: '10',
    timestamp: '15:13',
    action: 'Command:',
    target:
      'Procurement Agent PO-EXP-STR-001 (3 kg) + PO-STD-STR-002 (10 kg) with dedup keys; link to incident.',
  },
  {
    id: '11',
    timestamp: '15:15',
    action: 'Observe:',
    target: 'Inventory low alert matches Plan v1 assumption → no replan.',
  },
  {
    id: '12',
    timestamp: '15:20',
    action: 'Observe:',
    target:
      'Express ETA slips to 16:35 → Replan v1.1: swap queue for SKUs needing glaze last. Command: update bake order; Verify applied.',
  },
];

const mockPlan: Plan = {
  id: 'plan-1',
  version: 'v1',
  status: 'draft',
  goals: {
    onTime: 'On-time↑',
    substitutions: 'Subs≤15%',
    margin: 'Margin≥x',
  },
  agents: [
    {
      name: 'Demand Forecaster',
      status: 'spike map ready',
      details: 'Demand forecasting completed',
    },
    {
      name: 'Dynamic Menu',
      status: '7 hides, 5 substitutes',
      details: 'Menu optimization applied',
    },
    {
      name: 'Kitchen Scheduler',
      status: '3 vendors rebalanced',
      details: 'Kitchen capacity optimized',
    },
    {
      name: 'Courier Router',
      status: 'ETA matrix updated',
      details: 'Delivery routes optimized',
    },
    {
      name: 'Pricing & Promotions',
      status: 'storm surcharge',
      details: 'Dynamic pricing applied',
    },
  ],
  conflicts: [
    {
      id: 'conflict-1',
      type: 'capacity',
      description: 'V11 near capacity (84%)',
      severity: 'medium',
      affectedVendor: 'Vendor-11',
    },
    {
      id: 'conflict-2',
      type: 'substitution',
      description: 'Subs > target in Area-SW',
      severity: 'high',
      affectedArea: 'Area-SW',
    },
  ],
  createdAt: new Date().toISOString(),
};

const mockSLAOrders: SLAOrder[] = [
  {
    id: 'sla-1',
    orderId: 'ORD-98721',
    riskType: 'ETA_SLIP',
    currentETA: '19:15',
    riskLevel: 10,
    options: [
      { eta: '19:25', fee: 0, description: 'Free delay' },
      { eta: '19:45', fee: 150, description: '¥150 voucher' },
    ],
    status: 'pending',
  },
  {
    id: 'sla-2',
    orderId: 'ORD-99204',
    riskType: 'PREP_CONFLICT',
    currentETA: '19:30',
    riskLevel: 15,
    options: [
      { eta: '19:45', fee: 0, description: 'Move to Vendor-11' },
      { eta: '20:00', fee: 100, description: '¥100 voucher' },
    ],
    status: 'pending',
  },
];

const mockCapacity: Capacity = {
  kitchen: [
    {
      vendorId: 'v11',
      vendorName: 'Vendor-11',
      capacity: 84,
      status: 'high',
    },
    {
      vendorId: 'kiki',
      vendorName: "Kiki's Kitchen",
      capacity: 40,
      status: 'critical',
      issues: ['Oven-2 down'],
    },
    {
      vendorId: 'v07',
      vendorName: 'Vendor-07',
      capacity: 70,
      status: 'normal',
    },
  ],
  courier: [
    {
      areaId: 'ne',
      areaName: 'Area-NE',
      capacity: 26,
      eta: 28,
    },
    {
      areaId: 'sw',
      areaName: 'Area-SW',
      capacity: 18,
      eta: 22,
      conditions: 'rain',
    },
    {
      areaId: 'core',
      areaName: 'Area-Core',
      capacity: 32,
      eta: 19,
    },
  ],
};

const mockMenuItems: MenuItem[] = [
  {
    id: 'menu-1',
    name: 'Fresh Strawberry Photo Cake',
    status: 'hide',
    stock: 'low',
    substitution: 'Mixed Berry',
    tags: ['photo', 'strawberry'],
    vendorId: 'v11',
  },
  {
    id: 'menu-2',
    name: 'Choc Truffle 1kg',
    status: 'show',
    stock: 'good',
    tags: ['chocolate', 'truffle'],
    vendorId: 'v23',
  },
];

const mockTemplates: CommunicationTemplate[] = [
  {
    id: 'template-1',
    type: 'delay',
    title: 'Delay Template',
    content: 'Your order {order_id} now arrives at {new_eta}. We\'ve waived {fee}.',
    variables: ['order_id', 'new_eta', 'fee'],
    isActive: true,
  },
];

const mockOrderDetail: AdminOrderDetail = {
  id: 'ORD-98721',
  userId: 'user-1',
  items: [],
  totalAmount: 1199,
  status: 'delivered',
  deliveryAddress: {
    id: 'addr-1',
    street: '123 Main St',
    city: 'Koriko',
    state: 'Tamil Nadu',
    pincode: '600045',
  },
  deliverySlot: {
    id: 'slot-1',
    date: '2024-07-26',
    timeSlot: '19:15',
    price: 0,
    available: true,
  },
  paymentMethod: {
    id: 'pay-1',
    type: 'upi',
    details: 'UPI: user@upi',
  },
  createdAt: '2024-07-26T17:05:00Z',
  estimatedDelivery: '2024-07-26T19:15:00Z',
  timeline: [
    {
      timestamp: '17:05',
      event: 'PDP→Customization',
      details: 'valid',
    },
    {
      timestamp: '17:06',
      event: 'SLA→ Options',
      details: '19:15(+¥50)/19:45',
    },
    {
      timestamp: '17:06',
      event: 'Kitchen→ Vendor-11',
      details: 'slot locked',
    },
    {
      timestamp: '17:07',
      event: 'Courier→ ETA',
      details: '19:15 pinned',
    },
    {
      timestamp: '18:25',
      event: 'Route delay',
      details: '+10m',
    },
    {
      timestamp: '18:26',
      event: 'SLA→ Options',
      details: '19:25 free / 19:45 +¥150',
    },
    {
      timestamp: '18:27',
      event: 'Customer chose',
      details: '19:25',
    },
    {
      timestamp: '19:22',
      event: 'Delivered',
      details: 'Order completed',
    },
  ],
  agentTrace: [
    {
      agent: 'PDP Agent',
      action: 'Customization validation',
      timestamp: '17:05',
      result: 'Valid customization applied',
    },
    {
      agent: 'SLA Agent',
      action: 'ETA calculation',
      timestamp: '17:06',
      result: 'Multiple options generated',
    },
    {
      agent: 'Kitchen Agent',
      action: 'Vendor assignment',
      timestamp: '17:06',
      result: 'Vendor-11 slot allocated',
    },
    {
      agent: 'Courier Agent',
      action: 'Route optimization',
      timestamp: '17:07',
      result: 'ETA 19:15 confirmed',
    },
  ],
};

class AdminService {
  // Command Center
  async getCommandCenterData() {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      alerts: mockAlerts,
      kpi: mockKPI,
      events: mockEvents,
      plan: mockPlan,
    };
  }

  // Plan Viewer
  async getPlan(planId: string) {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockPlan;
  }

  async commitPlan(planId: string) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, message: 'Plan committed successfully' };
  }

  async scheduleReplan(planId: string, minutes: number) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true, message: `Replan scheduled in ${minutes} minutes` };
  }

  // SLA Console
  async getSLAOrders(filters?: {
    area?: string;
    risk?: string;
    slot?: string;
  }) {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockSLAOrders;
  }

  async resolveSLAOrder(orderId: string, option: SLAOrder['options'][number]) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, message: 'SLA order resolved' };
  }

  async bulkResolveSLAOrders(orderIds: string[], maxDelay: number) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { success: true, resolved: orderIds.length };
  }

  // Capacity Board
  async getCapacity() {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockCapacity;
  }

  async rebalanceCapacity() {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { success: true, message: 'Capacity rebalanced' };
  }

  // Menu & Substitutions
  async getMenuItems(filters?: {
    tag?: string;
    vendor?: string;
    stock?: string;
  }) {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockMenuItems;
  }

  async toggleMenuItem(itemId: string, status: 'show' | 'hide') {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true, message: `Menu item ${status}ed` };
  }

  async applySubstitution(itemId: string, substitution: string) {
    await new Promise(resolve => setTimeout(resolve, 600));
    return { success: true, message: 'Substitution applied' };
  }

  // Order Detail
  async getOrderDetail(orderId: string) {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockOrderDetail;
  }

  // Communications
  async getTemplates() {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockTemplates;
  }

  async saveTemplate(template: Partial<CommunicationTemplate>) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, message: 'Template saved' };
  }

  async testTemplate(templateId: string, variables: Record<string, string>) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { 
      success: true, 
      preview: 'Your order ORD-12345 now arrives at 19:25. We\'ve waived ¥0.' 
    };
  }

  // Role-based access control
  hasPermission(userRole: AdminRole, permission: string): boolean {
    const rolePermissions: Record<AdminRole, string[]> = {
      ops_lead: ['read', 'write', 'commit', 'admin'],
      dispatcher: ['read', 'write', 'resolve_sla'],
      vendor_mgr: ['read', 'write', 'menu_management'],
      viewer: ['read'],
    };

    return rolePermissions[userRole]?.includes(permission) || false;
  }
}

export const adminService = new AdminService(); 