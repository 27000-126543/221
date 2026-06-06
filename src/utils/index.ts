import { format, isWithinInterval, parseISO } from 'date-fns';
import type { BatteryType, WorkOrderPriority, WorkOrderStatus, BookingStatus, ChargingStatus, ComplaintStatus, PileStatus, NotificationType, OrderStatus } from '../types';

export const formatDateTime = (dateStr: string): string => {
  return format(parseISO(dateStr), 'yyyy-MM-dd HH:mm');
};

export const formatDate = (dateStr: string): string => {
  return format(parseISO(dateStr), 'yyyy-MM-dd');
};

export const formatTime = (dateStr: string): string => {
  return format(parseISO(dateStr), 'HH:mm');
};

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2)}`;
};

export const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN');
};

export const getBatteryTypeName = (type: BatteryType): string => {
  const names: Record<BatteryType, string> = {
    lithium: '锂电池',
    ternary: '三元锂',
    lfp: '磷酸铁锂',
  };
  return names[type];
};

export const getPileStatusName = (status: PileStatus): string => {
  const names: Record<PileStatus, string> = {
    available: '空闲',
    charging: '充电中',
    reserved: '已预约',
    fault: '故障',
    maintenance: '维护中',
  };
  return names[status];
};

export const getPileStatusColor = (status: PileStatus): string => {
  const colors: Record<PileStatus, string> = {
    available: 'bg-green-500',
    charging: 'bg-blue-500',
    reserved: 'bg-yellow-500',
    fault: 'bg-red-500',
    maintenance: 'bg-gray-500',
  };
  return colors[status];
};

export const getBookingStatusName = (status: BookingStatus): string => {
  const names: Record<BookingStatus, string> = {
    pending: '待确认',
    confirmed: '已确认',
    queued: '候补中',
    cancelled: '已取消',
    completed: '已完成',
  };
  return names[status];
};

export const getBookingStatusColor = (status: BookingStatus): string => {
  const colors: Record<BookingStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    queued: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-gray-100 text-gray-800',
    completed: 'bg-gray-100 text-gray-600',
  };
  return colors[status];
};

export const getChargingStatusName = (status: ChargingStatus): string => {
  const names: Record<ChargingStatus, string> = {
    charging: '充电中',
    completed: '已完成',
    interrupted: '已中断',
    error: '异常',
  };
  return names[status];
};

export const getChargingStatusColor = (status: ChargingStatus): string => {
  const colors: Record<ChargingStatus, string> = {
    charging: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    interrupted: 'bg-orange-100 text-orange-800',
    error: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

export const getWorkOrderPriorityName = (priority: WorkOrderPriority): string => {
  const names: Record<WorkOrderPriority, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急',
  };
  return names[priority];
};

export const getWorkOrderPriorityColor = (priority: WorkOrderPriority): string => {
  const colors: Record<WorkOrderPriority, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800',
  };
  return colors[priority];
};

export const getWorkOrderStatusName = (status: WorkOrderStatus): string => {
  const names: Record<WorkOrderStatus, string> = {
    pending: '待派单',
    assigned: '已派单',
    in_progress: '处理中',
    completed: '已完成',
    cancelled: '已取消',
  };
  return names[status];
};

export const getWorkOrderStatusColor = (status: WorkOrderStatus): string => {
  const colors: Record<WorkOrderStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    assigned: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-orange-100 text-orange-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800',
  };
  return colors[status];
};

export const getComplaintStatusName = (status: ComplaintStatus): string => {
  const names: Record<ComplaintStatus, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    rejected: '已驳回',
  };
  return names[status];
};

export const getComplaintStatusColor = (status: ComplaintStatus): string => {
  const colors: Record<ComplaintStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    resolved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };
  return colors[status];
};

export const getOrderStatusName = (status: OrderStatus): string => {
  const names: Record<OrderStatus, string> = {
    unpaid: '待支付',
    paid: '已支付',
    refunded: '已退款',
  };
  return names[status];
};

export const getOrderStatusColor = (status: OrderStatus): string => {
  const colors: Record<OrderStatus, string> = {
    unpaid: 'bg-orange-100 text-orange-800',
    paid: 'bg-green-100 text-green-800',
    refunded: 'bg-gray-100 text-gray-800',
  };
  return colors[status];
};

export const getNotificationTypeName = (type: NotificationType): string => {
  const names: Record<NotificationType, string> = {
    booking: '预约通知',
    alert: '安全预警',
    workorder: '工单通知',
    complaint: '投诉通知',
    finance: '财务通知',
    system: '系统通知',
  };
  return names[type];
};

export const getNotificationTypeIcon = (type: NotificationType): string => {
  const icons: Record<NotificationType, string> = {
    booking: 'calendar',
    alert: 'alert-triangle',
    workorder: 'wrench',
    complaint: 'message-square',
    finance: 'dollar-sign',
    system: 'bell',
  };
  return icons[type];
};

export const calculateChargingCost = (
  energy: number,
  isPeak: boolean,
  priceMultiplier: number = 1.0
): { electricityCost: number; serviceCost: number; total: number } => {
  const basePrice = isPeak ? 1.2 : 0.8;
  const serviceFee = 0.4;
  
  const electricityCost = energy * basePrice * priceMultiplier;
  const serviceCost = energy * serviceFee;
  
  return {
    electricityCost: Math.round(electricityCost * 100) / 100,
    serviceCost: Math.round(serviceCost * 100) / 100,
    total: Math.round((electricityCost + serviceCost) * 100) / 100,
  };
};

export const isPeakHour = (date: Date = new Date()): boolean => {
  const hour = date.getHours();
  return (hour >= 8 && hour < 12) || (hour >= 17 && hour < 22);
};

export const calculateRecommendedPower = (batteryType: BatteryType, batteryCapacity: number): number => {
  const factors: Record<BatteryType, number> = {
    lithium: 1.6,
    ternary: 1.8,
    lfp: 1.4,
  };
  return Math.round(batteryCapacity * factors[batteryType]);
};

export const getRecommendedPowerText = (power: number): string => {
  if (power >= 150) return `${power}kW 超级快充`;
  if (power >= 90) return `${power}kW 快充`;
  return `${power}kW 慢充`;
};
