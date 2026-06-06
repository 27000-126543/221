import { useEffect, useState, useCallback } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  Gauge,
  Thermometer,
  Zap,
  Battery,
  AlertTriangle,
  Clock,
  MapPin,
  Play,
  Pause,
  StopCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatTime } from '../../utils';
import type { ChargingData, ChargingSession } from '../../types';

export default function ChargingMonitor() {
  const { currentUser, getSessionsByUser, getChargingData } = useAppStore();
  const [activeSession, setActiveSession] = useState<ChargingSession | null>(null);
  const [chargingData, setChargingData] = useState<ChargingData[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  const fetchData = useCallback(() => {
    if (currentUser) {
      const sessions = getSessionsByUser(currentUser.id);
      const active = sessions.find(s => s.status === 'charging');
      if (active) {
        setActiveSession(active);
        const data = getChargingData(active.id);
        setChargingData(data);
      } else if (sessions.length > 0) {
        setActiveSession(sessions[0]);
        const data = getChargingData(sessions[0].id);
        setChargingData(data);
      }
    }
  }, [currentUser, getSessionsByUser, getChargingData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (!isPaused) {
        fetchData();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchData, isPaused]);

  const latestData = chargingData[chargingData.length - 1];

  const chartData = chargingData.map(d => ({
    time: formatTime(d.timestamp),
    current: Math.round(d.current),
    voltage: Math.round(d.voltage),
    temperature: Math.round(d.temperature * 10) / 10,
    power: Math.round(d.power),
    soc: Math.round(d.soc),
  }));

  const isOverThreshold = latestData && (
    latestData.temperature > 45 ||
    latestData.current > 180 ||
    latestData.voltage > 420
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">充电监控</h1>
          <p className="text-gray-500 mt-1">实时监测充电数据，确保充电安全</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors ${
              isPaused
                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {isPaused ? '继续' : '暂停'}
          </button>
        </div>
      </div>

      {isOverThreshold && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center animate-pulse">
            <AlertTriangle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-red-800">安全预警</h3>
            <p className="text-sm text-red-600">
              检测到充电参数异常！{latestData?.temperature > 45 && '温度过高，'}
              {latestData?.current > 180 && '电流过大，'}
              {latestData?.voltage > 420 && '电压异常，'}
              已启动安全保护机制
            </p>
          </div>
        </div>
      )}

      {activeSession && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{activeSession.stationName}</h2>
                <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {activeSession.pileNumber} 号桩
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    开始于 {formatDateTime(activeSession.startTime)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isOverThreshold ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
              <span className={`font-medium ${isOverThreshold ? 'text-red-600' : 'text-emerald-600'}`}>
                {isOverThreshold ? '异常' : '正常'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Gauge className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{latestData?.current.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">A</span></p>
              <p className="text-sm text-gray-500 mt-1">电流</p>
              <p className="text-xs text-gray-400 mt-1">安全阈值: 0-180A</p>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{latestData?.voltage.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">V</span></p>
              <p className="text-sm text-gray-500 mt-1">电压</p>
              <p className="text-xs text-gray-400 mt-1">安全阈值: 380-420V</p>
            </div>

            <div className="p-4 bg-orange-50 rounded-xl text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                latestData?.temperature && latestData.temperature > 45 ? 'bg-red-500' : 'bg-orange-500'
              }`}>
                <Thermometer className="w-6 h-6 text-white" />
              </div>
              <p className={`text-2xl font-bold ${latestData?.temperature && latestData.temperature > 45 ? 'text-red-600' : 'text-gray-900'}`}>
                {latestData?.temperature.toFixed(1) || '--'}<span className="text-sm font-normal ml-1">°C</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">温度</p>
              <p className="text-xs text-gray-400 mt-1">安全阈值: ≤ 45°C</p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-xl text-center">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Battery className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{latestData?.soc.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">%</span></p>
              <p className="text-sm text-gray-500 mt-1">电量</p>
              <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${latestData?.soc || 0}%` }}
                />
              </div>
            </div>

            <div className="p-4 bg-cyan-50 rounded-xl text-center">
              <div className="w-12 h-12 bg-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{latestData?.power.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">kW</span></p>
              <p className="text-sm text-gray-500 mt-1">功率</p>
              <p className="text-xs text-gray-400 mt-1">已充电: {activeSession.totalEnergy} kWh</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">电流/电压趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Line type="monotone" dataKey="current" stroke="#3b82f6" strokeWidth={2} dot={false} name="电流 (A)" />
                <Line type="monotone" dataKey="voltage" stroke="#8b5cf6" strokeWidth={2} dot={false} name="电压 (V)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">温度/功率趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="powerGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Area type="monotone" dataKey="temperature" stroke="#f97316" strokeWidth={2} fill="url(#tempGradient)" name="温度 (°C)" />
                <Area type="monotone" dataKey="power" stroke="#06b6d4" strokeWidth={2} fill="url(#powerGradient)" name="功率 (kW)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">电量进度</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="socGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Area type="monotone" dataKey="soc" stroke="#10b981" strokeWidth={3} fill="url(#socGradient)" name="电量 (%)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
