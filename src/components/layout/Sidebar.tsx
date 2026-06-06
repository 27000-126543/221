import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Calendar,
  Zap,
  Receipt,
  MessageSquare,
  Building2,
  ListOrdered,
  Wrench,
  FileText,
  BarChart3,
  Bell,
  User,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { UserRole } from '../../types';

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  { icon: Home, label: '首页', path: '/user/dashboard', roles: ['user'] },
  { icon: Calendar, label: '预约管理', path: '/user/booking', roles: ['user'] },
  { icon: Zap, label: '充电监控', path: '/user/charging', roles: ['user'] },
  { icon: Receipt, label: '订单支付', path: '/user/orders', roles: ['user'] },
  { icon: MessageSquare, label: '投诉反馈', path: '/user/complaints', roles: ['user'] },
  { icon: Bell, label: '消息中心', path: '/user/messages', roles: ['user'] },
  { icon: User, label: '个人中心', path: '/user/profile', roles: ['user'] },
  
  { icon: Building2, label: '场站管理', path: '/admin/stations', roles: ['admin'] },
  { icon: Bell, label: '消息中心', path: '/admin/messages', roles: ['admin'] },
  { icon: User, label: '个人中心', path: '/admin/profile', roles: ['admin'] },
  
  { icon: Wrench, label: '工单管理', path: '/engineer/workorders', roles: ['engineer'] },
  { icon: Bell, label: '消息中心', path: '/engineer/messages', roles: ['engineer'] },
  { icon: User, label: '个人中心', path: '/engineer/profile', roles: ['engineer'] },
  
  { icon: BarChart3, label: '财务报表', path: '/finance/reports', roles: ['finance'] },
  { icon: Bell, label: '消息中心', path: '/finance/messages', roles: ['finance'] },
  { icon: User, label: '个人中心', path: '/finance/profile', roles: ['finance'] },
  
  { icon: BarChart3, label: '运营看板', path: '/executive/dashboard', roles: ['executive'] },
  { icon: Bell, label: '消息中心', path: '/executive/messages', roles: ['executive'] },
  { icon: User, label: '个人中心', path: '/executive/profile', roles: ['executive'] },
];

const roleNames: Record<UserRole, string> = {
  user: '电动汽车用户',
  admin: '充电站管理员',
  engineer: '运维工程师',
  finance: '财务人员',
  executive: '公司高管',
};

export default function Sidebar() {
  const { currentUser, logout } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!currentUser) return null;

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col h-screen">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold">智慧充电</h1>
            <p className="text-xs text-slate-400">SmartCharge</p>
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="font-medium text-sm">{currentUser.name}</p>
            <p className="text-xs text-slate-400">{roleNames[currentUser.role]}</p>
          </div>
        </div>
        {currentUser.role === 'user' && (
          <div className="mt-3 p-3 bg-slate-800 rounded-lg">
            <p className="text-xs text-slate-400">账户余额</p>
            <p className="text-lg font-bold text-emerald-400">¥{currentUser.balance.toFixed(2)}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {filteredMenuItems.map(item => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">退出登录</span>
        </button>
      </div>
    </div>
  );
}
