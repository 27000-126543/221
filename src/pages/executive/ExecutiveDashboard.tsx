import { useState, useMemo, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  MapPin,
  TrendingUp,
  TrendingDown,
  Settings,
  DollarSign,
  Zap,
  Battery,
  AlertTriangle,
  Users,
  BarChart3,
  Thermometer,
  Smile,
  Frown,
  Meh,
  Map,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import StatCard from '../../components/common/StatCard';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const getHeatColor = (value: number, type: 'utilization' | 'fault' | 'satisfaction') => {
  if (type === 'utilization') {
    if (value >= 80) return 'bg-emerald-500';
    if (value >= 60) return 'bg-green-400';
    if (value >= 40) return 'bg-yellow-400';
    if (value >= 20) return 'bg-orange-400';
    return 'bg-red-400';
  }
  if (type === 'fault') {
    if (value <= 2) return 'bg-emerald-500';
    if (value <= 5) return 'bg-green-400';
    if (value <= 8) return 'bg-yellow-400';
    if (value <= 12) return 'bg-orange-400';
    return 'bg-red-500';
  }
  if (type === 'satisfaction') {
    if (value >= 90) return 'bg-emerald-500';
    if (value >= 80) return 'bg-green-400';
    if (value >= 70) return 'bg-yellow-400';
    if (value >= 60) return 'bg-orange-400';
    return 'bg-red-400';
  }
  return 'bg-gray-300';
};

const getTextColor = (value: number, type: 'utilization' | 'fault' | 'satisfaction') => {
  if (type === 'utilization') {
    if (value >= 80) return 'text-emerald-500';
    if (value >= 60) return 'text-green-400';
    if (value >= 40) return 'text-yellow-400';
    if (value >= 20) return 'text-orange-400';
    return 'text-red-400';
  }
  if (type === 'fault') {
    if (value <= 2) return 'text-emerald-500';
    if (value <= 5) return 'text-green-400';
    if (value <= 8) return 'text-yellow-400';
    if (value <= 12) return 'text-orange-400';
    return 'text-red-500';
  }
  if (type === 'satisfaction') {
    if (value >= 90) return 'text-emerald-500';
    if (value >= 80) return 'text-green-400';
    if (value >= 70) return 'text-yellow-400';
    if (value >= 60) return 'text-orange-400';
    return 'text-red-400';
  }
  return 'text-gray-300';
};

export default function ExecutiveDashboard() {
  const { stations, financeReports, dailyReport, updateStationPriceMultiplier, updateStationPriority, generateDailyReport } = useAppStore();
  const [selectedDistrict, setSelectedDistrict] = useState<string | 'all'>('all');
  const [editingStation, setEditingStation] = useState<string | null>(null);
  const [priceMultiplier, setPriceMultiplier] = useState(1.0);
  const [priority, setPriority] = useState(1);
  const [heatMapType, setHeatMapType] = useState<'utilization' | 'fault' | 'satisfaction'>('utilization');

  useEffect(() => {
    generateDailyReport();
  }, [generateDailyReport]);

  const districts = [...new Set(stations.map(s => s.district))];

  const districtHeatData = useMemo(() => {
    return districts.map(d => {
      const districtStations = stations.filter(s => s.district === d);
      const avgUtilization = districtStations.reduce((sum, s) => sum + s.utilizationRate, 0) / districtStations.length;
      const avgFaultRate = districtStations.reduce((sum, s) => sum + (s.faultRate || 0), 0) / districtStations.length;
      const avgSatisfaction = districtStations.reduce((sum, s) => sum + (s.satisfaction || 85), 0) / districtStations.length;
      
      return {
        name: d,
        stations: districtStations.length,
        utilization: Math.round(avgUtilization),
        fault: Math.round(avgFaultRate * 10) / 10,
        satisfaction: Math.round(avgSatisfaction),
      };
    });
  }, [districts, stations]);

  const utilizationData = stations.map(s => ({
    name: s.name.length > 8 ? s.name.slice(0, 8) + '...' : s.name,
    利用率: s.utilizationRate,
    可用桩数: s.availablePiles,
    总桩数: s.totalPiles,
  }));

  const revenueData = financeReports.map(r => ({
    name: r.stationName?.length > 8 ? r.stationName.slice(0, 8) + '...' : r.stationName,
    收入: r.serviceRevenue / 10000,
    成本: r.electricityCost / 10000,
    利润: r.profit / 10000,
  }));

  const districtStats = districts.map(d => {
    const districtStations = stations.filter(s => s.district === d);
    return {
      name: d,
      value: districtStations.reduce((sum, s) => sum + s.utilizationRate, 0) / districtStations.length,
      stations: districtStations.length,
    };
  });

  const trendData = [
    { month: '1月', 充电量: 85000, 订单数: 2800, 收入: 12.5 },
    { month: '2月', 充电量: 92000, 订单数: 3100, 收入: 13.8 },
    { month: '3月', 充电量: 98000, 订单数: 3400, 收入: 15.2 },
    { month: '4月', 充电量: 105000, 订单数: 3600, 收入: 16.8 },
    { month: '5月', 充电量: 112000, 订单数: 3800, 收入: 18.5 },
    { month: '6月', 充电量: 125800, 订单数: 4200, 收入: 21.3 },
  ];

  const handleSaveStation = (stationId: string) => {
    updateStationPriceMultiplier(stationId, priceMultiplier);
    updateStationPriority(stationId, priority);
    setEditingStation(null);
  };

  const heatMapConfig = {
    utilization: {
      title: '区域利用率热力图',
      unit: '%',
      icon: Zap,
      description: '颜色越深表示利用率越高',
    },
    fault: {
      title: '区域故障率热力图',
      unit: '%',
      icon: AlertTriangle,
      description: '颜色越深表示故障率越高',
    },
    satisfaction: {
      title: '区域客户满意度热力图',
      unit: '分',
      icon: Smile,
      description: '颜色越深表示满意度越高',
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">运营决策看板</h1>
          <p className="text-gray-500 mt-1">全局运营数据实时监控与决策中心</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
          >
            <option value="all">全部区域</option>
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <StatCard
          title="总充电量 (今日)"
          value={`${dailyReport.totalCharging.toLocaleString()} kWh`}
          icon={Zap}
          color="blue"
          trend={12.5}
          trendLabel="较昨日"
        />
        <StatCard
          title="总订单数 (今日)"
          value={dailyReport.totalOrders}
          icon={Battery}
          color="green"
          trend={8.3}
          trendLabel="较昨日"
        />
        <StatCard
          title="营业收入 (今日)"
          value={`¥${dailyReport.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="purple"
          trend={15.7}
          trendLabel="较昨日"
        />
        <StatCard
          title="平均利用率"
          value={`${dailyReport.avgUtilization}%`}
          icon={TrendingUp}
          color="orange"
          trend={5.2}
          trendLabel="较昨日"
        />
        <StatCard
          title="新增用户 (今日)"
          value={dailyReport.newUsers}
          icon={Users}
          color="blue"
          trend={22.1}
          trendLabel="较昨日"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold text-gray-900">区域热力图</h3>
              <div className="flex bg-gray-100 rounded-lg p-1">
                {[
                  { key: 'utilization', label: '利用率', icon: Zap },
                  { key: 'fault', label: '故障率', icon: AlertTriangle },
                  { key: 'satisfaction', label: '满意度', icon: Smile },
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setHeatMapType(item.key as any)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5 ${
                      heatMapType === item.key
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {heatMapConfig[heatMapType].description}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">低</span>
              <div className="flex gap-0.5">
                {['bg-green-100', 'bg-green-300', 'bg-yellow-400', 'bg-orange-400', 'bg-red-500'].map((c, i) => (
                  <div key={i} className={`w-6 h-4 ${c} rounded-sm`} />
                ))}
              </div>
              <span className="text-xs text-gray-500">高</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {districtHeatData.map(district => (
            <div
              key={district.name}
              className={`relative rounded-xl p-5 border-2 transition-all hover:shadow-lg cursor-pointer ${
                heatMapType === 'utilization'
                  ? district.utilization >= 70 ? 'border-emerald-500 bg-emerald-50' :
                    district.utilization >= 50 ? 'border-green-400 bg-green-50' :
                    district.utilization >= 30 ? 'border-yellow-400 bg-yellow-50' :
                    'border-orange-400 bg-orange-50'
                  : heatMapType === 'fault'
                  ? district.fault <= 3 ? 'border-emerald-500 bg-emerald-50' :
                    district.fault <= 6 ? 'border-green-400 bg-green-50' :
                    district.fault <= 10 ? 'border-yellow-400 bg-yellow-50' :
                    'border-red-500 bg-red-50'
                  : district.satisfaction >= 90 ? 'border-emerald-500 bg-emerald-50' :
                    district.satisfaction >= 80 ? 'border-green-400 bg-green-50' :
                    district.satisfaction >= 70 ? 'border-yellow-400 bg-yellow-50' :
                    'border-orange-400 bg-orange-50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Map className="w-5 h-5 text-gray-600" />
                  <span className="font-semibold text-gray-800">{district.name}</span>
                </div>
                <span className="text-xs text-gray-500">{district.stations}个站</span>
              </div>
              <div className="text-center py-3">
                <div className={`text-4xl font-bold ${getTextColor(
                  heatMapType === 'utilization' ? district.utilization :
                  heatMapType === 'fault' ? district.fault : district.satisfaction,
                  heatMapType
                )}`}>
                  {heatMapType === 'utilization' ? district.utilization :
                   heatMapType === 'fault' ? district.fault : district.satisfaction}
                  <span className="text-lg ml-1">{heatMapConfig[heatMapType].unit}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {heatMapConfig[heatMapType].title.replace('区域', '').replace('热力图', '')}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-200/50">
                <div className="text-center">
                  <p className="text-xs text-gray-500">利用率</p>
                  <p className="text-sm font-medium text-blue-600">{district.utilization}%</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500">故障率</p>
                  <p className="text-sm font-medium text-orange-600">{district.fault}%</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-500">满意度</p>
                  <p className="text-sm font-medium text-emerald-600">{district.satisfaction}分</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">各站利用率对比</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
              利用率 (%)
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                />
                <Bar dataKey="利用率" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">区域利用率分布</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={districtStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {districtStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {districtStats.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-sm text-gray-600">{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">月度趋势分析</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="chargingGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
              <YAxis yAxisId="left" stroke="#9ca3af" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Area yAxisId="left" type="monotone" dataKey="充电量" stroke="#3b82f6" strokeWidth={2} fill="url(#chargingGradient)" name="充电量 (kWh)" />
              <Line yAxisId="right" type="monotone" dataKey="收入" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="收入 (万元)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">充电站管理与配置</h3>
          <p className="text-sm text-gray-500">调整各站电价系数和运维优先级</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">充电站名称</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">所在区域</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">利用率</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">电价系数</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">运维优先级</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {stations.map(station => (
                <tr key={station.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{station.name}</p>
                        <p className="text-xs text-gray-500">{station.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600">{station.district}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            station.utilizationRate > 70 ? 'bg-emerald-500' :
                            station.utilizationRate > 50 ? 'bg-blue-500' : 'bg-orange-500'
                          }`}
                          style={{ width: `${station.utilizationRate}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{station.utilizationRate}%</span>
                    </div>
                  </td>
                  {editingStation === station.id ? (
                    <>
                      <td className="py-4 px-4">
                        <input
                          type="number"
                          value={priceMultiplier}
                          onChange={(e) => setPriceMultiplier(parseFloat(e.target.value))}
                          step="0.1"
                          min="0.5"
                          max="2"
                          className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm"
                        />
                      </td>
                      <td className="py-4 px-4">
                        <select
                          value={priority}
                          onChange={(e) => setPriority(parseInt(e.target.value))}
                          className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-sm"
                        >
                          <option value={1}>1 - 最高</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={4}>4 - 最低</option>
                        </select>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSaveStation(station.id)}
                            className="px-3 py-1 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700"
                          >
                            保存
                          </button>
                          <button
                            onClick={() => setEditingStation(null)}
                            className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200"
                          >
                            取消
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-4 px-4 text-sm font-medium text-gray-700">
                        {station.priceMultiplier.toFixed(1)}x
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          station.priority === 1 ? 'bg-red-100 text-red-700' :
                          station.priority === 2 ? 'bg-orange-100 text-orange-700' :
                          station.priority === 3 ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          P{station.priority}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => {
                            setEditingStation(station.id);
                            setPriceMultiplier(station.priceMultiplier);
                            setPriority(station.priority);
                          }}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
