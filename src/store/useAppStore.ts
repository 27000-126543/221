import { create } from 'zustand';
import type {
  User,
  UserRole,
  ChargingStation,
  ChargingPile,
  Booking,
  ChargingSession,
  Order,
  WorkOrder,
  Complaint,
  Notification,
  FinanceReport,
  DailyReport,
  ChargingData,
} from '../types';
import {
  mockUsers,
  mockStations,
  mockPiles,
  mockBookings,
  mockSessions,
  mockOrders,
  mockWorkOrders,
  mockComplaints,
  mockNotifications,
  mockFinanceReports,
  mockDailyReport,
  generateMockChargingData,
} from '../mock/data';

interface AppState {
  currentUser: User | null;
  users: User[];
  stations: ChargingStation[];
  piles: ChargingPile[];
  bookings: Booking[];
  sessions: ChargingSession[];
  orders: Order[];
  workOrders: WorkOrder[];
  complaints: Complaint[];
  notifications: Notification[];
  financeReports: FinanceReport[];
  dailyReport: DailyReport;
  chargingDataMap: Record<string, ChargingData[]>;

  login: (phone: string, role: UserRole) => boolean;
  logout: () => void;
  getBookingsByUser: (userId: string) => Booking[];
  getSessionsByUser: (userId: string) => ChargingSession[];
  getOrdersByUser: (userId: string) => Order[];
  getComplaintsByUser: (userId: string) => Complaint[];
  getNotificationsByUser: (userId: string) => Notification[];
  getWorkOrdersByEngineer: (engineerId: string) => WorkOrder[];
  getPilesByStation: (stationId: string) => ChargingPile[];
  getChargingData: (sessionId: string) => ChargingData[];
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  createBooking: (booking: Omit<Booking, 'id'>) => void;
  cancelBooking: (bookingId: string) => void;
  createComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'liability' | 'status'>) => void;
  updateWorkOrderStatus: (workOrderId: string, status: WorkOrder['status']) => void;
  payOrder: (orderId: string) => void;
  updateStationPriceMultiplier: (stationId: string, multiplier: number) => void;
  updateStationPriority: (stationId: string, priority: number) => void;
  getUnreadNotificationCount: (userId: string) => number;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  users: mockUsers,
  stations: mockStations,
  piles: mockPiles,
  bookings: mockBookings,
  sessions: mockSessions,
  orders: mockOrders,
  workOrders: mockWorkOrders,
  complaints: mockComplaints,
  notifications: mockNotifications,
  financeReports: mockFinanceReports,
  dailyReport: mockDailyReport,
  chargingDataMap: {},

  login: (phone: string, role: UserRole) => {
    const user = get().users.find(u => u.phone === phone && u.role === role);
    if (user) {
      set({ currentUser: user });
      localStorage.setItem('currentUser', JSON.stringify(user));
      return true;
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null });
    localStorage.removeItem('currentUser');
  },

  getBookingsByUser: (userId: string) => {
    return get().bookings.filter(b => b.userId === userId);
  },

  getSessionsByUser: (userId: string) => {
    return get().sessions.filter(s => s.userId === userId);
  },

  getOrdersByUser: (userId: string) => {
    return get().orders.filter(o => o.userId === userId);
  },

  getComplaintsByUser: (userId: string) => {
    return get().complaints.filter(c => c.userId === userId);
  },

  getNotificationsByUser: (userId: string) => {
    return get().notifications.filter(n => n.userId === userId);
  },

  getWorkOrdersByEngineer: (engineerId: string) => {
    return get().workOrders.filter(w => w.engineerId === engineerId);
  },

  getPilesByStation: (stationId: string) => {
    return get().piles.filter(p => p.stationId === stationId);
  },

  getChargingData: (sessionId: string) => {
    const existing = get().chargingDataMap[sessionId];
    if (existing) return existing;
    
    const newData = generateMockChargingData(sessionId, 30);
    set(state => ({
      chargingDataMap: { ...state.chargingDataMap, [sessionId]: newData }
    }));
    return newData;
  },

  markNotificationRead: (notifId: string) => {
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === notifId ? { ...n, read: true } : n
      )
    }));
  },

  markAllNotificationsRead: (userId: string) => {
    set(state => ({
      notifications: state.notifications.map(n =>
        n.userId === userId ? { ...n, read: true } : n
      )
    }));
  },

  addNotification: (notification) => {
    const newNotif: Notification = {
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    set(state => ({
      notifications: [newNotif, ...state.notifications]
    }));
  },

  createBooking: (booking) => {
    const newBooking: Booking = {
      ...booking,
      id: `booking-${Date.now()}`,
    };
    set(state => ({
      bookings: [newBooking, ...state.bookings]
    }));
  },

  cancelBooking: (bookingId: string) => {
    set(state => ({
      bookings: state.bookings.map(b =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      )
    }));
  },

  createComplaint: (complaint) => {
    const newComplaint: Complaint = {
      ...complaint,
      id: `complaint-${Date.now()}`,
      createdAt: new Date().toISOString(),
      liability: 'pending',
      status: 'pending',
    };
    set(state => ({
      complaints: [newComplaint, ...state.complaints]
    }));
  },

  updateWorkOrderStatus: (workOrderId: string, status: WorkOrder['status']) => {
    set(state => ({
      workOrders: state.workOrders.map(w =>
        w.id === workOrderId ? { ...w, status } : w
      )
    }));
  },

  payOrder: (orderId: string) => {
    set(state => ({
      orders: state.orders.map(o =>
        o.id === orderId ? { ...o, status: 'paid' as const, paidAt: new Date().toISOString() } : o
      )
    }));
  },

  updateStationPriceMultiplier: (stationId: string, multiplier: number) => {
    set(state => ({
      stations: state.stations.map(s =>
        s.id === stationId ? { ...s, priceMultiplier: multiplier } : s
      )
    }));
  },

  updateStationPriority: (stationId: string, priority: number) => {
    set(state => ({
      stations: state.stations.map(s =>
        s.id === stationId ? { ...s, priority } : s
      )
    }));
  },

  getUnreadNotificationCount: (userId: string) => {
    return get().notifications.filter(n => n.userId === userId && !n.read).length;
  },
}));
