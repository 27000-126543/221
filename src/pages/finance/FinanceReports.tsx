import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
  FileText,
  Calendar,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatCurrency, formatDate } from '../../utils';
import StatCard from '../../components/common/StatCard';

export default function FinanceReports() {
  const { financeReports, generateDailyReport } = useAppStore();
  const [selectedMonth, setSelectedMonth] = useState('2024-05');

  useEffect(() => {
    generateDailyReport();
  }, [generateDailyReport]);

  const totalRevenue = financeReports.reduce((sum, r) => sum + r.serviceRevenue, 0);
  const totalCost = financeReports.reduce((sum, r) => sum + r.electricityCost + r.maintenanceCost, 0);
  const totalProfit = financeReports.reduce((sum, r) => sum + r.profit, 0);
  const totalCharging = financeReports.reduce((sum, r) => sum + r.totalCharging, 0);

  const chartData = financeReports.map(r => ({
    name: r.stationName?.length > 6 ? r.stationName.slice(0, 6) + '...' : r.stationName,
    服务收入: r.serviceRevenue / 10000,
    电费成本: r.electricityCost / 10000,
    维护成本: r.maintenanceCost / 10000,
    利润: r.profit / 10000,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">财务报表</h1>
          <p className="text-gray-500 mt-1">查看各充电站运营数据和盈亏分析</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent focus:outline-none text-sm"
            >
              <option value="2024-05">2024年5月</option>
              <option value="2024-04">2024年4月</option>
              <option value="2024-03">2024年3月</option>
            </select>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="总充电量"
          value={`${(totalCharging / 10000).toFixed(2)} 万度`}
          icon={DollarSign}
          color="blue"
        />
        <StatCard
          title="服务收入"
          value={`${(totalRevenue / 10000).toFixed(2)} 万`}
          icon={TrendingUp}
          color="green"
          trend={12.5}
          trendLabel="环比"
        />
        <StatCard
          title="运营成本"
          value={`${(totalCost / 10000).toFixed(2)} 万`}
          icon={TrendingDown}
          color="orange"
          trend={-3.2}
          trendLabel="环比"
        />
        <StatCard
          title="净利润"
          value={`${(totalProfit / 10000).toFixed(2)} 万`}
          icon={DollarSign}
          color="purple"
          trend={18.7}
          trendLabel="环比"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">各站盈亏对比（万元）</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
                formatter={(value: number) => [`${value.toFixed(2)} 万`, '']}
              />
              <Legend />
              <Bar dataKey="服务收入" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="电费成本" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="维护成本" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="利润" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">各站明细</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left py-3 px-6 text-sm font-medium text-gray-500">充电站</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">充电量 (kWh)</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">服务收入</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">电费成本</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">维护成本</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">净利润</th>
                <th className="text-right py-3 px-6 text-sm font-medium text-gray-500">利润率</th>
                <th className="text-center py-3 px-6 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {financeReports.map(report => (
                <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{report.stationName}</div>
                  </td>
                  <td className="py-4 px-6 text-right text-gray-700">
                    {report.totalCharging.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-right text-emerald-600 font-medium">
                    {formatCurrency(report.serviceRevenue)}
                  </td>
                  <td className="py-4 px-6 text-right text-blue-600">
                    {formatCurrency(report.electricityCost)}
                  </td>
                  <td className="py-4 px-6 text-right text-orange-600">
                    {formatCurrency(report.maintenanceCost)}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className={`font-semibold ${report.profit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(report.profit)}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      report.profit / report.serviceRevenue >= 0.4 ? 'bg-emerald-100 text-emerald-700' :
                      report.profit / report.serviceRevenue >= 0.3 ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {((report.profit / report.serviceRevenue) * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <FileText className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
