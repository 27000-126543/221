import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { formatCurrency, formatDateTime, getStatusColor, getStatusName } from '../../utils';
import { CreditCard, Wallet, Clock, Zap, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

const OrderPayment: React.FC = () => {
  const { currentUser, getOrdersByUser, payOrder, addNotification } = useAppStore();
  const [selectedPayment, setSelectedPayment] = useState<string>('balance');
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);

  const orders = currentUser ? getOrdersByUser(currentUser.id) : [];

  const handlePay = (orderId: string, amount: number) => {
    if (!currentUser) return;
    if (currentUser.balance < amount && selectedPayment === 'balance') {
      alert('余额不足，请充值或选择其他支付方式');
      return;
    }
    
    setPayingOrderId(orderId);
    setTimeout(() => {
      payOrder(orderId);
      addNotification({
        userId: currentUser.id,
        type: 'system',
        title: '支付成功',
        content: `您已成功支付电费 ${formatCurrency(amount)}`,
        hasAttachment: true,
      });
      setPayingOrderId(null);
    }, 1500);
  };

  const unpaidOrders = orders.filter(o => o.status === 'unpaid');
  const paidOrders = orders.filter(o => o.status === 'paid');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">订单支付</h1>
          <p className="text-gray-500 mt-1">查看和支付您的充电订单</p>
        </div>
        {currentUser && (
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl shadow-lg">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              <span className="text-sm opacity-90">账户余额</span>
            </div>
            <div className="text-2xl font-bold mt-1">{formatCurrency(currentUser.balance)}</div>
          </div>
        )}
      </div>

      {unpaidOrders.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-700 mb-3">
            <AlertCircle className="w-5 h-5" />
            <span className="font-semibold">待支付订单 ({unpaidOrders.length})</span>
          </div>
          <div className="space-y-3">
            {unpaidOrders.map(order => (
              <div key={order.id} className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-900">{order.stationName}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-500">{order.pileNumber}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {order.startTime && formatDateTime(order.startTime)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Zap className="w-4 h-4" />
                        {order.totalEnergy} kWh
                      </span>
                      {order.peakPeriod && (
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-600 rounded text-xs">
                          峰时电价
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-4">
                      <div>
                        <span className="text-sm text-gray-500">电费</span>
                        <span className="ml-2 font-medium">{formatCurrency(order.electricityCost)}</span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500">服务费</span>
                        <span className="ml-2 font-medium">{formatCurrency(order.serviceCost)}</span>
                      </div>
                      <div className="text-lg font-bold text-emerald-600">
                        合计: {formatCurrency(order.amount)}
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <button
                      onClick={() => handlePay(order.id, order.amount)}
                      disabled={payingOrderId === order.id}
                      className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                    >
                      {payingOrderId === order.id ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          支付中...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          立即支付
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">支付方式</h2>
        </div>
        <div className="p-6 grid grid-cols-3 gap-4">
          <button
            onClick={() => setSelectedPayment('balance')}
            className={`p-4 rounded-xl border-2 transition-all ${
              selectedPayment === 'balance'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Wallet className={`w-8 h-8 mx-auto mb-2 ${selectedPayment === 'balance' ? 'text-emerald-600' : 'text-gray-400'}`} />
            <div className="font-medium text-gray-900">余额支付</div>
            <div className="text-sm text-gray-500 mt-1">自动扣款</div>
            {selectedPayment === 'balance' && (
              <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto mt-2" />
            )}
          </button>
          <button
            onClick={() => setSelectedPayment('wechat')}
            className={`p-4 rounded-xl border-2 transition-all ${
              selectedPayment === 'wechat'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="w-8 h-8 mx-auto mb-2 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              微
            </div>
            <div className="font-medium text-gray-900">微信支付</div>
            <div className="text-sm text-gray-500 mt-1">扫码支付</div>
            {selectedPayment === 'wechat' && (
              <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto mt-2" />
            )}
          </button>
          <button
            onClick={() => setSelectedPayment('alipay')}
            className={`p-4 rounded-xl border-2 transition-all ${
              selectedPayment === 'alipay'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="w-8 h-8 mx-auto mb-2 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
              支
            </div>
            <div className="font-medium text-gray-900">支付宝</div>
            <div className="text-sm text-gray-500 mt-1">扫码支付</div>
            {selectedPayment === 'alipay' && (
              <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto mt-2" />
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">历史订单</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {paidOrders.map(order => (
            <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900">{order.stationName}</span>
                    <span className="text-gray-400">·</span>
                    <span className="text-gray-500">{order.pileNumber}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{order.startTime && formatDateTime(order.startTime)}</span>
                    <span>{order.totalEnergy} kWh</span>
                    {order.peakPeriod && (
                      <span className="px-2 py-0.5 bg-orange-100 text-orange-600 rounded text-xs">
                        峰时
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{formatCurrency(order.amount)}</div>
                  <StatusBadge status={order.status} type="order" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">电费: </span>
                  <span className="font-medium">{formatCurrency(order.electricityCost)}</span>
                </div>
                <div>
                  <span className="text-gray-500">服务费: </span>
                  <span className="font-medium">{formatCurrency(order.serviceCost)}</span>
                </div>
                <div>
                  <span className="text-gray-500">支付时间: </span>
                  <span className="font-medium">{order.paidAt && formatDateTime(order.paidAt)}</span>
                </div>
              </div>
            </div>
          ))}
          {paidOrders.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              暂无历史订单
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderPayment;
