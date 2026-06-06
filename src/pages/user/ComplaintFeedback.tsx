import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime } from '../../utils';
import { AlertCircle, CheckCircle, Send, MessageSquare, Clock, Zap, Award, FileText } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

const ComplaintFeedback: React.FC = () => {
  const { currentUser, getComplaintsByUser, createComplaint, sessions, addNotification, updateUserPoints } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [type, setType] = useState<'equipment' | 'service' | 'billing' | 'other'>('equipment');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string; points?: number } | null>(null);

  const complaints = currentUser ? getComplaintsByUser(currentUser.id) : [];
  const userSessions = currentUser 
    ? sessions.filter(s => s.userId === currentUser.id && s.status !== 'charging')
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId || !description) return;

    setSubmitting(true);
    
    setTimeout(() => {
      const session = sessions.find(s => s.id === selectedSessionId);
      const isEquipmentIssue = session?.status === 'interrupted';
      
      const complaint = createComplaint({
        userId: currentUser!.id,
        userName: currentUser!.name,
        sessionId: selectedSessionId,
        stationName: session?.stationName || '',
        pileNumber: session?.pileNumber || '',
        type,
        description,
        images,
      });

      if (isEquipmentIssue && complaint) {
        const pointsToAdd = 500;
        updateUserPoints(currentUser!.id, pointsToAdd);
        
        addNotification({
          userId: currentUser!.id,
          type: 'system',
          title: '投诉赔付通知',
          content: `您的投诉已判定为设备问题，赔付${pointsToAdd}积分已到账`,
          relatedId: complaint.id,
          relatedType: 'complaint',
        });

        setSubmitResult({
          success: true,
          message: `投诉提交成功！经系统判定为设备问题，已自动赔付${pointsToAdd}积分`,
          points: pointsToAdd,
        });
      } else {
      addNotification({
          userId: currentUser!.id,
          type: 'system',
          title: '投诉受理通知',
          content: '您的投诉已受理，我们将在24小时内处理并回复',
          relatedId: complaint?.id,
          relatedType: 'complaint',
        });

        setSubmitResult({
          success: true,
          message: '投诉提交成功！我们将在24小时内处理并回复',
        });
      }

      setSubmitting(false);
      setShowForm(false);
      setSelectedSessionId('');
      setDescription('');
      setImages([]);

      setTimeout(() => setSubmitResult(null), 5000);
    }, 1500);
  };

  const handleAddImage = () => {
    if (images.length < 5) {
      setImages([...images, `https://picsum.photos/200/150?random=${Date.now()}`]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">投诉反馈</h1>
          <p className="text-gray-500 mt-1">提交充电异常投诉，系统自动判定责任</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          提交投诉
        </button>
      </div>

      {submitResult && (
        <div className={`p-4 rounded-xl flex items-start gap-3 ${
          submitResult.success ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
        }`}>
          {submitResult.success ? (
            <CheckCircle className="w-5 h-5 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="font-medium">{submitResult.message}</p>
            {submitResult.points && (
              <div className="mt-2 flex items-center gap-2 text-amber-600">
                <Award className="w-5 h-5" />
                <span className="font-semibold">+{submitResult.points} 积分</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          智能判定说明
        </h3>
        <p className="text-blue-700 text-sm mb-3">
          系统将根据关联的充电记录自动判定投诉责任：
        </p>
        <ul className="space-y-2 text-sm text-blue-600">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-emerald-500" />
            <span>若充电会话状态为 <strong>中断(interrupted)</strong>，系统自动判定为<strong>设备问题</strong></span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-emerald-500" />
            <span>设备问题自动赔付 <strong>500积分</strong>，积分可用于抵扣充电费用</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-emerald-500" />
            <span>其他问题将由客服人工审核，24小时内给予回复</span>
          </li>
        </ul>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">提交投诉</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择充电记录 <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">请选择关联的充电记录</option>
                {userSessions.map(session => (
                  <option key={session.id} value={session.id}>
                    {session.stationName} - {session.pileNumber} | 
                    {session.startTime && formatDateTime(session.startTime)} |
                    {session.status === 'interrupted' ? ' (异常中断)' : ` (${session.totalEnergy}kWh)`}
                  </option>
                ))}
              </select>
              {selectedSessionId && (
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  {(() => {
                    const session = sessions.find(s => s.id === selectedSessionId);
                    if (!session) return null;
                    return (
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Zap className="w-4 h-4 text-gray-400" />
                          <span>{session.totalEnergy} kWh</span>
                        </div>
                        <StatusBadge status={session.status} type="session" />
                        {session.status === 'interrupted' && (
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded text-xs flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            判定为设备问题，可获赔付
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                投诉类型 <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { value: 'equipment', label: '设备问题', icon: Zap },
                  { value: 'service', label: '服务问题', icon: MessageSquare },
                  { value: 'billing', label: '费用问题', icon: FileText },
                  { value: 'other', label: '其他问题', icon: AlertCircle },
                ].map(item => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value as any)}
                    className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                      type === item.value
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                问题描述 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="请详细描述您遇到的问题..."
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                上传凭证图片
              </label>
              <div className="flex flex-wrap gap-3">
                {images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img src={img} alt="" className="w-24 h-20 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="w-24 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 transition-colors"
                  >
                    <span className="text-2xl">+</span>
                    <span className="text-xs">添加图片</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">最多上传5张图片（演示用随机图片）</p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedSessionId || !description}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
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
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">投诉记录</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {complaints.map(complaint => {
            const session = sessions.find(s => s.id === complaint.sessionId);
            const isAutoResolved = session?.status === 'interrupted';
            return (
              <div key={complaint.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        complaint.type === 'equipment'
                          ? 'bg-red-100 text-red-700'
                          : complaint.type === 'service'
                          ? 'bg-blue-100 text-blue-700'
                          : complaint.type === 'billing'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {complaint.type === 'equipment' ? '设备问题' : 
                         complaint.type === 'service' ? '服务问题' :
                         complaint.type === 'billing' ? '费用问题' : '其他问题'}
                      </span>
                      <StatusBadge status={complaint.status} type="complaint" />
                      {isAutoResolved && (
                        <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          系统自动判定
                        </span>
                      )}
                    </div>
                    <p className="text-gray-900 font-medium mb-2">{complaint.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDateTime(complaint.createdAt)}
                      </span>
                      <span>{complaint.stationName}</span>
                      <span>{complaint.pileNumber}</span>
                    </div>
                    {complaint.response && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-900 font-medium">处理回复：</p>
                        <p className="text-sm text-blue-700 mt-1">{complaint.response}</p>
                      </div>
                    )}
                    {isAutoResolved && !complaint.response && (
                      <div className="mt-3 p-3 bg-amber-50 rounded-lg flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-600" />
                        <span className="text-sm text-amber-700">
                          系统已自动判定为设备问题，500积分赔付已到账
                        </span>
                      </div>
                    )}
                  </div>
                  {complaint.images && complaint.images.length > 0 && (
                    <div className="flex gap-2 ml-4">
                      {complaint.images.slice(0, 3).map((img, idx) => (
                        <img key={idx} src={img} alt="" className="w-16 h-12 object-cover rounded" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {complaints.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              暂无投诉记录
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintFeedback;
