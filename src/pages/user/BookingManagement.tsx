import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, X, CheckCircle, AlertCircle, UserPlus, Loader2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, getBookingStatusName, getBookingStatusColor } from '../../utils';
import StatusBadge from '../../components/common/StatusBadge';

export default function BookingManagement() {
  const { currentUser, getBookingsByUser, stations, cancelBooking, createBooking } = useAppStore();
  const [bookings, setBookings] = useState(currentUser ? getBookingsByUser(currentUser.id) : []);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedStation, setSelectedStation] = useState('');
  const [selectedDate, setSelectedStationDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(2);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (currentUser) {
      setBookings(getBookingsByUser(currentUser.id));
    }
  }, [currentUser, getBookingsByUser]);

  const handleCancelBooking = (bookingId: string) => {
    if (confirm('确定要取消该预约吗？')) {
      cancelBooking(bookingId);
      if (currentUser) {
        setBookings(getBookingsByUser(currentUser.id));
      }
    }
  };

  const handleCreateBooking = () => {
    if (!currentUser || !selectedStation || !startTime || !selectedDate) return;

    setBookingLoading(true);
    setBookingResult(null);

    const start = new Date(`${selectedDate}T${startTime}`);
    const end = new Date(start.getTime() + duration * 3600000);

    setTimeout(() => {
      const result = createBooking({
        userId: currentUser.id,
        stationId: selectedStation,
        pileId: '',
        vehicleId: currentUser.vehicles[0]?.id || '',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        status: 'pending',
      });

      setBookingResult(result);
      setBookings(getBookingsByUser(currentUser.id));
      setBookingLoading(false);

      if (result.success) {
        setTimeout(() => {
          setShowBookingModal(false);
          setBookingResult(null);
          setSelectedStation('');
          setSelectedStationDate('');
          setStartTime('');
          setDuration(2);
        }, 2000);
      }
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">预约管理</h1>
          <p className="text-gray-500 mt-1">管理您的充电预约，查看候补队列</p>
        </div>
        <button
          onClick={() => setShowBookingModal(true)}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-medium rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30 flex items-center gap-2"
        >
          <Calendar className="w-5 h-5" />
          新建预约
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'confirmed').length}
              </div>
              <div className="text-sm text-gray-500">已确认</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'queued').length}
              </div>
              <div className="text-sm text-gray-500">候补中</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'completed').length}
              </div>
              <div className="text-sm text-gray-500">已完成</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <X className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {bookings.filter(b => b.status === 'cancelled').length}
              </div>
              <div className="text-sm text-gray-500">已取消</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {bookings.map(booking => (
            <div key={booking.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    booking.status === 'confirmed' ? 'bg-emerald-100' :
                    booking.status === 'queued' ? 'bg-orange-100' : 'bg-gray-100'
                  }`}>
                    {booking.status === 'confirmed' ? (
                      <CheckCircle className="w-7 h-7 text-emerald-600" />
                    ) : booking.status === 'queued' ? (
                      <UserPlus className="w-7 h-7 text-orange-600" />
                    ) : (
                      <Calendar className="w-7 h-7 text-gray-500" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-900">{booking.stationName}</h3>
                      <StatusBadge
                        text={booking.status === 'queued' ? `候补 #${booking.queuePosition}` : getBookingStatusName(booking.status)}
                        color={getBookingStatusColor(booking.status)}
                      />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {booking.pileNumber || '分配中'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDateTime(booking.startTime)} - {formatDateTime(booking.endTime)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {booking.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      className="px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-sm font-medium"
                    >
                      取消预约
                    </button>
                  )}
                  {booking.status === 'queued' && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-orange-50 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                      <span className="text-sm text-orange-700">等待空位，有空余将立即通知</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {bookings.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无预约记录</p>
            </div>
          )}
        </div>
      </div>

      {showBookingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">新建预约</h2>
              <button
                onClick={() => {
                  setShowBookingModal(false);
                  setBookingResult(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingResult && (
              <div className={`p-4 rounded-xl mb-4 flex items-center gap-3 ${
                bookingResult.success ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'
              }`}>
                {bookingResult.success ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600" />
                )}
                <span className={bookingResult.success ? 'text-emerald-700' : 'text-red-700'}>
                  {bookingResult.message}
                </span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择充电站</label>
                <select
                  value={selectedStation}
                  onChange={(e) => setSelectedStation(e.target.value)}
                  disabled={bookingLoading}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="">请选择充电站</option>
                  {stations.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - 空闲 {s.availablePiles}/{s.totalPiles}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择日期</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedStationDate(e.target.value)}
                  disabled={bookingLoading}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">开始时间</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  disabled={bookingLoading}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">充电时长</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  disabled={bookingLoading}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value={1}>1 小时</option>
                  <option value={2}>2 小时</option>
                  <option value={3}>3 小时</option>
                  <option value={4}>4 小时</option>
                </select>
              </div>
              <button
                onClick={handleCreateBooking}
                disabled={bookingLoading || !selectedStation || !selectedDate || !startTime}
                className="w-full py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {bookingLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    处理中...
                  </>
                ) : (
                  '确认预约'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
