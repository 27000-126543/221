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
  dailyReportGenerated: boolean;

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
  createBooking: (booking: Omit<Booking, 'id'>) => { success: boolean; message: string; booking?: Booking };
  cancelBooking: (bookingId: string) => void;
  createComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'liability' | 'status'>) => Complaint;
  updateWorkOrderStatus: (workOrderId: string, status: WorkOrder['status']) => void;
  payOrder: (orderId: string) => { success: boolean; message: string };
  updateStationPriceMultiplier: (stationId: string, multiplier: number) => void;
  updateStationPriority: (stationId: string, priority: number) => void;
  getUnreadNotificationCount: (userId: string) => number;
  findAvailablePile: (stationId: string, duration: number) => ChargingPile | null;
  updateSessionStatus: (sessionId: string, status: ChargingSession['status'], endData?: { endTime: string; endSoc: number; totalEnergy: number }) => void;
  addChargingDataPoint: (sessionId: string, data: Omit<ChargingData, 'id'>) => void;
  createWorkOrderForPile: (pileId: string, faultType: string, description: string, priority: WorkOrder['priority']) => void;
  updateUserBalance: (userId: string, amount: number) => void;
  updateUserPoints: (userId: string, points: number) => void;
  updatePileStatus: (pileId: string, status: ChargingPile['status']) => void;
  processComplaint: (complaintId: string) => void;
  generateDailyReport: () => void;
  processQueueBookings: (stationId: string) => void;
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
  dailyReportGenerated: false,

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
      read: false,
      hasAttachment: false,
      ...notification,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    set(state => ({
      notifications: [newNotif, ...state.notifications]
    }));
  },

  findAvailablePile: (stationId: string, duration: number) => {
    const stationPiles = get().getPilesByStation(stationId);
    const availablePiles = stationPiles.filter(p => p.status === 'available');
    
    if (availablePiles.length === 0) return null;
    
    const sortedPiles = [...availablePiles].sort((a, b) => {
      const loadDiff = a.currentLoad - b.currentLoad;
      if (loadDiff !== 0) return loadDiff;
      return b.power - a.power;
    });
    
    return sortedPiles[0];
  },

  createBooking: (booking) => {
    const { stations, piles, findAvailablePile, addNotification, processQueueBookings } = get();
    const station = stations.find(s => s.id === booking.stationId);
    
    if (!station) {
      return { success: false, message: '充电站不存在' };
    }
    
    const availablePile = findAvailablePile(booking.stationId, 2);
    
    if (availablePile) {
      const newBooking: Booking = {
        ...booking,
        id: `booking-${Date.now()}`,
        pileId: availablePile.id,
        pileNumber: availablePile.pileNumber,
        status: 'confirmed',
        stationName: station.name,
      };
      
      set(state => ({
        bookings: [newBooking, ...state.bookings],
        piles: state.piles.map(p => 
          p.id === availablePile.id ? { ...p, status: 'reserved' as const } : p
        ),
      }));
      
      addNotification({
        userId: booking.userId,
        type: 'booking',
        title: '预约确认',
        content: `您已成功预约${station.name} ${availablePile.pileNumber} 充电桩，请按时到达`,
        relatedId: newBooking.id,
        hasAttachment: true,
      });
      
      return { success: true, message: '预约成功', booking: newBooking };
    } else {
      const queueBookings = get().bookings.filter(
        b => b.stationId === booking.stationId && b.status === 'queued'
      );
      const queuePosition = queueBookings.length + 1;
      
      const newBooking: Booking = {
        ...booking,
        id: `booking-${Date.now()}`,
        pileId: '',
        status: 'queued',
        queuePosition,
        stationName: station.name,
      };
      
      set(state => ({
        bookings: [newBooking, ...state.bookings],
      }));
      
      addNotification({
        userId: booking.userId,
        type: 'booking',
        title: '进入候补队列',
        content: `您已进入${station.name}候补队列，当前排位第 ${queuePosition} 位，有空位将立即通知您`,
        relatedId: newBooking.id,
        hasAttachment: false,
      });
      
      return { success: true, message: `已进入候补队列，排位第 ${queuePosition} 位`, booking: newBooking };
    }
  },

  processQueueBookings: (stationId: string) => {
    const { bookings, findAvailablePile, addNotification } = get();
    const queuedBookings = bookings
      .filter(b => b.stationId === stationId && b.status === 'queued')
      .sort((a, b) => (a.queuePosition || 0) - (b.queuePosition || 0));
    
    if (queuedBookings.length === 0) return;
    
    const availablePile = findAvailablePile(stationId, 2);
    if (!availablePile) return;
    
    const firstQueue = queuedBookings[0];
    const station = get().stations.find(s => s.id === stationId);
    
    set(state => ({
      bookings: state.bookings.map(b => {
        if (b.id === firstQueue.id) {
          return { ...b, status: 'confirmed' as const, pileId: availablePile.id, pileNumber: availablePile.pileNumber, queuePosition: undefined };
        }
        if (b.stationId === stationId && b.status === 'queued' && b.id !== firstQueue.id) {
          return { ...b, queuePosition: (b.queuePosition || 1) - 1 };
        }
        return b;
      }),
      piles: state.piles.map(p => 
        p.id === availablePile.id ? { ...p, status: 'reserved' as const } : p
      ),
    }));
    
    addNotification({
      userId: firstQueue.userId,
      type: 'booking',
      title: '候补成功',
      content: `恭喜！${station?.name}有空余桩位了，${availablePile.pileNumber} 充电桩已为您锁定`,
      relatedId: firstQueue.id,
      hasAttachment: true,
    });
  },

  cancelBooking: (bookingId: string) => {
    const booking = get().bookings.find(b => b.id === bookingId);
    if (!booking) return;
    
    set(state => ({
      bookings: state.bookings.map(b =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      ),
      piles: state.piles.map(p =>
        p.id === booking.pileId ? { ...p, status: 'available' as const } : p
      ),
    }));
    
    if (booking.stationId) {
      setTimeout(() => get().processQueueBookings(booking.stationId!), 500);
    }
  },

  updateSessionStatus: (sessionId, status, endData) => {
    const session = get().sessions.find(s => s.id === sessionId);
    if (!session) return;
    
    set(state => ({
      sessions: state.sessions.map(s =>
        s.id === sessionId ? { ...s, status, ...endData } : s
      ),
    }));
    
    if (status === 'interrupted') {
      const pile = get().piles.find(p => p.id === session.pileId);
      if (pile) {
        get().updatePileStatus(pile.id, 'fault');
        get().createWorkOrderForPile(
          pile.id,
          '充电安全中断',
          '充电过程中检测到参数异常，系统自动中断充电',
          'urgent'
        );
      }
    }
  },

  addChargingDataPoint: (sessionId, data) => {
    set(state => {
      const existingData = state.chargingDataMap[sessionId] || [];
      const newData = [...existingData, { ...data, id: `data-${sessionId}-${Date.now()}` }];
      return {
        chargingDataMap: { ...state.chargingDataMap, [sessionId]: newData },
      };
    });
  },

  createWorkOrderForPile: (pileId, faultType, description, priority) => {
    const pile = get().piles.find(p => p.id === pileId);
    const station = pile ? get().stations.find(s => s.id === pile.stationId) : null;
    const engineers = get().users.filter(u => u.role === 'engineer');
    const engineer = engineers[0];
    
    const newWorkOrder: WorkOrder = {
      id: `wo-${Date.now()}`,
      pileId,
      stationId: pile?.stationId || '',
      engineerId: engineer?.id,
      engineerName: engineer?.name,
      faultType,
      description,
      priority,
      status: 'assigned',
      createdAt: new Date().toISOString(),
      stationName: station?.name,
      pileNumber: pile?.pileNumber,
    };
    
    set(state => ({
      workOrders: [newWorkOrder, ...state.workOrders],
    }));
    
    if (engineer) {
      get().addNotification({
        userId: engineer.id,
        type: 'workorder',
        title: '新工单分配',
        content: `${station?.name} ${pile?.pileNumber} 充电桩发生${faultType}，请及时处理`,
        relatedId: newWorkOrder.id,
        hasAttachment: true,
      });
    }
  },

  updateUserBalance: (userId, amount) => {
    set(state => ({
      users: state.users.map(u =>
        u.id === userId ? { ...u, balance: u.balance + amount } : u
      ),
      currentUser: state.currentUser?.id === userId 
        ? { ...state.currentUser, balance: state.currentUser.balance + amount }
        : state.currentUser,
    }));
    
    if (get().currentUser?.id === userId) {
      const updatedUser = { ...get().currentUser!, balance: get().currentUser!.balance + amount };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  },

  updateUserPoints: (userId, points) => {
    set(state => ({
      users: state.users.map(u =>
        u.id === userId ? { ...u, points: u.points + points } : u
      ),
      currentUser: state.currentUser?.id === userId 
        ? { ...state.currentUser, points: state.currentUser.points + points }
        : state.currentUser,
    }));
    
    if (get().currentUser?.id === userId) {
      const updatedUser = { ...get().currentUser!, points: get().currentUser!.points + points };
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  },

  updatePileStatus: (pileId, status) => {
    set(state => ({
      piles: state.piles.map(p =>
        p.id === pileId ? { ...p, status } : p
      ),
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
      complaints: [newComplaint, ...state.complaints],
    }));
    
    setTimeout(() => get().processComplaint(newComplaint.id), 1000);
    
    return newComplaint;
  },

  processComplaint: (complaintId) => {
    const complaint = get().complaints.find(c => c.id === complaintId);
    if (!complaint) return;
    
    let liability: Complaint['liability'] = 'user';
    let compensationPoints = 0;
    
    if (complaint.sessionId) {
      const session = get().sessions.find(s => s.id === complaint.sessionId);
      if (session && session.status === 'interrupted') {
        liability = 'device';
        compensationPoints = 500;
      }
    }
    
    set(state => ({
      complaints: state.complaints.map(c =>
        c.id === complaintId ? { 
          ...c, 
          liability, 
          compensationPoints: liability === 'device' ? compensationPoints : undefined,
          status: 'resolved' 
        } : c
      ),
    }));
    
    if (liability === 'device') {
      get().updateUserPoints(complaint.userId, compensationPoints);
    }
    
    get().addNotification({
      userId: complaint.userId,
      type: 'complaint',
      title: '投诉处理完成',
      content: liability === 'device' 
        ? `经核查判定为设备故障，已赔付 ${compensationPoints} 积分至您的账户`
        : '经核查判定为操作问题，建议您查看充电指南获取帮助',
      relatedId: complaintId,
      hasAttachment: liability === 'device',
    });
  },

  payOrder: (orderId) => {
    const order = get().orders.find(o => o.id === orderId);
    if (!order) return { success: false, message: '订单不存在' };
    
    const user = get().users.find(u => u.id === order.userId);
    if (!user) return { success: false, message: '用户不存在' };
    
    if (user.balance < order.amount) {
      return { success: false, message: '余额不足，请充值或选择其他支付方式' };
    }
    
    get().updateUserBalance(user.id, -order.amount);
    
    set(state => ({
      orders: state.orders.map(o =>
        o.id === orderId ? { ...o, status: 'paid' as const, paidAt: new Date().toISOString() } : o
      ),
    }));
    
    get().addNotification({
      userId: user.id,
      type: 'system',
      title: '支付成功',
      content: `您已成功支付电费 ¥${order.amount.toFixed(2)}`,
      relatedId: orderId,
      hasAttachment: true,
    });
    
    return { success: true, message: '支付成功' };
  },

  updateStationPriceMultiplier: (stationId, multiplier) => {
    set(state => ({
      stations: state.stations.map(s =>
        s.id === stationId ? { ...s, priceMultiplier: multiplier } : s
      ),
    }));
  },

  updateStationPriority: (stationId, priority) => {
    set(state => ({
      stations: state.stations.map(s =>
        s.id === stationId ? { ...s, priority } : s
      ),
    }));
  },

  generateDailyReport: () => {
    if (get().dailyReportGenerated) return;
    
    const today = new Date().toISOString().split('T')[0];
    const report: DailyReport = {
      id: `daily-${today}`,
      date: today,
      totalCharging: Math.floor(Math.random() * 5000) + 10000,
      totalOrders: Math.floor(Math.random() * 200) + 300,
      totalRevenue: Math.floor(Math.random() * 10000) + 15000,
      avgUtilization: Math.floor(Math.random() * 30) + 50,
      faultCount: Math.floor(Math.random() * 5) + 1,
      newUsers: Math.floor(Math.random() * 20) + 10,
    };
    
    set({ 
      dailyReport: report,
      dailyReportGenerated: true,
    });
    
    const operationUsers = get().users.filter(u => 
      ['admin', 'engineer', 'finance', 'executive'].includes(u.role)
    );
    
    operationUsers.forEach(user => {
      get().addNotification({
        userId: user.id,
        type: 'system',
        title: '每日运营日报',
        content: `${today}充电网络运营日报已生成，总充电量 ${report.totalCharging.toLocaleString()} 度`,
        relatedId: report.id,
        hasAttachment: true,
      });
    });
  },

  updateWorkOrderStatus: (workOrderId, status) => {
    set(state => ({
      workOrders: state.workOrders.map(wo =>
        wo.id === workOrderId ? { ...wo, status } : wo
      ),
    }));
  },

  getUnreadNotificationCount: (userId: string) => {
    return get().notifications.filter(n => n.userId === userId && !n.read).length;
  },
}));
