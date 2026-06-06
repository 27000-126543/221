import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { formatCurrency, getBatteryTypeName } from '../../utils';
import { 
  User, 
  Phone, 
  Wallet, 
  Award, 
  Car, 
  Battery, 
  Zap, 
  Edit3,
  Save,
  X,
  LogOut,
  Settings,
  Bell,
  Shield
} from 'lucide-react';

const Profile: React.FC = () => {
  const { currentUser, logout } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '' });

  if (!currentUser) return null;

  const handleEdit = () => {
    setEditData({ name: currentUser.name, phone: currentUser.phone });
    setEditing(true);
  };

  const handleSave = () => {
    setEditing(false);
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
    }
  };

  const roleNames: Record<string, string> = {
    user: '电动汽车用户',
    admin: '充电站管理员',
    engineer: '运维工程师',
    finance: '财务人员',
    executive: '公司高管',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">个人中心</h1>
          <p className="text-gray-500 mt-1">管理您的账户信息和偏好设置</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-10">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                  <User className="w-12 h-12 text-white" />
                </div>
                <div className="text-white">
                  {editing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editData.name}
                        onChange={e => setEditData(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                        placeholder="姓名"
                      />
                      <input
                        type="text"
                        value={editData.phone}
                        onChange={e => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                        className="px-3 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                        placeholder="手机号"
                      />
                    </div>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold">{currentUser.name}</h2>
                      <div className="flex items-center gap-2 mt-1 opacity-90">
                        <Phone className="w-4 h-4" />
                        <span>{currentUser.phone}</span>
                      </div>
                      <div className="mt-2">
                        <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                          {roleNames[currentUser.role]}
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <div className="ml-auto">
                  {editing ? (
                    <div className="flex gap-2">
                      <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-white text-emerald-600 rounded-lg font-medium hover:bg-white/90 transition-colors flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        保存
                      </button>
                      <button
                        onClick={() => setEditing(false)}
                        className="px-4 py-2 bg-white/20 text-white rounded-lg font-medium hover:bg-white/30 transition-colors flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleEdit}
                      className="px-4 py-2 bg-white/20 text-white rounded-lg font-medium hover:bg-white/30 transition-colors flex items-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      编辑资料
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 grid grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <Wallet className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(currentUser.balance)}</div>
                <div className="text-sm text-gray-500">账户余额</div>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-xl">
                <Award className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{currentUser.points}</div>
                <div className="text-sm text-gray-500">可用积分</div>
              </div>
              <div className="text-center p-4 bg-emerald-50 rounded-xl">
                <Car className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{currentUser.vehicles.length}</div>
                <div className="text-sm text-gray-500">绑定车辆</div>
              </div>
            </div>
          </div>

          {currentUser.vehicles.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Car className="w-5 h-5 text-emerald-600" />
                  我的车辆
                </h3>
              </div>
              <div className="divide-y divide-gray-100">
                {currentUser.vehicles.map(vehicle => (
                  <div key={vehicle.id} className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-gray-900 text-lg">
                          {vehicle.brand} {vehicle.model}
                        </div>
                        <div className="text-gray-500 mt-1">
                          车牌号: {vehicle.plateNumber}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                          <Battery className="w-4 h-4" />
                          {getBatteryTypeName(vehicle.batteryType)}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Zap className="w-4 h-4" />
                          推荐功率: {vehicle.recommendedPower}kW
                        </div>
                        <div className="text-sm text-gray-400 mt-1">
                          电池容量: {vehicle.batteryCapacity}kWh
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 p-4 bg-emerald-50 rounded-lg">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <Zap className="w-4 h-4" />
                        <span className="font-medium">智能推荐</span>
                      </div>
                      <p className="text-sm text-emerald-600 mt-1">
                        根据您的电池类型，系统推荐使用 {vehicle.recommendedPower}kW 充电功率，
                        可有效保护电池寿命并提高充电效率。
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">设置</h3>
            </div>
            <div className="divide-y divide-gray-100">
              <button className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">消息通知</div>
                  <div className="text-sm text-gray-500">管理推送通知设置</div>
                </div>
              </button>
              <button className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">账户安全</div>
                  <div className="text-sm text-gray-500">密码和安全设置</div>
                </div>
              </button>
              <button className="w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">通用设置</div>
                  <div className="text-sm text-gray-500">应用偏好设置</div>
                </div>
              </button>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full p-4 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center gap-3 hover:bg-red-50 hover:border-red-200 transition-colors group"
          >
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <LogOut className="w-5 h-5 text-red-600" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900 group-hover:text-red-600 transition-colors">退出登录</div>
              <div className="text-sm text-gray-500">安全退出当前账户</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
