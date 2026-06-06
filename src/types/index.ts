export type UserRole = 'user' | 'admin' | 'engineer' | 'finance' | 'executive';

export type BatteryType = 'lithium' | 'ternary' | 'lfp';

export type PileStatus = 'available' | 'charging' | 'reserved' | 'fault' | 'maintenance';

export type BookingStatus = 'pending' | 'confirmed' | 'queued' | 'cancelled' | 'completed';

export type ChargingStatus = 'charging' | 'completed' | 'interrupted' | 'error';

export type OrderStatus = 'unpaid' | 'paid' | 'refunded';

export type WorkOrderPriority = 'low' | 'medium' | 'high' | 'urgent';

export type WorkOrderStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

export type ComplaintLiability = 'device' | 'user' | 'pending';

export type ComplaintStatus = 'pending' | 'processing' | 'resolved' | 'rejected';

export type NotificationType = 'booking' | 'alert' | 'workorder' | 'complaint' | 'finance' | 'system';

export interface User {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  avatar?: string;
  balance: number;
  points: number;
  vehicles: Vehicle[];
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
  model: string;
  batteryType: BatteryType;
  batteryCapacity: number;
  recommendedPower: number;
}

export interface ChargingStation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  district: string;
  totalPiles: number;
  availablePiles: number;
  utilizationRate: number;
  priceMultiplier: number;
  priority: number;
  faultRate?: number;
  satisfaction?: number;
}

export interface ChargingPile {
  id: string;
  stationId: string;
  pileNumber: string;
  power: number;
  status: PileStatus;
  currentLoad: number;
  maxLoad: number;
}

export interface Booking {
  id: string;
  userId: string;
  stationId: string;
  pileId: string;
  vehicleId: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  queuePosition?: number;
  stationName?: string;
  pileNumber?: string;
}

export interface ChargingSession {
  id: string;
  bookingId?: string;
  userId: string;
  pileId: string;
  stationId: string;
  startTime: string;
  endTime?: string;
  startSoc: number;
  endSoc?: number;
  totalEnergy?: number;
  status: ChargingStatus;
  stationName?: string;
  pileNumber?: string;
}

export interface ChargingData {
  id: string;
  sessionId: string;
  timestamp: string;
  current: number;
  voltage: number;
  temperature: number;
  power: number;
  soc: number;
}

export interface Order {
  id: string;
  sessionId: string;
  userId: string;
  amount: number;
  electricityCost: number;
  serviceCost: number;
  peakPeriod: boolean;
  status: OrderStatus;
  paidAt?: string;
  stationName?: string;
  pileNumber?: string;
  startTime?: string;
  endTime?: string;
  totalEnergy?: number;
}

export interface WorkOrder {
  id: string;
  pileId: string;
  stationId: string;
  engineerId?: string;
  engineerName?: string;
  faultType: string;
  description: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  createdAt: string;
  stationName?: string;
  pileNumber?: string;
}

export interface MaintenanceReport {
  id: string;
  workOrderId: string;
  engineerId: string;
  description: string;
  partsReplaced: string[];
  cost: number;
  completedAt: string;
  images: string[];
}

export interface Complaint {
  id: string;
  userId: string;
  userName?: string;
  sessionId?: string;
  stationName?: string;
  pileNumber?: string;
  type: string;
  description: string;
  screenshots?: string[];
  images?: string[];
  liability: ComplaintLiability;
  compensationPoints?: number;
  status: ComplaintStatus;
  response?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  read?: boolean;
  hasAttachment?: boolean;
  createdAt: string;
}

export interface FinanceReport {
  id: string;
  month: string;
  stationId?: string;
  stationName?: string;
  totalCharging: number;
  serviceRevenue: number;
  electricityCost: number;
  maintenanceCost: number;
  profit: number;
  generatedAt: string;
}

export interface DailyReport {
  id: string;
  date: string;
  totalCharging: number;
  totalOrders: number;
  totalRevenue: number;
  avgUtilization: number;
  faultCount: number;
  newUsers: number;
}
