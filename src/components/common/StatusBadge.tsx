import { getChargingStatusName, getChargingStatusColor, getBookingStatusName, getBookingStatusColor, getOrderStatusName, getOrderStatusColor, getWorkOrderStatusName, getWorkOrderStatusColor, getComplaintStatusName, getComplaintStatusColor, getPileStatusName, getPileStatusColor } from '../../utils';

interface StatusBadgeBaseProps {
  text?: string;
  color?: string;
}

interface StatusBadgeWithTypeProps extends StatusBadgeBaseProps {
  status: string;
  type: 'session' | 'booking' | 'order' | 'workorder' | 'complaint' | 'pile' | 'priority';
}

type StatusBadgeProps = StatusBadgeBaseProps | StatusBadgeWithTypeProps;

export default function StatusBadge(props: StatusBadgeProps) {
  if ('status' in props && props.type) {
    const { status, type } = props;
    let text = status;
    let color = 'bg-gray-100 text-gray-700';

    switch (type) {
      case 'session':
        text = getChargingStatusName(status as any);
        color = getChargingStatusColor(status as any);
        break;
      case 'booking':
        text = getBookingStatusName(status as any);
        color = getBookingStatusColor(status as any);
        break;
      case 'order':
        text = getOrderStatusName(status as any);
        color = getOrderStatusColor(status as any);
        break;
      case 'workorder':
        text = getWorkOrderStatusName(status as any);
        color = getWorkOrderStatusColor(status as any);
        break;
      case 'complaint':
        text = getComplaintStatusName(status as any);
        color = getComplaintStatusColor(status as any);
        break;
      case 'pile':
        text = getPileStatusName(status as any);
        color = getPileStatusColor(status as any);
        break;
      case 'priority':
        if (status === 'urgent' || status === '1') {
          text = '紧急';
          color = 'bg-red-100 text-red-700';
        } else if (status === 'high' || status === '2') {
          text = '高';
          color = 'bg-orange-100 text-orange-700';
        } else if (status === 'medium' || status === '3') {
          text = '中';
          color = 'bg-blue-100 text-blue-700';
        } else {
          text = '低';
          color = 'bg-gray-100 text-gray-700';
        }
        break;
    }

    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
        {text}
      </span>
    );
  }

  const { text = '', color = 'bg-gray-100 text-gray-700' } = props;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
      {text}
    </span>
  );
}
