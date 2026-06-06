import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Phone, Lock, User, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { UserRole } from '../../types';

const roleOptions: { value: UserRole; label: string; desc: string; phone: string }[] = [
  { value: 'user', label: '电动汽车用户', desc: '预约充电、实时监控、在线支付', phone: '13800138001' },
  { value: 'admin', label: '充电站管理员', desc: '场站管理、桩位监控、数据统计', phone: '13900139001' },
  { value: 'engineer', label: '运维工程师', desc: '工单接收、设备维修、报告上传', phone: '13700137001' },
  { value: 'finance', label: '财务人员', desc: '账单管理、报表生成、成本核算', phone: '13600136001' },
  { value: 'executive', label: '公司高管', desc: '全局看板、热力图、电价调控', phone: '13500135001' },
];

export default function Login() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [phone, setPhone] = useState('13800138001');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const { login } = useAppStore();
  const navigate = useNavigate();

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const option = roleOptions.find(r => r.value === role);
    if (option) {
      setPhone(option.phone);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const success = login(phone, selectedRole);
    if (success) {
      const redirectPaths: Record<UserRole, string> = {
        user: '/user/dashboard',
        admin: '/admin/stations',
        engineer: '/engineer/workorders',
        finance: '/finance/reports',
        executive: '/executive/dashboard',
      };
      navigate(redirectPaths[selectedRole]);
    } else {
      setError('登录失败，请检查手机号和角色');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex flex-col justify-center items-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-blue-500/10 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-blue-500/5 rounded-full" />
        </div>
        
        <div className="relative z-10 text-center max-w-lg">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/30">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">智慧充电网络</h1>
          <p className="text-xl text-blue-200 mb-8">SmartCharge 全流程运营管理平台</p>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div className="p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
              <p className="text-3xl font-bold text-white">500+</p>
              <p className="text-sm text-blue-300 mt-1">充电站</p>
            </div>
            <div className="p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
              <p className="text-3xl font-bold text-white">10万+</p>
              <p className="text-sm text-blue-300 mt-1">用户规模</p>
            </div>
            <div className="p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
              <p className="text-3xl font-bold text-white">99.9%</p>
              <p className="text-sm text-blue-300 mt-1">系统可用</p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-[480px] bg-white flex flex-col justify-center p-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">欢迎登录</h2>
          <p className="text-gray-500">请选择您的角色并登录系统</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">选择角色</label>
          <div className="space-y-2">
            {roleOptions.map(option => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleRoleSelect(option.value)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                  selectedRole === option.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  selectedRole === option.value ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  <User className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${selectedRole === option.value ? 'text-blue-700' : 'text-gray-900'}`}>
                    {option.label}
                  </p>
                  <p className="text-xs text-gray-500">{option.desc}</p>
                </div>
                {selectedRole === option.value && (
                  <ChevronRight className="w-5 h-5 text-blue-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">手机号</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="请输入手机号"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="请输入密码"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40"
          >
            登录系统
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          演示账号：选择角色后自动填充手机号，密码任意
        </p>
      </div>
    </div>
  );
}
