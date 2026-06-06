import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { 
  MapPin, 
  Zap, 
  Activity, 
  AlertTriangle, 
  Settings, 
  Eye,
  TrendingUp,
  Clock,
  Users,
  DollarSign
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import StatCard from '../../components/common/StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StationManagement: React.FC = () => {
  const { stations, piles, getPilesByStation, workOrders, generateDailyReport } = useAppStore();
  const [selectedStation, setSelectedStation] = useState<string | null>(null);

  useEffect(() => {
    generateDailyReport();
  }, [generateDailyReport]);

  const selectedStationData = stations.find(s => s.id === selectedStation);
  const stationPiles = selectedStation ? getPilesByStation(selectedStation) : [];
  const stationWorkOrders = selectedStation ? workOrders.filter(w => w.stationId === selectedStation) : [];

  const pileStatusCounts = stationPiles.reduce((acc, pile) => {
    acc[pile.status] = (acc[pile.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const utilizationData = stations.map(s => ({
    name: s.name.slice(0, 4),
    utilization: s.utilizationRate,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">场站管理</h1>
        <p className="text-gray-500 mt-1">监控和管理所有充电站的运行状态</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="充电站总数"
          value={stations.length}
          icon={MapPin}
          color="blue"
        />
        <StatCard
          title="充电桩总数"
          value={piles.length}
          icon={Zap}
          color="green"
        />
        <StatCard
          title="运行中"
          value={piles.filter(p => p.status === 'charging' || p.status === 'available').length}
          icon={Activity}
          color="purple"
        />
        <StatCard
          title="故障桩"
          value={piles.filter(p => p.status === 'fault').length}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">各站利用率对比</h2>
          </div>
          <div className="p-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit="%" />
                <Tooltip formatter={(value: number) => [`${value}%`, '利用率']} />
                <Bar dataKey="utilization" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">充电站列表</h2>
          </div>
          <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
            {stations.map(station => (
              <button
                key={station.id}
                onClick={() => setSelectedStation(station.id)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                  selectedStation === station.id ? 'bg-emerald-50 border-l-4 border-emerald-500' : ''
                }`}
              >
                <div className="font-medium text-gray-900 mb-1">{station.name}</div>
                <div className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                  <MapPin className="w-3 h-3" />
                  {station.district}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {station.availablePiles}/{station.totalPiles} 可用
                  </span>
                  <span className={`font-medium ${
                    station.utilizationRate >= 70 ? 'text-emerald-600' :
                    station.utilizationRate >= 40 ? 'text-amber-600' : 'text-gray-500'
                  }`}>
                    {station.utilizationRate}% 利用率
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedStationData && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{selectedStationData.name}</h2>
                <p className="text-gray-500 text-sm mt-1">{selectedStationData.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  配置
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 grid grid-cols-5 gap-4 border-b border-gray-100">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <Zap className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{selectedStationData.totalPiles}</div>
              <div className="text-sm text-gray-500">充电桩总数</div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <Activity className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{pileStatusCounts.available || 0}</div>
              <div className="text-sm text-gray-500">空闲桩</div>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-xl">
              <Clock className="w-6 h-6 text-amber-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{pileStatusCounts.charging || 0}</div>
              <div className="text-sm text-gray-500">充电中</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{pileStatusCounts.fault || 0}</div>
              <div className="text-sm text-gray-500">故障桩</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{selectedStationData.utilizationRate}%</div>
              <div className="text-sm text-gray-500">利用率</div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">充电桩状态</h3>
            <div className="grid grid-cols-4 gap-4">
              {stationPiles.map(pile => (
                <div
                  key={pile.id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    pile.status === 'available' ? 'border-emerald-200 bg-emerald-50' :
                    pile.status === 'charging' ? 'border-blue-200 bg-blue-50' :
                    pile.status === 'fault' ? 'border-red-200 bg-red-50' :
                    'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-gray-900">{pile.pileNumber}</span>
                    <StatusBadge status={pile.status} type="pile" />
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>功率</span>
                      <span className="font-medium">{pile.power}kW</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>负载</span>
                      <span className="font-medium">{pile.currentLoad}/{pile.maxLoad}A</span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          pile.status === 'charging' ? 'bg-blue-500' :
                          pile.status === 'fault' ? 'bg-red-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${(pile.currentLoad / pile.maxLoad) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {stationWorkOrders.length > 0 && (
            <div className="p-6 border-t border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-4">待处理工单 ({stationWorkOrders.length})</h3>
              <div className="space-y-3">
                {stationWorkOrders.slice(0, 3).map(wo => (
                  <div key={wo.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{wo.faultType}</div>
                      <div className="text-sm text-gray-500">{wo.description}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={wo.status} type="workorder" />
                      <StatusBadge status={wo.priority} type="priority" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StationManagement;
