// Basic types for the PoC
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  dietaryPreferences: string[];
  address?: Address;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface Cake {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  dietaryTags: string[];
  allergens: string[];
  sizes: CakeSize[];
  customizable: boolean;
  bakeryId: string;
  bakeryName: string;
  rating: number;
  reviewCount: number;
}

export interface CakeSize {
  id: string;
  name: string;
  weight: string;
  price: number;
  serves: number;
}

export interface CartItem {
  id: string;
  cakeId: string;
  cake: Cake;
  sizeId: string;
  size: CakeSize;
  quantity: number;
  customizations?: Customization[];
  totalPrice: number;
}

export interface Customization {
  id: string;
  type: 'message' | 'color' | 'flavor';
  value: string;
  additionalPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: Address;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  createdAt: string;
  estimatedDelivery: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface DeliverySlot {
  id: string;
  date: string;
  timeSlot: string;
  price: number;
  available: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'upi' | 'card' | 'cod';
  details: string;
}

export interface WishlistItem {
  id: string;
  cakeId: string;
  cake: Cake;
  addedAt: string;
}

export interface NotificationPreferences {
  availabilityNotifications: boolean;
  priceDropNotifications: boolean;
  newCakeNotifications: boolean;
  orderUpdates: boolean;
}

export interface AvailabilityNotification {
  id: string;
  cakeId: string;
  cakeName: string;
  message: string;
  type: 'availability' | 'price_drop' | 'new_cake';
  createdAt: string;
  read: boolean;
  actionUrl?: string;
}

// Admin Module Types
export type AdminRole = 'ops_lead' | 'dispatcher' | 'vendor_mgr' | 'viewer';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  lastLogin: string;
}

export interface Alert {
  id: string;
  type: 'weather' | 'vendor' | 'ingredient' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  affectedAreas?: string[];
  impact?: string;
  createdAt: string;
  status: 'active' | 'resolved' | 'acknowledged';
}

export interface KPI {
  onTimeDelivery: number;
  atRiskOrders: number;
  capacityPercent: number;
  inventoryPercent: number;
  ordersToday: number;
  timeWindow: string;
}

export interface Event {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  agent?: string;
  correlation?: string;
  level?: number;
}

export interface Plan {
  id: string;
  version: string;
  status: 'draft' | 'active' | 'committed' | 'archived';
  goals: {
    onTime: string;
    substitutions: string;
    margin: string;
  };
  agents: AgentSummary[];
  conflicts: PlanConflict[];
  createdAt: string;
}

export interface AgentSummary {
  name: string;
  status: string;
  details: string;
  lastUpdate?: string;
}

export interface PlanConflict {
  id: string;
  type: 'capacity' | 'substitution' | 'timing';
  description: string;
  severity: 'low' | 'medium' | 'high';
  affectedVendor?: string;
  affectedArea?: string;
}

export interface SLAOrder {
  id: string;
  orderId: string;
  riskType: 'ETA_SLIP' | 'PREP_CONFLICT' | 'CAPACITY_ISSUE';
  currentETA: string;
  riskLevel: number;
  options: ResolutionOption[];
  status: 'pending' | 'resolved' | 'escalated';
}

export interface ResolutionOption {
  eta: string;
  fee: number;
  description: string;
  impact?: string;
}

export interface Capacity {
  kitchen: KitchenCapacity[];
  courier: CourierCapacity[];
  lastUpdated: string;
}

export interface KitchenCapacity {
  vendorId: string;
  vendorName: string;
  capacity: number;
  status: 'normal' | 'warning' | 'critical';
  issues?: string[];
  equipment?: EquipmentStatus[];
}

export interface CourierCapacity {
  areaId: string;
  areaName: string;
  capacity: number;
  eta: number;
  conditions?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  status: 'show' | 'hide';
  stock: 'good' | 'low' | 'out';
  substitution?: string;
  tags: string[];
  vendorId: string;
  vendorName?: string;
}

export interface CommunicationTemplate {
  id: string;
  type: 'delay' | 'substitution' | 'eta' | 'incident';
  title: string;
  content: string;
  variables: string[];
  isActive: boolean;
  lastModified: string;
}

export interface AdminOrderDetail extends Order {
  timeline: OrderTimelineEvent[];
  agentTrace: AgentTraceEvent[];
  supportNotes?: string[];
}

export interface OrderTimelineEvent {
  timestamp: string;
  event: string;
  details: string;
  agent?: string;
}

export interface AgentTraceEvent {
  agent: string;
  action: string;
  timestamp: string;
  result: string;
  correlation?: string;
}

export interface EquipmentStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'maintenance';
  lastUpdate: string;
}

// Admin Module Types
export type AdminRole = 'ops_lead' | 'dispatcher' | 'vendor_mgr' | 'viewer';

export interface AdminUser extends User {
  role: AdminRole;
  permissions: string[];
}

export interface Alert {
  id: string;
  type: 'weather' | 'vendor' | 'ingredient' | 'capacity' | 'sla' | 'flight';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  affectedAreas?: string[];
  impact?: string;
  createdAt: string;
  resolvedAt?: string;
  status: 'active' | 'resolved';
}

export interface KPI {
  onTimeDelivery: number; // percentage
  atRiskOrders: number;
  capacityPercent: number; // percentage
  inventoryPercent: number; // percentage
  ordersToday: number;
  timeWindow: string;
}

export interface Event {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  details?: string;
  text?: string;
}

export interface Plan {
  id: string;
  version: string;
  status: 'draft' | 'committed' | 'scheduled';
  goals: {
    onTime: string;
    substitutions: string;
    margin: string;
  };
  agents: AgentSummary[];
  conflicts: Conflict[];
  createdAt: string;
  committedAt?: string;
}

export interface AgentSummary {
  name: string;
  status: string;
  details: string;
}

export interface Conflict {
  id: string;
  type: 'capacity' | 'substitution' | 'sla';
  description: string;
  severity: 'low' | 'medium' | 'high';
  affectedVendor?: string;
  affectedArea?: string;
  resolution?: string;
}

export interface SLAOrder {
  id: string;
  orderId: string;
  riskType: 'ETA_SLIP' | 'PREP_CONFLICT' | 'CAPACITY_OVERFLOW';
  currentETA: string;
  riskLevel: number; // minutes
  options: SLAOption[];
  status: 'pending' | 'resolved';
}

export interface SLAOption {
  eta: string;
  fee: number;
  description: string;
}

export interface Capacity {
  kitchen: KitchenCapacity[];
  courier: CourierCapacity[];
}

export interface KitchenCapacity {
  vendorId: string;
  vendorName: string;
  capacity: number; // percentage
  status: 'normal' | 'high' | 'critical';
  issues?: string[];
}

export interface CourierCapacity {
  areaId: string;
  areaName: string;
  capacity: number;
  eta: number; // minutes
  conditions?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  status: 'show' | 'hide';
  stock: 'good' | 'low' | 'out';
  substitution?: string;
  tags: string[];
  vendorId: string;
}

export interface CommunicationTemplate {
  id: string;
  type: 'delay' | 'substitution' | 'eta';
  title: string;
  content: string;
  variables: string[];
  isActive: boolean;
}

export interface AdminOrderDetail extends Order {
  timeline: OrderEvent[];
  agentTrace: AgentTrace[];
}

export interface OrderEvent {
  timestamp: string;
  event: string;
  details: string;
  agent?: string;
}

export interface AgentTrace {
  agent: string;
  action: string;
  timestamp: string;
  result: string;
  metadata?: Record<string, any>;
}
