import { useState, useEffect } from 'react';
import {
  Wrench,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle,
  PlayCircle,
  User,
  FileText,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  formatDateTime,
  getWorkOrderPriorityName,
  getWorkOrderPriorityColor,
  getWorkOrderStatusName,
  getWorkOrderStatusColor,
} from '../../utils';
import StatusBadge from '../../components/common/StatusBadge';

export default function WorkOrderManagement() {
  const { currentUser, workOrders, updateWorkOrderStatus, generateDailyReport } = useAppStore();
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [cost, setCost] = useState('');

  useEffect(() => {
    generateDailyReport();
  }, [generateDailyReport]);

  const engineerWorkOrders = currentUser
    ? workOrders.filter(w => w.engineerId === currentUser.id || w.status === 'pending')
    : [];

  const handleAcceptOrder = (orderId: string) => {
    updateWorkOrderStatus(orderId, 'in_progress');
  };

  const handleCompleteOrder = (orderId: string) => {
    if (!reportText) {
      alert('请填写维修报告');
      return;
    }
    updateWorkOrderStatus(orderId, 'completed');
    setSelectedWorkOrder(null);
    setReportText('');
    setPartsReplaced('');
    setCost('');
  };

  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  const sortedOrders = [...engineerWorkOrders].sort((a, b) =>
    priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">工单管理</h1>
        <p className="text-gray-500 mt-1">查看和处理维修工单，上传维修报告</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">待处理</p>
              <p className="text-2xl font-bold text-orange-600">
                {engineerWorkOrders.filter(w => w.status === 'pending' || w.status === 'assigned').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">处理中</p>
              <p className="text-2xl font-bold text-blue-600">
                {engineerWorkOrders.filter(w => w.status === 'in_progress').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <PlayCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">已完成</p>
              <p className="text-2xl font-bold text-emerald-600">
                {engineerWorkOrders.filter(w => w.status === 'completed').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">紧急工单</p>
              <p className="text-2xl font-bold text-red-600">
                {engineerWorkOrders.filter(w => w.priority === 'urgent').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {sortedOrders.map(order => (
            <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    order.priority === 'urgent' ? 'bg-red-100' :
                    order.priority === 'high' ? 'bg-orange-100' : 'bg-blue-100'
                  }`}>
                    <Wrench className={`w-7 h-7 ${
                      order.priority === 'urgent' ? 'text-red-600' :
                      order.priority === 'high' ? 'text-orange-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{order.faultType}</h3>
                      <StatusBadge
                        text={getWorkOrderPriorityName(order.priority)}
                        color={getWorkOrderPriorityColor(order.priority)}
                      />
                      <StatusBadge
                        text={getWorkOrderStatusName(order.status)}
                        color={getWorkOrderStatusColor(order.status)}
                      />
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{order.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {order.stationName} - {order.pileNumber}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDateTime(order.createdAt)}
                      </span>
                      {order.engineerName && (
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {order.engineerName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {order.status === 'assigned' && (
                    <button
                      onClick={() => handleAcceptOrder(order.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                    >
                      接单处理
                    </button>
                  )}
                  {order.status === 'in_progress' && (
                    <button
                      onClick={() => setSelectedWorkOrder(order.id)}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      提交报告
                    </button>
                  )}
                  {order.status === 'completed' && (
                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium">
                      已完成
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedWorkOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">提交维修报告</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">维修描述</label>
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={4}
                  placeholder="请详细描述维修过程和结果..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">更换部件</label>
                <input
                  type="text"
                  value={partsReplaced}
                  onChange={(e) => setPartsReplaced(e.target.value)}
                  placeholder="多个部件用逗号分隔"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">维修费用 (元)</label>
                <input
                  type="number"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="请输入维修费用"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">上传照片</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">点击或拖拽上传照片</p>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setSelectedWorkOrder(null)}
                  className="flex-1 py-3 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => handleCompleteOrder(selectedWorkOrder)}
                  className="flex-1 py-3 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors"
                >
                  提交完成
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
