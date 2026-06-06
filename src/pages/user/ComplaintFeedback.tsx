import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime } from '../../utils';
import { 
  MessageSquare, 
  Upload, 
  Send, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Award,
  X,
  Plus
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

const complaintTypes = [
  { value: 'charging_interrupted', label: '充电中断' },
  { value: 'slow_charging', label: '充电速度慢' },
  { value: 'billing_error', label: '计费异常' },
  { value: 'pile_fault', label: '充电桩故障' },
  { value: 'app_error', label: 'APP异常' },
  { value: 'other', label: '其他问题' },
];

const ComplaintFeedback: React.FC = () => {
  const { currentUser, getComplaintsByUser, createComplaint, getSessionsByUser, addNotification } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'charging_interrupted',
    sessionId: '',
    description: '',
    screenshots: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  const complaints = currentUser ? getComplaintsByUser(currentUser.id) : [];
  const sessions = currentUser ? getSessionsByUser(currentUser.id) : [];

  const handleSubmit = () => {
    if (!currentUser || !formData.description.trim()) return;
    
    setSubmitting(true);
    setTimeout(() => {
      createComplaint({
        userId: currentUser.id,
        sessionId: formData.sessionId || undefined,
        type: formData.type,
        description: formData.description,
        screenshots: formData.screenshots,
      });
      
      addNotification({
        userId: currentUser.id,
        type: 'complaint',
        title: '投诉已提交',
        content: '您的投诉已成功提交，我们将尽快处理并反馈结果',
        hasAttachment: false,
      });

      setSubmitting(false);
      setShowModal(false);
      setFormData({ type: 'charging_interrupted', sessionId: '', description: '', screenshots: [] });
    }, 1000);
  };

  const handleAddScreenshot = () => {
    const mockScreenshot = `screenshot-${Date.now()}.png`;
    setFormData(prev => ({
      ...prev,
      screenshots: [...prev.screenshots, mockScreenshot],
    }));
  };

  const handleRemoveScreenshot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index),
    }));
  };

  const getComplaintTypeLabel = (type: string) => {
    return complaintTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">投诉反馈</h1>
          <p className="text-gray-500 mt-1">提交充电异常投诉，我们将尽快为您处理</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          提交投诉
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'pending').length}
              </div>
              <div className="text-sm text-gray-500">待处理</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'processing').length}
              </div>
              <div className="text-sm text-gray-500">处理中</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {complaints.filter(c => c.status === 'resolved').length}
              </div>
              <div className="text-sm text-gray-500">已解决</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {complaints.reduce((sum, c) => sum + (c.compensationPoints || 0), 0)}
              </div>
              <div className="text-sm text-gray-500">已获赔积分</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">投诉记录</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {complaints.map(complaint => (
            <div key={complaint.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      {getComplaintTypeLabel(complaint.type)}
                    </span>
                    <StatusBadge status={complaint.status} type="complaint" />
                    {complaint.liability === 'device' && (
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        已赔付 {complaint.compensationPoints} 积分
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 mb-2">{complaint.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>提交时间: {formatDateTime(complaint.createdAt)}</span>
                    {complaint.screenshots.length > 0 && (
                      <span>附件: {complaint.screenshots.length} 张</span>
                    )}
                  </div>
                </div>
              </div>
              {complaint.liability !== 'pending' && (
                <div className={`mt-4 p-4 rounded-lg ${
                  complaint.liability === 'device' ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50 border border-gray-200'
                }`}>
                  <div className="font-medium text-gray-900 mb-1">责任判定结果</div>
                  <p className="text-sm text-gray-600">
                    {complaint.liability === 'device' 
                      ? '经系统核查，判定为设备故障导致。已自动赔付积分至您的账户，请注意查收。'
                      : '经系统核查，判定为用户操作不当导致。建议您查看充电指南或联系客服获取帮助。'
                    }
                  </p>
                </div>
              )}
            </div>
          ))}
          {complaints.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>暂无投诉记录</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">提交投诉</h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  投诉类型
                </label>
                <select
                  value={formData.type}
                  onChange={e => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  {complaintTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  关联充电记录（可选）
                </label>
                <select
                  value={formData.sessionId}
                  onChange={e => setFormData(prev => ({ ...prev, sessionId: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  <option value="">不关联</option>
                  {sessions.map(session => (
                    <option key={session.id} value={session.id}>
                      {session.stationName} - {session.pileNumber} ({formatDateTime(session.startTime)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  问题描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  placeholder="请详细描述您遇到的问题..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  上传截图（可选）
                </label>
                <div className="flex flex-wrap gap-3">
                  {formData.screenshots.map((ss, index) => (
                    <div key={index} className="relative">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-500">
                        {ss}
                      </div>
                      <button
                        onClick={() => handleRemoveScreenshot(index)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={handleAddScreenshot}
                    className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-emerald-500 hover:text-emerald-500 transition-colors"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-xs mt-1">添加</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !formData.description.trim()}
                className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    提交中...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    提交投诉
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintFeedback;
