import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  MapPin,
  Clock,
  Battery,
  Calendar,
  CreditCard,
  ChevronRight,
  Navigation,
  Gauge,
  Thermometer,
  AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  formatDateTime,
  getBatteryTypeName,
  getChargingStatusName,
  getChargingStatusColor,
  getRecommendedPowerText,
  isPeakHour,
} from '../../utils';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function UserDashboard() {
  const { currentUser, stations, getSessionsByUser, getBookingsByUser, generateDailyReport } = useAppStore();
  const [nearbyStations, setNearbyStations] = useState(stations.slice(0, 3));
  const [activeSession, setActiveSession] = useState<ReturnType<typeof getSessionsByUser>[0] | null>(null);
  const [upcomingBooking, setUpcomingBooking] = useState<ReturnType<typeof getBookingsByUser>[0] | null>(null);

  useEffect(() => {
    generateDailyReport();
  }, [generateDailyReport]);

  useEffect(() => {
    if (currentUser) {
      const sessions = getSessionsByUser(currentUser.id);
      const active = sessions.find(s => s.status === 'charging');
      setActiveSession(active || null);

      const bookings = getBookingsByUser(currentUser.id);
      const upcoming = bookings.find(b => b.status === 'confirmed' || b.status === 'queued');
      setUpcomingBooking(upcoming || null);
    }
  }, [currentUser, getSessionsByUser, getBookingsByUser]);

  const vehicle = currentUser?.vehicles[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">欢迎回来，{currentUser?.name}</h1>
          <p className="text-gray-500 mt-1">
            {isPeakHour() ? (
              <span className="text-orange-600 font-medium">当前为用电高峰时段，电价上浮20%</span>
            ) : (
              <span className="text-emerald-600 font-medium">当前为用电低谷时段，电价优惠中</span>
            )}
          </p>
        </div>
        <Link
          to="/user/booking"
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
        >
          <Calendar className="w-5 h-5" />
          立即预约充电
        </Link>
      </div>

      {activeSession && (
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-blue-100">正在充电中</span>
            </div>
            <div className="grid grid-cols-4 gap-6">
              <div>
                <p className="text-blue-200 text-sm mb-1">当前电量</p>
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-bold">{activeSession.endSoc}</span>
                  <span className="text-xl mb-1">%</span>
                </div>
              </div>
              <div>
                <p className="text-blue-200 text-sm mb-1">已充电</p>
                <p className="text-2xl font-bold">{activeSession.totalEnergy} <span className="text-sm font-normal">kWh</span></p>
              </div>
              <div>
                <p className="text-blue-200 text-sm mb-1">充电场站</p>
                <p className="text-lg font-medium">{activeSession.stationName}</p>
                <p className="text-sm text-blue-200">{activeSession.pileNumber} 号桩</p>
              </div>
              <div>
                <p className="text-blue-200 text-sm mb-1">充电时长</p>
                <p className="text-2xl font-bold">32<span className="text-sm font-normal ml-1">分钟</span></p>
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              <Link
                to="/user/charging"
                className="flex-1 py-3 bg-white/20 backdrop-blur-sm rounded-xl font-medium text-center hover:bg-white/30 transition-colors flex items-center justify-center gap-2"
              >
                <Gauge className="w-5 h-5" />
                查看实时监控
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="账户余额"
          value={`¥${currentUser?.balance.toFixed(2) || '0.00'}`}
          icon={CreditCard}
          color="green"
          trend={12.5}
          trendLabel="较上月"
        />
        <StatCard
          title="累计积分"
          value={currentUser?.points || 0}
          icon={Zap}
          color="blue"
          trend={8.2}
          trendLabel="较上月"
        />
        <StatCard
          title="本月充电"
          value="128.5 kWh"
          icon={Battery}
          color="purple"
          trend={15.3}
          trendLabel="较上月"
        />
        <StatCard
          title="安全运行"
          value="0 次"
          icon={AlertTriangle}
          color="orange"
          trend={-100}
          trendLabel="异常次数"
        />
      </div>

      {vehicle && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">我的车辆</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                <Zap className="w-12 h-12 text-white" />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">{vehicle.brand} {vehicle.model}</p>
                <p className="text-gray-500 mt-1">车牌号：{vehicle.plateNumber}</p>
                <div className="flex gap-4 mt-3">
                  <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                    <span className="text-sm text-gray-600">电池类型：</span>
                    <span className="text-sm font-medium text-gray-900">{getBatteryTypeName(vehicle.batteryType)}</span>
                  </div>
                  <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                    <span className="text-sm text-gray-600">电池容量：</span>
                    <span className="text-sm font-medium text-gray-900">{vehicle.batteryCapacity} kWh</span>
                  </div>
                  <div className="px-3 py-1.5 bg-emerald-50 rounded-lg">
                    <span className="text-sm text-emerald-600">推荐功率：</span>
                    <span className="text-sm font-medium text-emerald-700">{getRecommendedPowerText(vehicle.recommendedPower)}</span>
                  </div>
                </div>
              </div>
            </div>
            <Link to="/profile" className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
              管理车辆 <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {upcomingBooking && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">即将到来的预约</h2>
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-gray-900">{upcomingBooking.stationName}</p>
                  <StatusBadge
                    text={upcomingBooking.queuePosition ? `候补 #${upcomingBooking.queuePosition}` : getChargingStatusName('charging')}
                    color={upcomingBooking.status === 'queued' ? 'bg-orange-100 text-orange-700' : getChargingStatusColor('charging')}
                  />
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDateTime(upcomingBooking.startTime)} - {formatDateTime(upcomingBooking.endTime)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {upcomingBooking.pileNumber || '分配中'}
                  </span>
                </div>
              </div>
            </div>
            <Link to="/user/booking" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              查看详情
            </Link>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">附近充电站</h2>
          <Link to="/user/booking" className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm">
            查看全部 <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {nearbyStations.map(station => (
            <div key={station.id} className="p-4 border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{station.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{station.address}</p>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Navigation className="w-4 h-4" />
                  {(Math.random() * 5 + 0.5).toFixed(1)}km
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    station.availablePiles > 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    空闲 {station.availablePiles}/{station.totalPiles}
                  </span>
                  <span className="text-sm text-gray-500">
                    利用率 {station.utilizationRate}%
                  </span>
                </div>
                <span className="text-sm font-semibold text-blue-600">
                  ¥{(1.2 * station.priceMultiplier).toFixed(2)}/度
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
