import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronDown, Download } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, getNotificationTypeName } from '../../utils';
import type { Notification } from '../../types';

export default function Header() {
  const { currentUser, getNotificationsByUser, getUnreadNotificationCount, markNotificationRead } = useAppStore();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (currentUser) {
      setNotifications(getNotificationsByUser(currentUser.id).slice(0, 5));
      setUnreadCount(getUnreadNotificationCount(currentUser.id));
    }
  }, [currentUser, getNotificationsByUser, getUnreadNotificationCount]);

  const handleNotificationClick = (notif: Notification) => {
    markNotificationRead(notif.id);
    setUnreadCount(prev => Math.max(0, prev - 1));
    setShowNotifications(false);
    navigate(`/${currentUser?.role}/messages`);
  };

  const handleDownloadAttachment = (e: React.MouseEvent, notif: Notification) => {
    e.stopPropagation();
    alert(`正在下载凭证: ${notif.title}`);
  };

  if (!currentUser) return null;

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索充电站、订单、工单..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">消息通知</h3>
                <Link
                  to={`/${currentUser?.role}/messages`}
                  className="text-sm text-blue-600 hover:text-blue-700"
                  onClick={() => setShowNotifications(false)}
                >
                  查看全部
                </Link>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>暂无消息</p>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                        !notif.read ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                              {getNotificationTypeName(notif.type)}
                            </span>
                            {!notif.read && (
                              <span className="w-2 h-2 rounded-full bg-blue-500" />
                            )}
                          </div>
                          <p className="text-sm font-medium text-gray-900 mb-1">{notif.title}</p>
                          <p className="text-xs text-gray-500 line-clamp-2">{notif.content}</p>
                          <p className="text-xs text-gray-400 mt-2">{formatDateTime(notif.createdAt)}</p>
                        </div>
                        {notif.hasAttachment && (
                          <button
                            onClick={(e) => handleDownloadAttachment(e, notif)}
                            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors flex-shrink-0"
                            title="下载凭证"
                          >
                            <Download className="w-4 h-4 text-gray-500" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
            <p className="text-xs text-gray-500">{currentUser.phone}</p>
          </div>
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white font-medium">
            {currentUser.name.charAt(0)}
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    </header>
  );
}
