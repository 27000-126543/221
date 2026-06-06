import { useState, useEffect } from 'react';
import {
  Bell,
  Calendar,
  AlertTriangle,
  Wrench,
  MessageSquare,
  DollarSign,
  Download,
  CheckCheck,
  Trash2,
  Filter,
  ChevronDown,
  Search,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, getNotificationTypeName } from '../../utils';
import type { Notification, NotificationType } from '../../types';
import StatusBadge from '../../components/common/StatusBadge';

const typeIcons: Record<NotificationType, React.ElementType> = {
  booking: Calendar,
  alert: AlertTriangle,
  workorder: Wrench,
  complaint: MessageSquare,
  finance: DollarSign,
  system: Bell,
};

const typeColors: Record<NotificationType, string> = {
  booking: 'bg-blue-100 text-blue-700',
  alert: 'bg-red-100 text-red-700',
  workorder: 'bg-orange-100 text-orange-700',
  complaint: 'bg-purple-100 text-purple-700',
  finance: 'bg-emerald-100 text-emerald-700',
  system: 'bg-gray-100 text-gray-700',
};

export default function MessageCenter() {
  const { currentUser, getNotificationsByUser, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filterType, setFilterType] = useState<NotificationType | 'all'>('all');
  const [filterRead, setFilterRead] = useState<'all' | 'unread' | 'read'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTypeFilter, setShowTypeFilter] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setNotifications(getNotificationsByUser(currentUser.id));
    }
  }, [currentUser, getNotificationsByUser]);

  const filteredNotifications = notifications.filter(n => {
    if (filterType !== 'all' && n.type !== filterType) return false;
    if (filterRead === 'unread' && n.read) return false;
    if (filterRead === 'read' && !n.read) return false;
    if (searchQuery && !n.title.includes(searchQuery) && !n.content.includes(searchQuery)) return false;
    return true;
  });

  const handleMarkAllRead = () => {
    if (currentUser) {
      markAllNotificationsRead(currentUser.id);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const handleDownload = (notif: Notification) => {
    alert(`正在下载凭证: ${notif.title}`);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
          <p className="text-gray-500 mt-1">
            共 {notifications.length} 条消息，{unreadCount} 条未读</p>
        </div>
        <button
          onClick={handleMarkAllRead}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <CheckCheck className="w-4 h-4" />
          全部标记已读
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索消息..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowTypeFilter(!showTypeFilter)}
                className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm"
              >
                <Filter className="w-4 h-4" />
                筛选
                <ChevronDown className="w-4 h-4" />
              </button>
              {showTypeFilter && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  {['all', 'booking', 'alert', 'workorder', 'complaint', 'finance', 'system'].map(type => (
                    <button
                      key={type}
                      onClick={() => {
                        setFilterType(type as NotificationType | 'all');
                        setShowTypeFilter(false);
                      }}
                      className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                        filterType === type ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                      }`}
                    >
                      {type === 'all' ? '全部类型' : getNotificationTypeName(type as NotificationType)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <select
              value={filterRead}
              onChange={(e) => setFilterRead(e.target.value as 'all' | 'unread' | 'read')}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm"
            >
              <option value="all">全部状态</option>
              <option value="unread">未读</option>
              <option value="read">已读</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredNotifications.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无消息</p>
            </div>
          ) : (
            filteredNotifications.map(notif => {
              const Icon = typeIcons[notif.type];
              return (
                <div
                  key={notif.id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notif.read ? 'bg-blue-50/50' : ''
                  }`}
                  onClick={() => markNotificationRead(notif.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      notif.read ? 'bg-gray-100' : typeColors[notif.type]
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        notif.read ? 'text-gray-500' : ''
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <h3 className={`font-medium ${
                            notif.read ? 'text-gray-600' : 'text-gray-900'
                          }`}>
                            {notif.title}
                          </h3>
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                        </div>
                        <span className="text-xs text-gray-400">{formatDateTime(notif.createdAt)}</span>
                      </div>
                      <p className={`text-sm mt-1 ${
                        notif.read ? 'text-gray-500' : 'text-gray-700'
                      }`}>
                        {notif.content}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <StatusBadge
                          text={getNotificationTypeName(notif.type)}
                          color={typeColors[notif.type]}
                        />
                        {notif.hasAttachment && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(notif);
                            }}
                            className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            下载凭证
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
