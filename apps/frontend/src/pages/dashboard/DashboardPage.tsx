import { useQuery } from '@tanstack/react-query';
import { Ticket, CheckCircle, Clock, Users, TrendingUp } from 'lucide-react';
import api from '@/lib/api';

function StatCard({ label, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '–'}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/api/v1/analytics/dashboard').then((r) => r.data),
  });

  const stats = [
    { label: 'Total Tickets', value: data?.tickets?.total, icon: Ticket, color: 'bg-indigo-500' },
    { label: 'Open Tickets', value: data?.tickets?.open, icon: Clock, color: 'bg-amber-500' },
    { label: 'Resolved', value: data?.tickets?.resolved, icon: CheckCircle, color: 'bg-emerald-500' },
    { label: 'Customers', value: data?.customers, icon: Users, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your support system</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-gray-900">Resolution Rate</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1 bg-gray-100 rounded-full h-3">
            <div
              className="bg-emerald-500 h-3 rounded-full transition-all duration-700"
              style={{ width: `${data?.resolutionRate ?? 0}%` }}
            />
          </div>
          <span className="text-lg font-bold text-emerald-600">{data?.resolutionRate ?? 0}%</span>
        </div>
      </div>
    </div>
  );
}
