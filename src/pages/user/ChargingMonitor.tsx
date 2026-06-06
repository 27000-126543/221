import { useEffect, useState, useCallback, useRef } from 'react';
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
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatTime } from '../../utils';
import type { ChargingData, ChargingSession } from '../../types';

export default function ChargingMonitor() {
  const { 
    currentUser, 
    sessions, 
    getChargingData, 
    addChargingDataPoint, 
    updateSessionStatus,
    piles,
    addNotification
  } = useAppStore();
  
  const userSessions = currentUser ? sessions.filter(s => s.userId === currentUser.id) : [];
  const activeSession = userSessions.find(s => s.status === 'charging') || userSessions[0] || null;
  
  const [chargingData, setChargingData] = useState<ChargingData[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [hasInterrupted, setHasInterrupted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const dataCountRef = useRef(30);

  const pile = activeSession ? piles.find(p => p.id === activeSession.pileId) : null;
  const maxLoad = pile?.maxLoad || 120;
  const tempThreshold = 60;
  const currentThreshold = maxLoad * 1.1;

  useEffect(() => {
    if (activeSession) {
      const data = getChargingData(activeSession.id);
      setChargingData(data);
      dataCountRef.current = data.length;
      setHasInterrupted(activeSession.status === 'interrupted');
    }
  }, [activeSession?.id, getChargingData]);

  const generateNewDataPoint = useCallback((session: ChargingSession, existingData: ChargingData[]) => {
    const lastData = existingData[existingData.length - 1];
    if (!lastData) return null;

    const shouldSpike = Math.random() < 0.1;
    const tempSpike = shouldSpike && Math.random() < 0.5;
    const currentSpike = shouldSpike && !tempSpike;

    let newTemp = lastData.temperature + (Math.random() * 2 - 0.8);
    let newCurrent = lastData.current + (Math.random() * 10 - 4);
    let newVoltage = lastData.voltage + (Math.random() * 4 - 2);
    let newSoc = Math.min(100, lastData.soc + Math.random() * 0.8);

    if (tempSpike) {
      newTemp = 62 + Math.random() * 5;
    }
    if (currentSpike) {
      newCurrent = maxLoad * 1.15 + Math.random() * 20;
    }

    newTemp = Math.max(25, Math.min(75, newTemp));
    newCurrent = Math.max(50, Math.min(250, newCurrent));
    newVoltage = Math.max(380, Math.min(430, newVoltage));

    const newPower = (newCurrent * newVoltage) / 1000;

    return {
      sessionId: session.id,
      timestamp: new Date().toISOString(),
      current: newCurrent,
      voltage: newVoltage,
      temperature: newTemp,
      power: newPower,
      soc: newSoc,
    };
  }, [maxLoad]);

  const checkThresholdsAndHandle = useCallback((data: Omit<ChargingData, 'id'>, session: ChargingSession) => {
    const isTempOver = data.temperature > tempThreshold;
    const isCurrentOver = data.current > currentThreshold;
    
    if ((isTempOver || isCurrentOver) && session.status === 'charging' && !hasInterrupted) {
      setHasInterrupted(true);
      
      let alertMessage = '';
      if (isTempOver && isCurrentOver) {
        alertMessage = `温度 ${data.temperature.toFixed(1)}°C（阈值${tempThreshold}°C），电流 ${data.current.toFixed(0)}A（阈值${currentThreshold.toFixed(0)}A），已自动中断充电`;
      } else if (isTempOver) {
        alertMessage = `温度 ${data.temperature.toFixed(1)}°C（阈值${tempThreshold}°C），已自动中断充电`;
      } else {
        alertMessage = `电流 ${data.current.toFixed(0)}A（阈值${currentThreshold.toFixed(0)}A），已自动中断充电`;
      }

      updateSessionStatus(session.id, 'interrupted', {
        endTime: new Date().toISOString(),
        endSoc: Math.round(data.soc),
        totalEnergy: session.totalEnergy || 0,
      });

      addNotification({
        userId: session.userId,
        type: 'alert',
        title: '安全预警',
        content: alertMessage,
        relatedId: session.id,
        hasAttachment: true,
      });

      return true;
    }
    return false;
  }, [tempThreshold, currentThreshold, hasInterrupted, updateSessionStatus, addNotification]);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'charging' || isPaused || hasInterrupted) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      const newDataPoint = generateNewDataPoint(activeSession, chargingData);
      if (newDataPoint) {
        addChargingDataPoint(activeSession.id, newDataPoint);
        setChargingData(prev => [...prev, { ...newDataPoint, id: `data-${activeSession.id}-${dataCountRef.current++}` }]);
        
        const wasInterrupted = checkThresholdsAndHandle(newDataPoint, activeSession);
        if (wasInterrupted) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      }
    }, 3000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [activeSession, isPaused, hasInterrupted, chargingData, generateNewDataPoint, addChargingDataPoint, checkThresholdsAndHandle]);

  const latestData = chargingData[chargingData.length - 1];

  const chartData = chargingData.slice(-30).map(d => ({
    time: formatTime(d.timestamp),
    current: Math.round(d.current),
    voltage: Math.round(d.voltage),
    temperature: Math.round(d.temperature * 10) / 10,
    power: Math.round(d.power),
    soc: Math.round(d.soc),
  }));

  const isOverThreshold = latestData && (
    latestData.temperature > tempThreshold ||
    latestData.current > currentThreshold
  );

  if (!activeSession) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">充电监控</h1>
          <p className="text-gray-500 mt-1">实时监测充电数据，确保充电安全</p>
        </div>
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <Battery className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">暂无进行中的充电</h3>
          <p className="text-gray-500">开始充电后可在此查看实时监控数据</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">充电监控</h1>
          <p className="text-gray-500 mt-1">实时监测充电数据，确保充电安全</p>
        </div>
        <div className="flex items-center gap-3">
          {activeSession.status === 'charging' && (
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors ${
                isPaused
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {isPaused ? '继续监测' : '暂停监测'}
            </button>
          )}
        </div>
      </div>

      {isOverThreshold && activeSession.status === 'interrupted' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-center gap-4">
          <div className="w-14 h-14 bg-red-500 rounded-2xl flex items-center justify-center animate-pulse">
            <AlertTriangle className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-red-800 text-lg">安全预警 - 充电已自动中断</h3>
            <p className="text-red-600 mt-1">
              {latestData?.temperature > tempThreshold && (
                <span className="mr-4">🌡️ 温度过高: {latestData.temperature.toFixed(1)}°C（安全阈值: ≤{tempThreshold}°C）</span>
              )}
              {latestData?.current > currentThreshold && (
                <span>⚡ 电流过大: {latestData.current.toFixed(0)}A（安全阈值: ≤{currentThreshold.toFixed(0)}A）</span>
              )}
            </p>
            <p className="text-sm text-red-500 mt-2">已通知运维工程师处理，请等待设备修复后再使用</p>
          </div>
          <div className="bg-white rounded-xl px-4 py-3 text-center">
            <div className="text-2xl font-bold text-red-600">已中断</div>
            <div className="text-xs text-gray-500">安全保护</div>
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
              <div className={`w-3 h-3 rounded-full ${
                activeSession.status === 'interrupted' ? 'bg-red-500 animate-pulse' :
                isOverThreshold ? 'bg-red-500 animate-pulse' :
                activeSession.status === 'charging' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
              }`} />
              <span className={`font-medium ${
                activeSession.status === 'interrupted' ? 'text-red-600' :
                isOverThreshold ? 'text-red-600' :
                activeSession.status === 'charging' ? 'text-emerald-600' : 'text-gray-600'
              }`}>
                {activeSession.status === 'interrupted' ? '已中断（安全保护）' :
                 activeSession.status === 'charging' ? '充电中' :
                 activeSession.status === 'completed' ? '已完成' : '异常'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4">
            <div className="p-4 bg-blue-50 rounded-xl text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                latestData?.current > currentThreshold ? 'bg-red-500' : 'bg-blue-500'
              }`}>
                <Gauge className="w-6 h-6 text-white" />
              </div>
              <p className={`text-2xl font-bold ${
                latestData?.current > currentThreshold ? 'text-red-600' : 'text-gray-900'
              }`}>{latestData?.current.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">A</span></p>
              <p className="text-sm text-gray-500 mt-1">电流</p>
              <p className={`text-xs mt-1 ${
                latestData?.current > currentThreshold ? 'text-red-500 font-medium' : 'text-gray-400'
              }`}>安全阈值: 0-{currentThreshold.toFixed(0)}A</p>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl text-center">
              <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{latestData?.voltage.toFixed(0) || '--'}<span className="text-sm font-normal ml-1">V</span></p>
              <p className="text-sm text-gray-500 mt-1">电压</p>
              <p className="text-xs text-gray-400 mt-1">正常范围: 380-420V</p>
            </div>

            <div className="p-4 bg-orange-50 rounded-xl text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                latestData?.temperature > tempThreshold ? 'bg-red-500' : 'bg-orange-500'
              }`}>
                <Thermometer className="w-6 h-6 text-white" />
              </div>
              <p className={`text-2xl font-bold ${
                latestData?.temperature > tempThreshold ? 'text-red-600' : 'text-gray-900'
              }`}>
                {latestData?.temperature.toFixed(1) || '--'}<span className="text-sm font-normal ml-1">°C</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">温度</p>
              <p className={`text-xs mt-1 ${
                latestData?.temperature > tempThreshold ? 'text-red-500 font-medium' : 'text-gray-400'
              }`}>安全阈值: ≤{tempThreshold}°C</p>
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
